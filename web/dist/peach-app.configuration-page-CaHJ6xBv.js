(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "038f4814-705a-413f-9287-ab127fa04322", e._sentryDebugIdIdentifier = "sentry-dbid-038f4814-705a-413f-9287-ab127fa04322");
	} catch {}
})();
import { $03e8ab2d84d7657a$export$4338b53315abf666 as e, $0c4a58759813079a$export$4e328f61c538687f as t, $121970af65029459$export$f8aeda7b10753fa1 as n, $12a3c853105e5a70$export$ad991b66133851cf as r, $191c9b6d48a0a4e2$export$294aa081a6c6f55d as i, $1dfb119a85e764e5$export$cc77c4ff7e8673c5 as a, $1f3c3b1a70cec653$export$ff05c3ac10437e03 as o, $23f2114a1b82827e$export$4282f70798064fe0 as s, $23f2114a1b82827e$export$cd4e5573fbe2b576 as c, $23f2114a1b82827e$export$e58f029f0fbfdb29 as l, $2aaf608024c21ca1$export$680ea196effce5f as u, $2aaf608024c21ca1$export$99faa760c7908e4f as d, $2add3ce32c6007eb$export$fedb369cb70207f1 as f, $2c9edc598a03d523$export$420e68273165f4ec as p, $2eb8e6d23f3d0cb0$export$43bb16f9c6d9e3f7 as m, $2ec61d1d4f780267$export$a8a3e93435678ff9 as h, $3274bf1495747a7b$export$5add1d006293d136 as g, $3578607fe3d4b096$export$cfa2225e87938781 as _, $390e54f620492c70$export$f680877a34711e37 as v, $3a442827418ebe87$export$eb2fcfdbd7ba97d4 as y, $3a442827418ebe87$export$f9c6924e160136d1 as b, $3e6197669829fe11$export$40bfa8c7b0832715 as x, $41fb335299a4a39e$export$37fb8590cf2c088c as S, $41fb335299a4a39e$export$f5b8910cec6cf069 as C, $43a3b93638fe5db9$export$75b6ee27786ba447 as w, $51a3e22a5186a962$export$c826860796309d1b as T, $535772f9d2c1f38d$export$2d6ec8fc375ceafa as E, $535772f9d2c1f38d$export$c5251b9e124bf29 as D, $542a13ca2fa5b484$export$5b6b19405a83ff9d as O, $58246871e4652552$export$c9698ec7f05a07e1 as k, $600b3cf69ae46262$export$90fc3a17d93f704c as ee, $60f33508b4cd9d3b$export$85fd5fdf27bacc79 as te, $7230ffa83bc0c2cf$export$2881499e37b75b9a as ne, $7230ffa83bc0c2cf$export$29f1550f4b0d4415 as re, $7230ffa83bc0c2cf$export$4d86445c2cf5e3 as ie, $7230ffa83bc0c2cf$export$9d4c57ee4c6ffdd8 as ae, $7230ffa83bc0c2cf$export$df3a06d6289f983e as A, $7230ffa83bc0c2cf$export$ef03459518577ad4 as oe, $7230ffa83bc0c2cf$export$fabf2dc03a41866e as j, $72abaeab4d80592f$export$78efe591171d7d45 as se, $757ec6630f26125c$export$e908e06f4b8e3402 as ce, $8296dad1a4c5e0dc$export$8f71654801c2f7cd as le, $84102b64e5ca022f$export$dd0bbc9b26defe37 as ue, $860f7da480e22816$export$b8473d3665f3a75a as de, $8e9d2fae0ecb9001$export$457c3d6518dd4c6f as fe, $93635573935797de$export$80ee6245ec4f29ec as pe, $a747a10fe70a57da$export$c17fa47878dc55b6 as M, $ad063034c8620db8$export$461939dd4422153 as me, $ad063034c8620db8$export$aa8b41735afcabd2 as he, $ad063034c8620db8$export$d0bdf45af03a6ea3 as ge, $ad063034c8620db8$export$dbc69fd56b53d5e as _e, $b27c684a33948c64$export$2f817fcdc4b89ae0 as ve, $bbaa08b3cd72f041$export$9d1611c77c2fe928 as ye, $c4867b2f328c2698$export$e5c5a5f917a5871c as be, $cdaed739b1139372$export$c24727297075ec6a as xe, $cf2482eff2eeeec2$export$87b761675e8eaa10 as Se, $cf2482eff2eeeec2$export$f12b703ca79dfbb1 as Ce, $d07e34cce18680fd$export$84c95a83c799e074 as we, $d07e34cce18680fd$export$93522d1a439f3617 as Te, $d07e34cce18680fd$export$b21e0b124e224484 as Ee, $d07e34cce18680fd$export$b4a036af3fc0b032 as De, $d07e34cce18680fd$export$d33f79e3ffc3dc83 as Oe, $d27d541f9569d26d$export$45712eceda6fad21 as ke, $e8ac3c3f5d4bae7f$export$d6875122194c7b44 as Ae, $e969f22b6713ca4a$export$ae780daf29e6d456 as je, $ea3928288112382f$export$439d29a4e110a164 as Me, $eb76cf4feb040f77$export$cd11ab140839f11d as Ne, $ef182bb9912241d8$export$3274cf84b703fff as Pe, $efe09c6d1c304b50$export$9afb8bc826b033ea as Fe, $f2ff30fde7b014be$export$3ddf2d174ce01153 as Ie, $fd2148440a13ec26$export$fc1a364ae1f3ff10 as Le, $fe21c36db05242bb$export$a98f0dcb43a68a25 as Re, $fe21c36db05242bb$export$d7b12c4107be0d61 as ze, ACCENTS as Be, AILibrarySettings as Ve, API as He, ActionSpinner as Ue, ActivityStatus as We, AnimatedItems as Ge, AnimatedNumber as Ke, ApiError as qe, Button as N, ButtonLink as Je, CONFIGURATION_KEY as Ye, CONFIGURATION_SECTIONS as Xe, CONFIGURATION_URL as Ze, Cell as Qe, ChartBackground as $e, ChartContainer as et, ChartLegend as tt, ChartLegendContent as nt, ChartTip as rt, ChartTooltip as it, ChartTooltipContent as at, Checkbox as ot, Chip as st, Choice as ct, CodeBlock as lt, CommandBlock as ut, CommandSteps as dt, ConfigurationChoice as ft, ConfigurationInput as pt, ConfigurationNumber as mt, Curve as ht, DATA_ITEM_GRAPHICAL_ITEM_ID_ATTRIBUTE_NAME as gt, DATA_ITEM_INDEX_ATTRIBUTE_NAME as _t, DataLabelColorsContextProvider as vt, DataLabelThemeContextProvider as yt, DefaultZIndexes as bt, DeleteIcon as xt, Disclosure as St, EDITION_TONE as Ct, ENTRY_LINKS_HELP as wt, ENTRY_LINKS_HINT as Tt, ErrorText as P, Eu as Et, EvilBarChart as Dt, ExternalLink as Ot, Fact as F, FactList as kt, FieldErrorText as At, FieldLabel as jt, FieldsetTitle as Mt, FillObjectDefinition as Nt, Footer as I, Help as L, HintText as Pt, Input as R, L1 as Ft, LIBRARY_FOLDER_HELP as It, LIBRARY_PROCESSING_KEY as Lt, LOCAL_CLIENTS as Rt, Label as zt, LabelList as Bt, LabelListFromLabelProp as Vt, Layer as Ht, LinkButton as Ut, LoadingIndicator as Wt, MEDIA_PROCESSING_KEY as Gt, MEDIA_PROCESSING_URL as Kt, MEDIA_SOURCE_ICONS as qt, MENU_POPOVER_SURFACE as Jt, NavigationOrderRows as Yt, Note as z, NumberSetting as Xt, PICK_FOLDER_URL as Zt, POLICY_COLUMNS as Qt, POLICY_COVER_NOTE as $t, POLICY_MATRIX as en, POLICY_SUMMARY as tn, PathLine as nn, PolarLabelContextProvider as rn, PolarLabelListContextProvider as an, Problem as on, ProcessingMode as sn, Progress as cn, PtSubscriptions as ln, QueryErrorNote as un, RELEASE_NOTICE_EVENT as dn, REPAIR_CENTER_PATH as fn, RegisterGraphicalItemId as pn, Rows as mn, SCHEDULES as hn, SCRAPING_KEY as gn, SCRAPING_SETTINGS_URL as _n, SEGMENT as vn, SEGMENTED_TRACK as yn, SETTINGS_KEY as bn, SETTINGS_URL as xn, Section as B, SectionSkeleton as Sn, SectionToc as Cn, Sector as wn, SegmentedControl as Tn, SegmentedControlItem as En, SegmentedRadioGroup as Dn, Select as On, Select$1 as kn, SelectItem as An, SelectItem$1 as jn, SetPolarGraphicalItem as Mn, SetPolarLegendPayload as Nn, SetTooltipEntrySettings as Pn, SettingsCard as Fn, SettingsRow as V, Shape as In, SiteLabel as Ln, SortableBoardTabs as Rn, SourceLabel as zn, SourceMark as Bn, Stack as H, StatusLabel as Vn, Switch as Hn, THUMBNAIL_JOBS_KEY as Un, TIP_SWATCH as Wn, TaskCenterLink as Gn, TaskProgress as Kn, Text as qn, Textarea as Jn, Uz as Yn, ZIndexLayer as Xn, __toESM as Zn, _p as Qn, activityKind as $n, adaptEventsOfChild as er, apiGet as tr, apiSend as U, applyLabelTheme as nr, arrayTooltipSearcher as rr, block as ir, bodyFieldErrors as ar, busyProps as W, card as or, cardClass as sr, checkClientUpdates as cr, choices as lr, clsx as ur, codedText as dr, configurationDescriptionKey as fr, confirmModal as pr, createSelector as mr, cx as hr, d6 as gr, date as _r, devicesSkeleton as vr, editionName as yr, enc as br, errorMessage as G, fetchConfiguration as xr, fetchLibraryProcessing as Sr, fetchMediaProcessing as Cr, fetchSettings as wr, fetchSources as Tr, fetchThumbnailJobs as Er, fields as Dr, filledShapeLabelColors as Or, findAllByType as kr, fmtSize as Ar, gB as jr, get as Mr, getActiveStyleOverrides as Nr, getClassNameFromUnknown as Pr, getColorGraphicalItems as Fr, getColorsCount as Ir, getEntryFillId as Lr, getFillUrl as Rr, getIndexedEntryFillObject as zr, getMaxRadius as Br, getOwnStyles as Vr, getPercentValue as Hr, getTooltipNameProp as Ur, getValueByDataKey as Wr, h8 as Gr, hasOwnColors as Kr, headline as qr, i2 as Jr, indexersSkeleton as Yr, inputFieldClassName as Xr, interfaceLanguage as Zr, interpolate as Qr, isDataAttribute as $r, isLocalClient as ei, isNumber as ti, isSvgElementPropKey as ni, javBrowserSkeleton as ri, jobText as ii, joinList as ai, l1 as oi, label as si, ledgerBackupsSkeleton as ci, localizedFact as li, matchAppend as ui, mathSign as di, momentText as fi, motion as pi, note as mi, overlayHost as hi, peachHistory$1 as gi, pickServerFolder as _i, polarToCartesian as vi, pollUntil as yi, previewLibraryColor as bi, processingActive as xi, pt as K, queryClient as Si, randomId as Ci, readEntryFill as wi, rememberShape as Ti, repositoryDocument as Ei, requestKey as Di, require_jsx_runtime as Oi, require_react as ki, resolveDefaultProps as Ai, restartEffectText as ji, row as Mi, schedulePollInterval as Ni, sectionTitle as Pi, selectActiveTooltipDataKey as Fi, selectActiveTooltipGraphicalItemId as Ii, selectActiveTooltipIndex as Li, selectChartDataAndAlwaysIgnoreIndexes as Ri, selectChartOffsetInternal as zi, serverLabel as q, serverLabelList as Bi, serverText as Vi, settingsPath as Hi, shellNavigate as Ui, sourceDefaultCost as Wi, splitFill as Gi, stageText as Ki, svgPropertiesNoEvents as qi, svgPropertiesNoEventsFromUnknown as Ji, t as J, t3 as Yi, tile as Xi, tone as Zi, translateWithNodes as Qi, useAction as $i, useAction$1 as Y, useAnimationCallbacks as ea, useAppSelector as ta, useBackwardsCompatibleTheme as na, useClientUpdates as ra, useDataLabelThemeResolver as ia, useIndexedLabelThemeResolver as aa, useLibraryTints as oa, useMouseClickItemDispatch as sa, useMouseEnterItemDispatch as ca, useMouseLeaveItemDispatch as la, useMutation as ua, useOptions as da, useOrderedLibraries as fa, usePolarChartLayout as pa, useQuery as X, useQueryClient as ma, useRead as ha, useRunSchedule as ga, useSaveSchedule as _a, useSaveSettings as va, useSaveThumbnailMode as ya, useThemeFillObjects as ba, v1Send as xa, we as Sa, withoutColors as Ca, write as wa, writeClipboardText as Ta, z3 as Ea } from "./peach-app.js";
import { ConnectionStatus as Da } from "./peach-app.connection-status-C8hVIgjG.js";
import { useCheckReceipt as Oa } from "./peach-app.use-check-receipt-CVw_ZYdx.js";
import { BrowserIcon as ka, DirectoryInput as Aa, browserIconId as ja } from "./peach-app.browser-icon-CxdiMaxR.js";
import { PolarChart as Ma, defaultPolarChartProps as Na, selectUnfilteredPolarItems as Pa } from "./peach-app.PolarChart-CeCYLBHr.js";
import { FolderField as Fa, FolderFieldLine as Ia, FolderRow as La, MEDIA_SOURCES as Ra, MediaReadPolicy as za, SourceSelect as Ba, sourceMark as Va, useFolderRows as Ha } from "./peach-app.folder-rows-C4s5epgP.js";
// node_modules/react-aria/dist/private/intl/datepicker/ar-AE.mjs
var Ua = {};
Ua = {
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
var Wa = {};
Wa = {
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
var Ga = {};
Ga = {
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
var Ka = {};
Ka = {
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
var qa = {};
qa = {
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
var Ja = {};
Ja = {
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
var Ya = {};
Ya = {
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
var Xa = {};
Xa = {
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
var Za = {};
Za = {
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
var Qa = {};
Qa = {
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
var $a = {};
$a = {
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
var eo = {};
eo = {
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
var to = {};
to = {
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
var no = {};
no = {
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
var ro = {};
ro = {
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
var io = {};
io = {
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
var ao = {};
ao = {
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
var oo = {};
oo = {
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
var so = {};
so = {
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
var co = {};
co = {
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
var lo = {};
lo = {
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
var uo = {};
uo = {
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
var fo = {};
fo = {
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
var po = {};
po = {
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
var mo = {};
mo = {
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
var ho = {};
ho = {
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
var go = {};
go = {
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
var _o = {};
_o = {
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
var vo = {};
vo = {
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
var yo = {};
yo = {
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
var bo = {};
bo = {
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
var xo = {};
xo = {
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
var So = {};
So = {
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
var Co = {};
Co = {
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
var wo = {};
wo = {
	"ar-AE": Ua,
	"bg-BG": Wa,
	"cs-CZ": Ga,
	"da-DK": Ka,
	"de-DE": qa,
	"el-GR": Ja,
	"en-US": Ya,
	"es-ES": Xa,
	"et-EE": Za,
	"fi-FI": Qa,
	"fr-FR": $a,
	"he-IL": eo,
	"hr-HR": to,
	"hu-HU": no,
	"it-IT": ro,
	"ja-JP": io,
	"ko-KR": ao,
	"lt-LT": oo,
	"lv-LV": so,
	"nb-NO": co,
	"nl-NL": lo,
	"pl-PL": uo,
	"pt-BR": fo,
	"pt-PT": po,
	"ro-RO": mo,
	"ru-RU": ho,
	"sk-SK": go,
	"sl-SI": _o,
	"sr-SP": vo,
	"sv-SE": yo,
	"tr-TR": bo,
	"uk-UA": xo,
	"zh-CN": So,
	"zh-TW": Co
};
// node_modules/react-aria/dist/private/datepicker/useDatePickerGroup.mjs
var Z = /* @__PURE__ */ Zn(ki(), 1);
function To(e, t, n) {
	let { direction: r } = m(), i = (0, Z.useMemo)(() => D(t), [t]), { keyboardProps: a } = le({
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
						let n = l(e), r = Eo(t.current, n.getBoundingClientRect().left, -1);
						r && r.focus();
					}
				} else i.focusPrevious();
			},
			ArrowRight: (e) => {
				if (n) return !1;
				if (r === "rtl") {
					if (t.current) {
						let n = l(e), r = Eo(t.current, n.getBoundingClientRect().left, 1);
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
	}, { pressProps: s } = ke({
		preventFocusOnPress: !0,
		allowTextSelectionOnPress: !0,
		onPressStart(e) {
			e.pointerType === "mouse" && o();
		},
		onPress(e) {
			(e.pointerType === "touch" || e.pointerType === "pen") && o();
		}
	});
	return ye(s, a);
}
function Eo(e, t, n) {
	let r = E(e, { tabbable: !0 }), i = r.nextNode(), a = null, o = 1e400;
	for (; i;) {
		let e = i.getBoundingClientRect().left - t, s = Math.abs(e);
		Math.sign(e) === n && s < o && (a = i, o = s), i = r.nextNode();
	}
	return a;
}
// node_modules/react-aria/dist/private/datepicker/useDateField.mjs
function Do(e) {
	return e && e.__esModule ? e.default : e;
}
var Oo = /* @__PURE__ */ new WeakMap(), ko = "__reactAriaDateFieldRole", Ao = "__reactAriaDateFieldFocusManager";
function jo(e, t, r) {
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
	}), { keyboardProps: h } = le({
		onKeyDown: e.onKeyDown,
		onKeyUp: e.onKeyUp
	}), _ = Ce(Do(wo), "@react-aria/datepicker"), v = t.maxGranularity === "hour" ? "selectedTimeDescription" : "selectedDateDescription", y = t.maxGranularity === "hour" ? "time" : "date", b = t.value ? _.format(v, { [y]: t.formatValue({ month: "long" }) }) : "", x = n(b), S = e.__reactAriaDateFieldRole === "presentation" ? l["aria-describedby"] : [x["aria-describedby"], l["aria-describedby"]].filter(Boolean).join(" ") || void 0, C = e[Ao], w = (0, Z.useMemo)(() => C || D(r), [C, r]), T = To(t, r, e[ko] === "presentation");
	Oo.set(t, {
		ariaLabel: e["aria-label"],
		ariaLabelledBy: [c.id, e["aria-labelledby"]].filter(Boolean).join(" ") || void 0,
		ariaDescribedBy: S,
		focusManager: w
	});
	let E = (0, Z.useRef)(e.autoFocus), O;
	O = e.__reactAriaDateFieldRole === "presentation" ? { role: "presentation" } : ye(l, {
		role: "group",
		"aria-disabled": e.isDisabled || void 0,
		"aria-describedby": S
	}), (0, Z.useEffect)(() => {
		E.current && w.focusFirst(), E.current = !1;
	}, [w]), g(e.inputRef, t.defaultValue, t.setValue), de({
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
	let ee = fe(e);
	return {
		labelProps: {
			...c,
			onClick: () => {
				w.focusFirst();
			}
		},
		fieldProps: ye(ee, O, T, m, h, { style: { unicodeBidi: "isolate" } }),
		inputProps: k,
		descriptionProps: u,
		errorMessageProps: d,
		isInvalid: a,
		validationErrors: o,
		validationDetails: s
	};
}
function Mo(e, t, n) {
	let r = jo(e, t, n);
	return r.inputProps.value = t.timeValue?.toString() || "", r;
}
// node_modules/react-aria/dist/private/datepicker/useDisplayNames.mjs
function No(e) {
	return e && e.__esModule ? e.default : e;
}
function Po() {
	let { locale: e } = m(), t = Se(No(wo), "@react-aria/datepicker");
	return (0, Z.useMemo)(() => {
		try {
			return new Intl.DisplayNames(e, { type: "dateTimeField" });
		} catch {
			return new Fo(e, t);
		}
	}, [e, t]);
}
var Fo = class {
	constructor(e, t) {
		this.locale = e, this.dictionary = t;
	}
	of(e) {
		return this.dictionary.getStringForLocale(e, this.locale);
	}
};
// node_modules/react-aria/dist/private/datepicker/useDateSegment.mjs
function Io(e, t, n) {
	let r = (0, Z.useRef)(""), { locale: i, direction: a } = m(), o = Po(), { ariaLabel: l, ariaLabelledBy: u, ariaDescribedBy: p, focusManager: h } = Oo.get(t), g = e.isPlaceholder ? "" : e.text, y = (0, Z.useMemo)(() => t.dateFormatter.resolvedOptions(), [t.dateFormatter]), b = te({
		month: "long",
		timeZone: y.timeZone
	}), x = te({
		hour: "numeric",
		hour12: y.hour12,
		timeZone: y.timeZone
	});
	if (e.type === "month" && !e.isPlaceholder) {
		let e = b.format(t.dateValue);
		g = e === g ? e : `${g} \u{2013} ${e}`;
	} else e.type === "hour" && !e.isPlaceholder && (g = x.format(t.dateValue));
	let { spinButtonProps: S } = ce({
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
	}), C = (0, Z.useMemo)(() => new Ne(i, { maximumFractionDigits: 0 }), [i]), w = () => {
		if (e.text === e.placeholder && h.focusPrevious(), C.isValidPartialNumber(e.text) && !t.isReadOnly && !e.isPlaceholder) {
			let n = e.text.slice(0, -1), i = C.parse(n);
			n = i === 0 ? "" : n, n.length === 0 || i === 0 ? t.clearSegment(e.type) : t.setSegment(e.type, i), r.current = n;
		} else (e.type === "dayPeriod" || e.type === "era") && t.clearSegment(e.type);
	}, { keyboardProps: E } = le({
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
	}), { startsWith: D } = Pe({ sensitivity: "base" }), O = te({
		hour: "numeric",
		hour12: !0
	}), [k, ne] = (0, Z.useMemo)(() => [Lo(O, 0), Lo(O, 12)], [O]), re = te({
		year: "numeric",
		era: "narrow",
		timeZone: "UTC"
	}), ie = (0, Z.useMemo)(() => {
		if (e.type !== "era") return [];
		let n = De(new d(1, 1, 1), t.calendar), r = t.calendar.getEras().map((e) => {
			let t = n.set({
				year: 1,
				month: 1,
				day: 1,
				era: e
			}).toDate("UTC");
			return {
				era: e,
				formatted: re.formatToParts(t).find((e) => e.type === "era")?.value ?? e
			};
		}), i = zo(r.map((e) => e.formatted));
		if (i) for (let e of r) e.formatted = e.formatted.slice(i);
		return r;
	}, [
		re,
		t.calendar,
		e.type
	]), ae = (n) => {
		if (t.isDisabled || t.isReadOnly) return;
		let i = r.current + n;
		switch (e.type) {
			case "dayPeriod":
				if (Ro(k, n, D)) t.setSegment("dayPeriod", 0);
				else if (Ro(ne, n, D)) t.setSegment("dayPeriod", 1);
				else break;
				h.focusNext();
				break;
			case "era": {
				let e = ie.find((e) => D(e.formatted, n));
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
	}, A = () => {
		r.current = "", n.current && T(n.current, { containingElement: _(n.current) }), window.getSelection()?.collapse(n.current);
	}, oe = (0, Z.useRef)(typeof document < "u" ? document : null);
	ee(oe, "selectionchange", () => {
		let e = window.getSelection();
		e?.anchorNode && s(n.current, e?.anchorNode) && c() === n.current && e.collapse(n.current);
	});
	let j = (0, Z.useRef)("");
	ee(n, "beforeinput", (r) => {
		if (n.current) switch (r.preventDefault(), r.inputType) {
			case "deleteContentBackward":
			case "deleteContentForward":
				C.isValidPartialNumber(e.text) && !t.isReadOnly && w();
				break;
			case "insertCompositionText":
				j.current = n.current.textContent, n.current.textContent = n.current.textContent;
				break;
			default: r.data != null && ae(r.data);
		}
	}), ee(n, "input", (e) => {
		let { inputType: t, data: r } = e;
		t === "insertCompositionText" && (n.current && (n.current.textContent = j.current), r != null && (Ro(k, r, D) || Ro(ne, r, D)) && ae(r));
	}), be(() => {
		let e = n.current;
		return () => {
			c() === e && (h.focusPrevious() || h.focusNext());
		};
	}, [n, h]);
	let se = f() || e.type === "timeZoneName" ? {
		role: "textbox",
		"aria-valuemax": null,
		"aria-valuemin": null,
		"aria-valuetext": null,
		"aria-valuenow": null
	} : {};
	e !== (0, Z.useMemo)(() => t.segments.find((e) => e.isEditable), [t.segments]) && !t.isInvalid && (p = void 0);
	let ue = v(), de = !t.isDisabled && !t.isReadOnly && e.isEditable, fe = e.type === "literal" ? "" : o.of(e.type), pe = Ae({
		"aria-label": `${fe}${l ? `, ${l}` : ""}${u ? ", " : ""}`,
		"aria-labelledby": u
	});
	if (e.type === "literal") return { segmentProps: { "aria-hidden": !0 } };
	let M = { caretColor: "transparent" };
	if (a === "rtl") {
		M.unicodeBidi = "embed";
		let t = y[e.type];
		(t === "numeric" || t === "2-digit") && (M.direction = "ltr");
	}
	return { segmentProps: ye(S, pe, {
		id: ue,
		...se,
		...E,
		"aria-invalid": t.isInvalid ? "true" : void 0,
		"aria-describedby": p,
		"aria-readonly": t.isReadOnly || !e.isEditable ? "true" : void 0,
		"data-placeholder": e.isPlaceholder || void 0,
		contentEditable: de,
		suppressContentEditableWarning: de,
		spellCheck: de ? "false" : void 0,
		autoCorrect: de ? "off" : void 0,
		enterKeyHint: de ? "next" : void 0,
		inputMode: t.isDisabled || e.type === "dayPeriod" || e.type === "era" || !de ? void 0 : "numeric",
		tabIndex: t.isDisabled ? void 0 : 0,
		onFocus: A,
		style: M,
		onPointerDown(e) {
			e.stopPropagation();
		},
		onMouseDown(e) {
			e.stopPropagation();
		}
	}) };
}
function Lo(e, t) {
	let n = new Date(2e3, 0, 1, t, 0, 0, 0);
	return e.formatToParts(n).find((e) => e.type === "dayPeriod")?.value ?? "";
}
function Ro(e, t, n) {
	return e !== "" && t !== "" && n(e, t);
}
function zo(e) {
	e.sort();
	let t = e[0], n = e[e.length - 1];
	for (let e = 0; e < t.length; e++) if (t[e] !== n[e]) return e;
	return 0;
}
// node_modules/react-stately/dist/private/intl/datepicker/ar-AE.mjs
var Bo = {};
Bo = {
	rangeOverflow: (e) => `\u{64A}\u{62C}\u{628} \u{623}\u{646} \u{62A}\u{643}\u{648}\u{646} \u{627}\u{644}\u{642}\u{64A}\u{645}\u{629} ${e.maxValue} \u{623}\u{648} \u{642}\u{628}\u{644} \u{630}\u{644}\u{643}.`,
	rangeReversed: "تاريخ البدء يجب أن يكون قبل تاريخ الانتهاء.",
	rangeUnderflow: (e) => `\u{64A}\u{62C}\u{628} \u{623}\u{646} \u{62A}\u{643}\u{648}\u{646} \u{627}\u{644}\u{642}\u{64A}\u{645}\u{629} ${e.minValue} \u{623}\u{648} \u{628}\u{639}\u{62F} \u{630}\u{644}\u{643}.`,
	unavailableDate: "البيانات المحددة غير متاحة."
};
// node_modules/react-stately/dist/private/intl/datepicker/bg-BG.mjs
var Vo = {};
Vo = {
	rangeOverflow: (e) => `\u{421}\u{442}\u{43E}\u{439}\u{43D}\u{43E}\u{441}\u{442}\u{442}\u{430} \u{442}\u{440}\u{44F}\u{431}\u{432}\u{430} \u{434}\u{430} \u{435} ${e.maxValue} \u{438}\u{43B}\u{438} \u{43F}\u{43E}-\u{440}\u{430}\u{43D}\u{43D}\u{430}.`,
	rangeReversed: "Началната дата трябва да е преди крайната.",
	rangeUnderflow: (e) => `\u{421}\u{442}\u{43E}\u{439}\u{43D}\u{43E}\u{441}\u{442}\u{442}\u{430} \u{442}\u{440}\u{44F}\u{431}\u{432}\u{430} \u{434}\u{430} \u{435} ${e.minValue} \u{438}\u{43B}\u{438} \u{43F}\u{43E}-\u{43A}\u{44A}\u{441}\u{43D}\u{43E}.`,
	unavailableDate: "Избраната дата не е налична."
};
// node_modules/react-stately/dist/private/intl/datepicker/cs-CZ.mjs
var Ho = {};
Ho = {
	rangeOverflow: (e) => `Hodnota mus\xed b\xfdt ${e.maxValue} nebo d\u{159}\xedv\u{11B}j\u{161}\xed.`,
	rangeReversed: "Datum zahájení musí předcházet datu ukončení.",
	rangeUnderflow: (e) => `Hodnota mus\xed b\xfdt ${e.minValue} nebo pozd\u{11B}j\u{161}\xed.`,
	unavailableDate: "Vybrané datum není k dispozici."
};
// node_modules/react-stately/dist/private/intl/datepicker/da-DK.mjs
var Uo = {};
Uo = {
	rangeOverflow: (e) => `V\xe6rdien skal v\xe6re ${e.maxValue} eller tidligere.`,
	rangeReversed: "Startdatoen skal være før slutdatoen.",
	rangeUnderflow: (e) => `V\xe6rdien skal v\xe6re ${e.minValue} eller nyere.`,
	unavailableDate: "Den valgte dato er ikke tilgængelig."
};
// node_modules/react-stately/dist/private/intl/datepicker/de-DE.mjs
var Wo = {};
Wo = {
	rangeOverflow: (e) => `Der Wert muss ${e.maxValue} oder fr\xfcher sein.`,
	rangeReversed: "Das Startdatum muss vor dem Enddatum liegen.",
	rangeUnderflow: (e) => `Der Wert muss ${e.minValue} oder sp\xe4ter sein.`,
	unavailableDate: "Das ausgewählte Datum ist nicht verfügbar."
};
// node_modules/react-stately/dist/private/intl/datepicker/el-GR.mjs
var Go = {};
Go = {
	rangeOverflow: (e) => `\u{397} \u{3C4}\u{3B9}\u{3BC}\u{3AE} \u{3C0}\u{3C1}\u{3AD}\u{3C0}\u{3B5}\u{3B9} \u{3BD}\u{3B1} \u{3B5}\u{3AF}\u{3BD}\u{3B1}\u{3B9} ${e.maxValue} \u{3AE} \u{3C0}\u{3B1}\u{3BB}\u{3B1}\u{3B9}\u{3CC}\u{3C4}\u{3B5}\u{3C1}\u{3B7}.`,
	rangeReversed: "Η ημερομηνία έναρξης πρέπει να είναι πριν από την ημερομηνία λήξης.",
	rangeUnderflow: (e) => `\u{397} \u{3C4}\u{3B9}\u{3BC}\u{3AE} \u{3C0}\u{3C1}\u{3AD}\u{3C0}\u{3B5}\u{3B9} \u{3BD}\u{3B1} \u{3B5}\u{3AF}\u{3BD}\u{3B1}\u{3B9} ${e.minValue} \u{3AE} \u{3BC}\u{3B5}\u{3C4}\u{3B1}\u{3B3}\u{3B5}\u{3BD}\u{3AD}\u{3C3}\u{3C4}\u{3B5}\u{3C1}\u{3B7}.`,
	unavailableDate: "Η επιλεγμένη ημερομηνία δεν είναι διαθέσιμη."
};
// node_modules/react-stately/dist/private/intl/datepicker/en-US.mjs
var Ko = {};
Ko = {
	rangeUnderflow: (e) => `Value must be ${e.minValue} or later.`,
	rangeOverflow: (e) => `Value must be ${e.maxValue} or earlier.`,
	rangeReversed: "Start date must be before end date.",
	unavailableDate: "Selected date unavailable."
};
// node_modules/react-stately/dist/private/intl/datepicker/es-ES.mjs
var qo = {};
qo = {
	rangeOverflow: (e) => `El valor debe ser ${e.maxValue} o anterior.`,
	rangeReversed: "La fecha de inicio debe ser anterior a la fecha de finalización.",
	rangeUnderflow: (e) => `El valor debe ser ${e.minValue} o posterior.`,
	unavailableDate: "Fecha seleccionada no disponible."
};
// node_modules/react-stately/dist/private/intl/datepicker/et-EE.mjs
var Jo = {};
Jo = {
	rangeOverflow: (e) => `V\xe4\xe4rtus peab olema ${e.maxValue} v\xf5i varasem.`,
	rangeReversed: "Alguskuupäev peab olema enne lõppkuupäeva.",
	rangeUnderflow: (e) => `V\xe4\xe4rtus peab olema ${e.minValue} v\xf5i hilisem.`,
	unavailableDate: "Valitud kuupäev pole saadaval."
};
// node_modules/react-stately/dist/private/intl/datepicker/fi-FI.mjs
var Yo = {};
Yo = {
	rangeOverflow: (e) => `Arvon on oltava ${e.maxValue} tai sit\xe4 aikaisempi.`,
	rangeReversed: "Aloituspäivän on oltava ennen lopetuspäivää.",
	rangeUnderflow: (e) => `Arvon on oltava ${e.minValue} tai sit\xe4 my\xf6h\xe4isempi.`,
	unavailableDate: "Valittu päivämäärä ei ole käytettävissä."
};
// node_modules/react-stately/dist/private/intl/datepicker/fr-FR.mjs
var Xo = {};
Xo = {
	rangeOverflow: (e) => `La valeur doit \xeatre ${e.maxValue} ou ant\xe9rieure.`,
	rangeReversed: "La date de début doit être antérieure à la date de fin.",
	rangeUnderflow: (e) => `La valeur doit \xeatre ${e.minValue} ou ult\xe9rieure.`,
	unavailableDate: "La date sélectionnée n’est pas disponible."
};
// node_modules/react-stately/dist/private/intl/datepicker/he-IL.mjs
var Zo = {};
Zo = {
	rangeOverflow: (e) => `\u{5D4}\u{5E2}\u{5E8}\u{5DA} \u{5D7}\u{5D9}\u{5D9}\u{5D1} \u{5DC}\u{5D4}\u{5D9}\u{5D5}\u{5EA} ${e.maxValue} \u{5D0}\u{5D5} \u{5DE}\u{5D5}\u{5E7}\u{5D3}\u{5DD} \u{5D9}\u{5D5}\u{5EA}\u{5E8}.`,
	rangeReversed: "תאריך ההתחלה חייב להיות לפני תאריך הסיום.",
	rangeUnderflow: (e) => `\u{5D4}\u{5E2}\u{5E8}\u{5DA} \u{5D7}\u{5D9}\u{5D9}\u{5D1} \u{5DC}\u{5D4}\u{5D9}\u{5D5}\u{5EA} ${e.minValue} \u{5D0}\u{5D5} \u{5DE}\u{5D0}\u{5D5}\u{5D7}\u{5E8} \u{5D9}\u{5D5}\u{5EA}\u{5E8}.`,
	unavailableDate: "התאריך הנבחר אינו זמין."
};
// node_modules/react-stately/dist/private/intl/datepicker/hr-HR.mjs
var Qo = {};
Qo = {
	rangeOverflow: (e) => `Vrijednost mora biti ${e.maxValue} ili ranije.`,
	rangeReversed: "Datum početka mora biti prije datuma završetka.",
	rangeUnderflow: (e) => `Vrijednost mora biti ${e.minValue} ili kasnije.`,
	unavailableDate: "Odabrani datum nije dostupan."
};
// node_modules/react-stately/dist/private/intl/datepicker/hu-HU.mjs
var $o = {};
$o = {
	rangeOverflow: (e) => `Az \xe9rt\xe9knek ${e.maxValue} vagy kor\xe1bbinak kell lennie.`,
	rangeReversed: "A kezdő dátumnak a befejező dátumnál korábbinak kell lennie.",
	rangeUnderflow: (e) => `Az \xe9rt\xe9knek ${e.minValue} vagy k\xe9s\u{151}bbinek kell lennie.`,
	unavailableDate: "A kiválasztott dátum nem érhető el."
};
// node_modules/react-stately/dist/private/intl/datepicker/it-IT.mjs
var es = {};
es = {
	rangeOverflow: (e) => `Il valore deve essere ${e.maxValue} o precedente.`,
	rangeReversed: "La data di inizio deve essere antecedente alla data di fine.",
	rangeUnderflow: (e) => `Il valore deve essere ${e.minValue} o successivo.`,
	unavailableDate: "Data selezionata non disponibile."
};
// node_modules/react-stately/dist/private/intl/datepicker/ja-JP.mjs
var ts = {};
ts = {
	rangeOverflow: (e) => `\u{5024}\u{306F} ${e.maxValue} \u{4EE5}\u{4E0B}\u{306B}\u{3059}\u{308B}\u{5FC5}\u{8981}\u{304C}\u{3042}\u{308A}\u{307E}\u{3059}\u{3002}`,
	rangeReversed: "開始日は終了日より前にする必要があります。",
	rangeUnderflow: (e) => `\u{5024}\u{306F} ${e.minValue} \u{4EE5}\u{4E0A}\u{306B}\u{3059}\u{308B}\u{5FC5}\u{8981}\u{304C}\u{3042}\u{308A}\u{307E}\u{3059}\u{3002}`,
	unavailableDate: "選択した日付は使用できません。"
};
// node_modules/react-stately/dist/private/intl/datepicker/ko-KR.mjs
var ns = {};
ns = {
	rangeOverflow: (e) => `\u{AC12}\u{C740} ${e.maxValue} \u{C774}\u{C804}\u{C774}\u{C5B4}\u{C57C} \u{D569}\u{B2C8}\u{B2E4}.`,
	rangeReversed: "시작일은 종료일 이전이어야 합니다.",
	rangeUnderflow: (e) => `\u{AC12}\u{C740} ${e.minValue} \u{C774}\u{D6C4}\u{C5EC}\u{C57C} \u{D569}\u{B2C8}\u{B2E4}.`,
	unavailableDate: "선택한 날짜를 사용할 수 없습니다."
};
// node_modules/react-stately/dist/private/intl/datepicker/lt-LT.mjs
var rs = {};
rs = {
	rangeOverflow: (e) => `Reik\u{161}m\u{117} turi b\u{16B}ti ${e.maxValue} arba ankstesn\u{117}.`,
	rangeReversed: "Pradžios data turi būti ankstesnė nei pabaigos data.",
	rangeUnderflow: (e) => `Reik\u{161}m\u{117} turi b\u{16B}ti ${e.minValue} arba naujesn\u{117}.`,
	unavailableDate: "Pasirinkta data nepasiekiama."
};
// node_modules/react-stately/dist/private/intl/datepicker/lv-LV.mjs
var is = {};
is = {
	rangeOverflow: (e) => `V\u{113}rt\u{12B}bai ir j\u{101}b\u{16B}t ${e.maxValue} vai agr\u{101}kai.`,
	rangeReversed: "Sākuma datumam ir jābūt pirms beigu datuma.",
	rangeUnderflow: (e) => `V\u{113}rt\u{12B}bai ir j\u{101}b\u{16B}t ${e.minValue} vai v\u{113}l\u{101}kai.`,
	unavailableDate: "Atlasītais datums nav pieejams."
};
// node_modules/react-stately/dist/private/intl/datepicker/nb-NO.mjs
var as = {};
as = {
	rangeOverflow: (e) => `Verdien m\xe5 v\xe6re ${e.maxValue} eller tidligere.`,
	rangeReversed: "Startdatoen må være før sluttdatoen.",
	rangeUnderflow: (e) => `Verdien m\xe5 v\xe6re ${e.minValue} eller senere.`,
	unavailableDate: "Valgt dato utilgjengelig."
};
// node_modules/react-stately/dist/private/intl/datepicker/nl-NL.mjs
var os = {};
os = {
	rangeOverflow: (e) => `Waarde moet ${e.maxValue} of eerder zijn.`,
	rangeReversed: "De startdatum moet voor de einddatum liggen.",
	rangeUnderflow: (e) => `Waarde moet ${e.minValue} of later zijn.`,
	unavailableDate: "Geselecteerde datum niet beschikbaar."
};
// node_modules/react-stately/dist/private/intl/datepicker/pl-PL.mjs
var ss = {};
ss = {
	rangeOverflow: (e) => `Warto\u{15B}\u{107} musi mie\u{107} warto\u{15B}\u{107} ${e.maxValue} lub wcze\u{15B}niejsz\u{105}.`,
	rangeReversed: "Data rozpoczęcia musi być wcześniejsza niż data zakończenia.",
	rangeUnderflow: (e) => `Warto\u{15B}\u{107} musi mie\u{107} warto\u{15B}\u{107} ${e.minValue} lub p\xf3\u{17A}niejsz\u{105}.`,
	unavailableDate: "Wybrana data jest niedostępna."
};
// node_modules/react-stately/dist/private/intl/datepicker/pt-BR.mjs
var cs = {};
cs = {
	rangeOverflow: (e) => `O valor deve ser ${e.maxValue} ou anterior.`,
	rangeReversed: "A data inicial deve ser anterior à data final.",
	rangeUnderflow: (e) => `O valor deve ser ${e.minValue} ou posterior.`,
	unavailableDate: "Data selecionada indisponível."
};
// node_modules/react-stately/dist/private/intl/datepicker/pt-PT.mjs
var ls = {};
ls = {
	rangeOverflow: (e) => `O valor tem de ser ${e.maxValue} ou anterior.`,
	rangeReversed: "A data de início deve ser anterior à data de fim.",
	rangeUnderflow: (e) => `O valor tem de ser ${e.minValue} ou posterior.`,
	unavailableDate: "Data selecionada indisponível."
};
// node_modules/react-stately/dist/private/intl/datepicker/ro-RO.mjs
var us = {};
us = {
	rangeOverflow: (e) => `Valoarea trebuie s\u{103} fie ${e.maxValue} sau anterioar\u{103}.`,
	rangeReversed: "Data de început trebuie să fie anterioară datei de sfârșit.",
	rangeUnderflow: (e) => `Valoarea trebuie s\u{103} fie ${e.minValue} sau ulterioar\u{103}.`,
	unavailableDate: "Data selectată nu este disponibilă."
};
// node_modules/react-stately/dist/private/intl/datepicker/ru-RU.mjs
var ds = {};
ds = {
	rangeOverflow: (e) => `\u{417}\u{43D}\u{430}\u{447}\u{435}\u{43D}\u{438}\u{435} \u{434}\u{43E}\u{43B}\u{436}\u{43D}\u{43E} \u{431}\u{44B}\u{442}\u{44C} \u{43D}\u{435} \u{43F}\u{43E}\u{437}\u{436}\u{435} ${e.maxValue}.`,
	rangeReversed: "Дата начала должна предшествовать дате окончания.",
	rangeUnderflow: (e) => `\u{417}\u{43D}\u{430}\u{447}\u{435}\u{43D}\u{438}\u{435} \u{434}\u{43E}\u{43B}\u{436}\u{43D}\u{43E} \u{431}\u{44B}\u{442}\u{44C} \u{43D}\u{435} \u{440}\u{430}\u{43D}\u{44C}\u{448}\u{435} ${e.minValue}.`,
	unavailableDate: "Выбранная дата недоступна."
};
// node_modules/react-stately/dist/private/intl/datepicker/sk-SK.mjs
var fs = {};
fs = {
	rangeOverflow: (e) => `Hodnota mus\xed by\u{165} ${e.maxValue} alebo skor\u{161}ia.`,
	rangeReversed: "Dátum začiatku musí byť skorší ako dátum konca.",
	rangeUnderflow: (e) => `Hodnota mus\xed by\u{165} ${e.minValue} alebo neskor\u{161}ia.`,
	unavailableDate: "Vybratý dátum je nedostupný."
};
// node_modules/react-stately/dist/private/intl/datepicker/sl-SI.mjs
var ps = {};
ps = {
	rangeOverflow: (e) => `Vrednost mora biti ${e.maxValue} ali starej\u{161}a.`,
	rangeReversed: "Začetni datum mora biti pred končnim datumom.",
	rangeUnderflow: (e) => `Vrednost mora biti ${e.minValue} ali novej\u{161}a.`,
	unavailableDate: "Izbrani datum ni na voljo."
};
// node_modules/react-stately/dist/private/intl/datepicker/sr-SP.mjs
var ms = {};
ms = {
	rangeOverflow: (e) => `Vrednost mora da bude ${e.maxValue} ili starija.`,
	rangeReversed: "Datum početka mora biti pre datuma završetka.",
	rangeUnderflow: (e) => `Vrednost mora da bude ${e.minValue} ili novija.`,
	unavailableDate: "Izabrani datum nije dostupan."
};
// node_modules/react-stately/dist/private/intl/datepicker/sv-SE.mjs
var hs = {};
hs = {
	rangeOverflow: (e) => `V\xe4rdet m\xe5ste vara ${e.maxValue} eller tidigare.`,
	rangeReversed: "Startdatumet måste vara före slutdatumet.",
	rangeUnderflow: (e) => `V\xe4rdet m\xe5ste vara ${e.minValue} eller senare.`,
	unavailableDate: "Det valda datumet är inte tillgängligt."
};
// node_modules/react-stately/dist/private/intl/datepicker/tr-TR.mjs
var gs = {};
gs = {
	rangeOverflow: (e) => `De\u{11F}er, ${e.maxValue} veya \xf6ncesi olmal\u{131}d\u{131}r.`,
	rangeReversed: "Başlangıç tarihi bitiş tarihinden önce olmalıdır.",
	rangeUnderflow: (e) => `De\u{11F}er, ${e.minValue} veya sonras\u{131} olmal\u{131}d\u{131}r.`,
	unavailableDate: "Seçilen tarih kullanılamıyor."
};
// node_modules/react-stately/dist/private/intl/datepicker/uk-UA.mjs
var _s = {};
_s = {
	rangeOverflow: (e) => `\u{417}\u{43D}\u{430}\u{447}\u{435}\u{43D}\u{43D}\u{44F} \u{43C}\u{430}\u{454} \u{431}\u{443}\u{442}\u{438} \u{43D}\u{435} \u{43F}\u{456}\u{437}\u{43D}\u{456}\u{448}\u{435} ${e.maxValue}.`,
	rangeReversed: "Дата початку має передувати даті завершення.",
	rangeUnderflow: (e) => `\u{417}\u{43D}\u{430}\u{447}\u{435}\u{43D}\u{43D}\u{44F} \u{43C}\u{430}\u{454} \u{431}\u{443}\u{442}\u{438} \u{43D}\u{435} \u{440}\u{430}\u{43D}\u{456}\u{448}\u{435} ${e.minValue}.`,
	unavailableDate: "Вибрана дата недоступна."
};
// node_modules/react-stately/dist/private/intl/datepicker/zh-CN.mjs
var vs = {};
vs = {
	rangeOverflow: (e) => `\u{503C}\u{5FC5}\u{987B}\u{662F} ${e.maxValue} \u{6216}\u{66F4}\u{65E9}\u{65E5}\u{671F}\u{3002}`,
	rangeReversed: "开始日期必须早于结束日期。",
	rangeUnderflow: (e) => `\u{503C}\u{5FC5}\u{987B}\u{662F} ${e.minValue} \u{6216}\u{66F4}\u{665A}\u{65E5}\u{671F}\u{3002}`,
	unavailableDate: "所选日期不可用。"
};
// node_modules/react-stately/dist/private/intl/datepicker/zh-TW.mjs
var ys = {};
ys = {
	rangeOverflow: (e) => `\u{503C}\u{5FC5}\u{9808}\u{662F} ${e.maxValue} \u{6216}\u{66F4}\u{65E9}\u{3002}`,
	rangeReversed: "開始日期必須在結束日期之前。",
	rangeUnderflow: (e) => `\u{503C}\u{5FC5}\u{9808}\u{662F} ${e.minValue} \u{6216}\u{66F4}\u{665A}\u{3002}`,
	unavailableDate: "所選日期無法使用。"
};
// node_modules/react-stately/dist/private/datepicker/intlStrings.mjs
var bs = {};
bs = {
	"ar-AE": Bo,
	"bg-BG": Vo,
	"cs-CZ": Ho,
	"da-DK": Uo,
	"de-DE": Wo,
	"el-GR": Go,
	"en-US": Ko,
	"es-ES": qo,
	"et-EE": Jo,
	"fi-FI": Yo,
	"fr-FR": Xo,
	"he-IL": Zo,
	"hr-HR": Qo,
	"hu-HU": $o,
	"it-IT": es,
	"ja-JP": ts,
	"ko-KR": ns,
	"lt-LT": rs,
	"lv-LV": is,
	"nb-NO": as,
	"nl-NL": os,
	"pl-PL": ss,
	"pt-BR": cs,
	"pt-PT": ls,
	"ro-RO": us,
	"ru-RU": ds,
	"sk-SK": fs,
	"sl-SI": ps,
	"sr-SP": ms,
	"sv-SE": hs,
	"tr-TR": gs,
	"uk-UA": _s,
	"zh-CN": vs,
	"zh-TW": ys
};
// node_modules/react-stately/dist/private/datepicker/utils.mjs
function xs(e) {
	return e && e.__esModule ? e.default : e;
}
var Ss = new M(xs(bs));
function Cs() {
	let e = typeof navigator < "u" && (navigator.language || navigator.userLanguage) || "en-US";
	try {
		Intl.DateTimeFormat.supportedLocalesOf([e]);
	} catch {
		e = "en-US";
	}
	return e;
}
function ws(e, t, n, i, a) {
	let o = e != null && n != null && e.compare(n) > 0, s = e != null && t != null && e.compare(t) < 0, c = e != null && i?.(e) || !1, l = o || s || c, u = [];
	if (l) {
		let e = Cs(), i = M.getGlobalDictionaryForPackage("@react-stately/datepicker") || Ss, l = new ve(e, i), d = new r(e, Ds({}, a)), f = d.resolvedOptions().timeZone;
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
var Ts = {
	year: "numeric",
	month: "numeric",
	day: "numeric",
	hour: "numeric",
	minute: "2-digit",
	second: "2-digit"
}, Es = {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit"
};
function Ds(e, t) {
	e = {
		...t.shouldForceLeadingZeros ? Es : Ts,
		...e
	};
	let n = t.granularity || "minute", r = Object.keys(e), i = r.indexOf(t.maxGranularity ?? "year");
	i < 0 && (i = 0);
	let a = r.indexOf(n);
	if (a < 0 && (a = 2), i > a) throw Error("maxGranularity must be greater than granularity");
	let o = r.slice(i, a + 1).reduce((t, n) => (t[n] = e[n], t), {});
	return t.hourCycle != null && (o.hour12 = t.hourCycle === 12), o.timeZone = t.timeZone || "UTC", (n === "hour" || n === "minute" || n === "second") && t.timeZone && !t.hideTimeZone && (o.timeZoneName = "short"), t.showEra && i === 0 && (o.era = "short"), o;
}
function Os(e, t) {
	if (e === null) return null;
	if (e) return De(e, t);
}
function ks(e, t, n, r) {
	if (e) return Os(e, n);
	let i = De(me(r ?? he()).set({
		hour: 0,
		minute: 0,
		second: 0,
		millisecond: 0
	}), n);
	return t === "year" || t === "month" || t === "day" ? Te(i) : r ? i : Ee(i);
}
function As(e, t) {
	let n = e && "timeZone" in e ? e.timeZone : void 0, r = e && "minute" in e ? "minute" : "day";
	if (e && t && !(t in e)) throw Error("Invalid granularity " + t + " for value " + e.toString());
	let [i, a] = (0, Z.useState)([r, n]);
	e && (i[0] !== r || i[1] !== n) && a([r, n]), t ||= e ? r : i[0];
	let o = e ? n : i[1];
	return [t, o];
}
// node_modules/react-stately/dist/private/datepicker/placeholders.mjs
var js = new M({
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
function Ms(e, t, n) {
	return e === "era" || e === "dayPeriod" ? t : e === "year" || e === "month" || e === "day" ? js.getStringForLocale(e, n) : "––";
}
// node_modules/react-stately/dist/private/datepicker/IncompleteDate.mjs
var Ns = class e {
	constructor(e, t, n) {
		if (this.era = n?.era ?? null, this.calendar = e, this.year = n?.year ?? null, this.month = n?.month ?? null, this.day = n?.day ?? null, this.hour = n?.hour ?? null, this.hourCycle = t, this.dayPeriod = null, this.minute = n?.minute ?? null, this.second = n?.second ?? null, this.millisecond = n?.millisecond ?? null, this.offset = "offset" in (n ?? {}) ? n.offset : null, this.hour != null) {
			let [e, n] = Fs(this.hour, t);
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
				let [t, n] = Fs(e.hour, this.hourCycle);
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
		return r[e] = t, e === "hour" && r.dayPeriod == null && "hour" in n && (r.dayPeriod = Fs(n.hour, this.hourCycle)[0]), e === "year" && r.era == null && (r.era = n.era), e !== "second" && e !== "literal" && e !== "timeZoneName" && (r.offset = null), r;
	}
	clear(e) {
		let t = this.copy();
		return t[e] = null, e === "year" && (t.era = null), t.offset = null, t;
	}
	cycle(e, t, n, r) {
		let i = this.copy();
		if (i[e] == null && e !== "dayPeriod" && e !== "era") {
			if (e === "hour" && "hour" in n) {
				let [e, t] = Fs(n.hour, this.hourCycle);
				i.dayPeriod = e, i.hour = t;
			} else i[e] = n[e];
			return e === "year" && i.era == null && (i.era = n.era), i;
		}
		switch (e) {
			case "era": {
				let e = this.calendar.getEras(), n = e.indexOf(i.era);
				n = Ps(n, t, 0, e.length - 1), i.era = e[n];
				break;
			}
			case "year": {
				let r = new d(this.calendar, this.era ?? n.era, this.year ?? n.year, this.month ?? 1, this.day ?? 1);
				r = r.cycle(e, t, { round: e === "year" }), i.era = r.era, i.year = r.year;
				break;
			}
			case "month":
				i.month = Ps(i.month ?? 1, t, 1, this.calendar.getMaximumMonthsInYear());
				break;
			case "day":
				i.day = Ps(i.day ?? 1, t, 1, this.calendar.getMaximumDaysInMonth());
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
					let [r, a] = Fs(e.hour, this.hourCycle);
					i.hour = a, i.dayPeriod = r, i.offset = e.offset;
				} else {
					let e = i.hour ?? 0, r = this.getSegmentLimits("hour");
					i.hour = Ps(e, t, r.minValue, r.maxValue), i.dayPeriod == null && "hour" in n && (i.dayPeriod = Fs(n.hour, this.hourCycle)[0]);
				}
				break;
			}
			case "dayPeriod":
				i.dayPeriod = Ps(i.dayPeriod ?? 0, t, 0, 1);
				break;
			case "minute":
				i.minute = Ps(i.minute ?? 0, t, 0, 59, !0);
				break;
			case "second": i.second = Ps(i.second ?? 0, t, 0, 59, !0);
		}
		return i;
	}
	toValue(e) {
		if ("hour" in e) {
			let t = this.hour;
			t == null ? (this.hourCycle === "h12" || this.hourCycle === "h11") && (t = this.dayPeriod === 1 ? 12 : 0) : t = Is(t, this.dayPeriod ?? 0, this.hourCycle);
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
function Ps(e, t, n, r, i = !1) {
	if (i) {
		e += Math.sign(t), e < n && (e = r);
		let i = Math.abs(t);
		e = t > 0 ? Math.ceil(e / i) * i : Math.floor(e / i) * i, e > r && (e = n);
	} else e += t, e < n ? e = r - (n - e - 1) : e > r && (e = n + (e - r - 1));
	return e;
}
function Fs(e, t) {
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
function Is(e, t, n) {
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
var Ls = {
	year: !0,
	month: !0,
	day: !0,
	hour: !0,
	minute: !0,
	second: !0,
	dayPeriod: !0,
	era: !0
}, Rs = {
	year: 5,
	month: 2,
	day: 7,
	hour: 2,
	minute: 15,
	second: 15
}, zs = {
	dayperiod: "dayPeriod",
	relatedYear: "year",
	yearName: "literal",
	unknown: "literal"
};
function Bs(e) {
	let { locale: t, createCalendar: n, hideTimeZone: i, isDisabled: a = !1, isReadOnly: o = !1, isRequired: s = !1, minValue: c, maxValue: l, isDateUnavailable: u } = e, d = e.value || e.defaultValue || e.placeholderValue || null, [f, p] = As(d, e.granularity), m = p || "UTC";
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
	]), [_, v] = x(e.value, e.defaultValue ?? null, e.onChange), [y] = (0, Z.useState)(_), b = (0, Z.useMemo)(() => Os(_, h) ?? null, [_, h]), [S, C] = (0, Z.useState)(() => new Ns(h, g, b)), w = h.identifier === "gregory" && S.era === "BC", T = (0, Z.useMemo)(() => ({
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
	]), E = (0, Z.useMemo)(() => Ds({}, T), [T]), D = (0, Z.useMemo)(() => new r(t, E), [t, E]), O = (0, Z.useMemo)(() => D.resolvedOptions(), [D]), k = (0, Z.useMemo)(() => ks(e.placeholderValue, f, h, p), [
		e.placeholderValue,
		f,
		h,
		p
	]), ee = (0, Z.useMemo)(() => {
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
	]), [te, ne] = (0, Z.useState)(b), [re, ie] = (0, Z.useState)(h), [ae, A] = (0, Z.useState)(g);
	b === te && g === ae && _e(h, re) || (S = new Ns(h, g, b), ne(b), ie(h), A(g), C(S));
	let oe = (t) => {
		if (!(e.isDisabled || e.isReadOnly)) {
			if (t == null || t instanceof Ns && t.isCleared(ee)) C(new Ns(h, g, b)), v(null);
			else if (!(t instanceof Ns)) t = De(t, d?.calendar || new pe()), C(new Ns(h, g, b)), v(t);
			else {
				if (t.isComplete(ee)) {
					let e = t.toValue(b ?? k);
					if (t.validate(e, ee)) {
						let t = De(e, d?.calendar || new pe());
						if (!_ || t.compare(_) !== 0) {
							C(new Ns(h, g, b)), v(t);
							return;
						}
					}
				}
				C(t);
			}
		}
	}, j = (0, Z.useMemo)(() => S.toValue(b ?? k).toDate(m), [
		S,
		m,
		b,
		k
	]), se = (0, Z.useMemo)(() => Vs(j, S, D, O, h, t, f), [
		j,
		D,
		O,
		S,
		h,
		t,
		f
	]), ce = (e, t) => {
		oe(S.cycle(e, t, k, ee));
	}, le = (0, Z.useMemo)(() => ws(_, c, l, u, T), [
		_,
		c,
		l,
		u,
		T
	]), ue = Le({
		...e,
		value: _,
		builtinValidation: le
	}), de = ue.displayValidation.isInvalid, fe = e.validationState || (de ? "invalid" : null);
	return {
		...ue,
		value: b,
		defaultValue: e.defaultValue ?? y,
		dateValue: j,
		calendar: h,
		setValue: oe,
		segments: se,
		dateFormatter: D,
		validationState: fe,
		isInvalid: de,
		granularity: f,
		maxGranularity: e.maxGranularity ?? "year",
		isDisabled: a,
		isReadOnly: o,
		isRequired: s,
		increment(e) {
			ce(e, 1);
		},
		decrement(e) {
			ce(e, -1);
		},
		incrementPage(e) {
			ce(e, Rs[e] || 1);
		},
		decrementPage(e) {
			ce(e, -(Rs[e] || 1));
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
			if (!(e.isDisabled || e.isReadOnly) && S.isComplete(ee)) {
				let e = S.toValue(b ?? k), t = De(e, d?.calendar || new pe());
				_ && t.compare(_) === 0 || v(t), C(new Ns(h, g, b));
			}
		},
		clearSegment(e) {
			let t = S;
			e !== "timeZoneName" && e !== "literal" && (t = S.clear(e)), oe(t);
		},
		formatValue(e) {
			if (!b) return "";
			let n = Ds(e, T);
			return new r(t, n).format(j);
		},
		getDateFormatter(e, t) {
			let n = Ds({}, {
				...T,
				...t
			});
			return new r(e, n);
		}
	};
}
function Vs(e, t, n, r, i, o, s) {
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
		let n = zs[e.type] || e.type, r = Ls[n];
		n === "era" && i.getEras().length === 1 && (r = !1);
		let a = Ls[n] && t[e.type] == null, l = Ls[n] ? Ms(n, e.value, o) : null, u = {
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
function Hs(e) {
	let { placeholderValue: t = new u(), minValue: n, maxValue: r, defaultValue: i, granularity: a, validate: o } = e, [s, c] = x(e.value, i ?? null, e.onChange), l = s || t, d = l && "day" in l ? l : void 0, f = i && "timeZone" in i ? i.timeZone : void 0, p = (0, Z.useMemo)(() => {
		let e = l && "timeZone" in l ? l.timeZone : void 0;
		return (e || f) && t ? we(Us(t), e || f) : Us(t);
	}, [
		t,
		l,
		f
	]), m = (0, Z.useMemo)(() => Us(n, d), [n, d]), h = (0, Z.useMemo)(() => Us(r, d), [r, d]), g = (0, Z.useMemo)(() => s && "day" in s ? Oe(s) : s, [s]), _ = (0, Z.useMemo)(() => s == null ? null : Us(s), [s]), v = (0, Z.useMemo)(() => i == null ? null : Us(i), [i]), y = (e) => {
		c(d || f ? e : e && Oe(e));
	};
	return {
		...Bs({
			...e,
			value: _,
			defaultValue: v,
			minValue: m,
			maxValue: h,
			onChange: y,
			granularity: a || "minute",
			maxGranularity: "hour",
			placeholderValue: p ?? void 0,
			createCalendar: () => new pe(),
			validate: (0, Z.useCallback)(() => o?.(s), [o, s])
		}),
		timeValue: g
	};
}
function Us(e, t = ge(he())) {
	return e ? "day" in e ? e : Ee(t, e) : null;
}
// node_modules/react-aria-components/dist/private/DateField.mjs
var Ws = /*#__PURE__*/ (0, Z.createContext)(null), Gs = /*#__PURE__*/ (0, Z.createContext)(null), Ks = /*#__PURE__*/ (0, Z.createContext)(null), qs = /*#__PURE__*/ (0, Z.createContext)(null), Js = /*#__PURE__*/ (0, Z.forwardRef)(function(e, t) {
	[e, t] = re(e, t, Gs);
	let { validationBehavior: n } = j(xe) || {}, r = e.validationBehavior ?? n ?? "native", { locale: i } = m(), a = Hs({
		...e,
		locale: i,
		validationBehavior: r
	}), s = (0, Z.useRef)(null), [c, l] = ae(!e["aria-label"] && !e["aria-labelledby"]), u = (0, Z.useRef)(null), { labelProps: d, fieldProps: f, inputProps: p, descriptionProps: h, errorMessageProps: g, ..._ } = Mo({
		...oe(e),
		label: l,
		inputRef: u,
		validationBehavior: r
	}, a, s), v = ie({
		...e,
		values: {
			state: a,
			isInvalid: a.isInvalid,
			isDisabled: a.isDisabled,
			isReadOnly: a.isReadOnly,
			isRequired: e.isRequired || !1
		},
		defaultClassName: "react-aria-TimeField"
	}), y = fe(e, { global: !0 });
	return delete y.id, /*#__PURE__*/ Z.createElement(ne, { values: [
		[qs, a],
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
		[Fe, { slots: {
			description: h,
			errorMessage: g
		} }],
		[o, _]
	] }, /*#__PURE__*/ Z.createElement(A.div, {
		...y,
		...v,
		ref: t,
		slot: e.slot || void 0,
		"data-invalid": a.isInvalid || void 0,
		"data-disabled": a.isDisabled || void 0,
		"data-readonly": a.isReadOnly || void 0,
		"data-required": e.isRequired || void 0
	}));
}), Ys = /*#__PURE__*/ (0, Z.forwardRef)(function(e, t) {
	let n = (0, Z.useContext)(Ks), r = (0, Z.useContext)(qs);
	return n || r ? /*#__PURE__*/ Z.createElement(Zs, {
		...e,
		ref: t
	}) : /*#__PURE__*/ Z.createElement(Xs, {
		...e,
		ref: t
	});
}), Xs = /*#__PURE__*/ (0, Z.forwardRef)((e, t) => {
	let [n, r] = re({ slot: e.slot }, t, Ws), { locale: i } = m(), a = Bs({
		...n,
		locale: i,
		createCalendar: ue
	}), o = (0, Z.useRef)(null), { fieldProps: s, inputProps: c } = jo({
		...n,
		inputRef: o
	}, a, r);
	return /*#__PURE__*/ Z.createElement(ne, { values: [
		[Ks, a],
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
	] }, /*#__PURE__*/ Z.createElement(Zs, e));
}), Zs = /*#__PURE__*/ (0, Z.forwardRef)((e, t) => {
	let { className: n, children: r } = e, i = (0, Z.useContext)(Ks), a = (0, Z.useContext)(qs), o = i ?? a;
	return /*#__PURE__*/ Z.createElement(Z.Fragment, null, /*#__PURE__*/ Z.createElement(y, {
		...e,
		ref: t,
		slot: e.slot || void 0,
		className: n ?? "react-aria-DateInput",
		isReadOnly: o.isReadOnly,
		isInvalid: o.isInvalid,
		isDisabled: o.isDisabled
	}, o.segments.map((e, t) => /*#__PURE__*/ (0, Z.cloneElement)(r(e), { key: t }))), /*#__PURE__*/ Z.createElement(C, { className: "" }));
}), Qs = /*#__PURE__*/ (0, Z.forwardRef)(function({ segment: n, ...r }, i) {
	let a = (0, Z.useContext)(Ks), o = (0, Z.useContext)(qs), s = a ?? o, c = e(i), { segmentProps: l } = Io(n, s, c), { focusProps: u, isFocused: d, isFocusVisible: f } = t(), { hoverProps: p, isHovered: m } = je({
		...r,
		isDisabled: s.isDisabled || n.type === "literal"
	}), h = ie({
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
	return /*#__PURE__*/ Z.createElement(A.span, {
		...ye(fe(r, { global: !0 }), l, u, p),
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
function $s(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function ec(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? $s(Object(n), !0).forEach(function(t) {
			tc(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : $s(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function tc(e, t, n) {
	return (t = nc(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function nc(e) {
	var t = rc(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function rc(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var ic = mr([Pa, (e, t) => t], (e, t) => e.filter((e) => e.type === "pie").find((e) => e.id === t)), ac = [], oc = (e, t, n) => n?.length === 0 ? ac : n, sc = mr([
	Ri,
	ic,
	oc
], (e, t, n) => {
	var r = e.chartData;
	if (t != null) {
		var i = t?.data != null && t.data.length > 0 ? t.data : r;
		if (i && i.length || n == null || (i = n.map((e) => ec(ec({}, t.presentationProps), e.props))), i != null) return i;
	}
}), cc = mr([
	sc,
	ic,
	oc
], (e, t, n) => {
	if (e != null && t != null) return e.map((e, r) => {
		var i, a = Wr(e, t.nameKey, t.name), o = wi(n == null || (i = n[r]) == null ? void 0 : i.props).color ?? wi(e).color ?? t.fill;
		return {
			value: Ur(a, t.dataKey),
			dataKey: t.dataKey,
			color: o,
			payload: e,
			type: t.legendType
		};
	});
}), lc = mr([
	sc,
	ic,
	oc,
	zi
], (e, t, n, r) => {
	if (t != null && e != null) return Vc({
		offset: r,
		pieSettings: t,
		displayedData: e,
		cells: n
	});
}), uc = ["key"], dc = [
	"onMouseEnter",
	"onClick",
	"onMouseLeave"
], fc = [
	"id",
	"graphicalItems",
	"explicitStyleProps",
	"pieFillObject"
], pc = ["id"];
function mc() {
	return mc = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, mc.apply(null, arguments);
}
function hc(e, t) {
	if (e == null) return {};
	var n, r, i = gc(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function gc(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
function _c(e, t) {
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
		t % 2 ? _c(Object(n), !0).forEach(function(t) {
			vc(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : _c(Object(n)).forEach(function(t) {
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
var xc = /* @__PURE__ */ new Set([
	"cx",
	"cy",
	"r",
	"name"
]);
function Sc(e) {
	var t = {};
	for (var n in e) Object.prototype.hasOwnProperty.call(e, n) && (n === "id" || $r(n) || (!ni(n) || xc.has(n)) && (t[n] = e[n]));
	return t;
}
var Cc = wn;
function wc(e, t, n, r) {
	var i = n[t % n.length];
	if (i != null) {
		var a = typeof e == "object" && e ? Q(Q({}, e), {}, { fill: wi(e).color }) : {}, o = Q(Q({}, Vr(r)), Vr(a)), s = Kr(a) || Kr(r);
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
function Tc(e) {
	return e.fill && e.fill !== "none" ? e.fill : e.stroke;
}
function Ec(e, t, n, r) {
	var i = wc(e.payload, t, n, r);
	return i == null ? e : Q(Q(Q({}, e), i), {}, { tooltipPayload: e.tooltipPayload?.map((e) => Q(Q({}, e), {}, {
		color: Tc(i),
		fill: i.fill
	})) });
}
function Dc(e) {
	var t = (0, Z.useMemo)(() => kr(e.children, Qe), [e.children]), n = ba(), r = ta((n) => cc(n, e.id, t));
	if (r == null) return null;
	var i = r.map((r, i) => {
		var a, o = Q(Q({}, r.payload), t == null || (a = t[i]) == null ? void 0 : a.props), s = zr(o, i, e.pieFillObject, n, Kr(e.explicitStyleProps)), c = wc(o, i, e.graphicalItems, e.explicitStyleProps);
		return c == null ? s == null ? r : Q(Q({}, r), {}, { fill: s }) : Q(Q({}, r), {}, {
			color: Tc(c),
			fill: s
		});
	});
	return /*#__PURE__*/ Z.createElement(Nn, { legendPayload: i });
}
function Oc(e) {
	if (e != null && typeof e != "boolean" && typeof e != "function") {
		if (/*#__PURE__*/ Z.isValidElement(e)) {
			var t = e.props?.fill;
			return typeof t == "string" ? t : void 0;
		}
		var n = e.fill;
		return typeof n == "string" ? n : void 0;
	}
}
var kc = /*#__PURE__*/ Z.memo((e) => {
	var t = e.dataKey, n = e.nameKey, r = e.sectors, i = e.stroke, a = e.strokeWidth, o = e.fill, s = e.name, c = e.hide, l = e.tooltipType, u = e.formatter, d = e.id, f = Oc(e.activeShape), p = {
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
			name: Ur(s, t),
			hide: c,
			type: l,
			color: o,
			unit: "",
			formatter: u,
			graphicalItemId: d
		}
	};
	return /*#__PURE__*/ Z.createElement(Pn, { tooltipEntrySettings: p });
}), Ac = (e, t) => e > t ? "start" : e < t ? "end" : "middle", jc = (e, t, n) => Hr(typeof t == "function" ? t(e) : t, n, n * .8), Mc = (e, t, n) => {
	var r = t.top, i = t.left, a = t.width, o = t.height, s = e.maxRadius ?? Br(a, o);
	return {
		cx: i + Hr(e.cx, a, a / 2),
		cy: r + Hr(e.cy, o, o / 2),
		innerRadius: Hr(e.innerRadius, s, 0),
		outerRadius: jc(n, e.outerRadius, s),
		maxRadius: e.maxRadius ?? Math.sqrt(a * a + o * o) / 2
	};
}, Nc = (e, t) => di(t - e) * Math.min(Math.abs(t - e), 360), Pc = (e, t) => {
	if (/*#__PURE__*/ Z.isValidElement(e)) return /*#__PURE__*/ Z.cloneElement(e, t);
	if (typeof e == "function") return e(t);
	var n = ur("recharts-pie-label-line", typeof e == "boolean" ? "" : e.className);
	t.key;
	var r = hc(t, uc);
	return /*#__PURE__*/ Z.createElement(ht, mc({}, r, {
		type: "linear",
		className: n
	}));
}, Fc = (e, t, n, r) => {
	if (/*#__PURE__*/ Z.isValidElement(e)) return /*#__PURE__*/ Z.cloneElement(e, t);
	var i = n;
	if (typeof e == "function" && (i = e(t), /*#__PURE__*/ Z.isValidElement(i))) return i;
	var a = ur("recharts-pie-label-text", Pr(e));
	return /*#__PURE__*/ Z.createElement(qn, mc({}, t, {
		alignmentBaseline: "middle",
		className: a,
		background: r
	}), i);
};
function Ic(e) {
	if (!(typeof e != "object" || !e || /*#__PURE__*/ Z.isValidElement(e) || "position" in e)) return e;
}
function Lc(e) {
	var t = e.sectors, n = e.props, r = e.showLabels, i = ia(), a = n.label, o = n.labelLine, s = n.dataKey;
	if (!r || !a || !t) return null;
	var c = qi(n), l = Ji(a), u = Ic(a), d = Ji(o), f = typeof a == "object" && "offsetRadius" in a && typeof a.offsetRadius == "number" && a.offsetRadius || 20, p = t.map((e, t) => {
		var n = (e.startAngle + e.endAngle) / 2, r = vi(e.cx, e.cy, e.outerRadius + f, n), p = Sc(e), m = Q(Q(Q(Q({}, c), p), {}, {
			fill: e.fill,
			stroke: "none"
		}, l), {}, {
			index: t,
			textAnchor: Ac(r.x, e.cx)
		}, r), h = nr(i?.(t), {
			fill: u?.fill,
			style: u?.style ?? m.style,
			background: u?.background
		}, m.fill), g = Q(Q({}, m), h), _ = Q(Q(Q(Q({}, c), p), {}, {
			fill: "none",
			stroke: e.fill
		}, d), {}, {
			index: t,
			points: [vi(e.cx, e.cy, e.outerRadius, n), r],
			key: "line"
		});
		return /*#__PURE__*/ Z.createElement(Xn, {
			zIndex: bt.label,
			key: `label-${e.startAngle}-${e.endAngle}-${e.midAngle}-${t}`
		}, /*#__PURE__*/ Z.createElement(Ht, null, o && Pc(o, _), Fc(a, g, Wr(e.payload, s, e.value), h.background)));
	});
	return /*#__PURE__*/ Z.createElement(Ht, { className: "recharts-pie-labels" }, p);
}
function Rc(e) {
	var t = e.sectors, n = e.props, r = e.showLabels, i = n.label;
	return typeof i == "object" && i && "position" in i ? /*#__PURE__*/ Z.createElement(Vt, { label: i }) : /*#__PURE__*/ Z.createElement(Lc, {
		sectors: t,
		props: n,
		showLabels: r
	});
}
function zc(e) {
	var t = e.sectors, n = e.activeShape, r = e.inactiveShape, i = e.allOtherPieProps, a = e.shape, o = e.id, s = e.animationElapsedTime, c = e.isAnimating, l = e.isEntrance, u = e.indexedActiveStyles, d = ta(Li), f = ta(Fi), p = ta(Ii), m = i.onMouseEnter, h = i.onClick, g = i.onMouseLeave, _ = hc(i, dc), v = ca(m, i.dataKey, o), y = la(g), b = sa(h, i.dataKey, o);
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
			[_t]: m,
			[gt]: o
		}), T = g && !C ? Nr(S === Cc || S, u[m % u.length], e.payload) : void 0, E = T == null ? w : Q(Q({}, w), T);
		return /*#__PURE__*/ Z.createElement(Ht, mc({
			key: `sector-${e?.startAngle}-${e?.endAngle}-${e.midAngle}-${m}`,
			tabIndex: -1,
			className: "recharts-pie-sector"
		}, er(_, e, m), {
			onMouseEnter: v(e, m),
			onMouseLeave: y(e, m),
			onClick: b(e, m)
		}), /*#__PURE__*/ Z.createElement(In, {
			option: S,
			DefaultShape: Cc,
			shapeProps: E
		}));
	}));
}
function Bc(e) {
	return ti(e) && e !== 0;
}
function Vc(e) {
	var t = e.pieSettings, n = e.displayedData, r = e.cells, i = e.offset, a = t.cornerRadius, o = t.startAngle, s = t.endAngle, c = t.dataKey, l = t.nameKey, u = t.tooltipType, d = Math.abs(t.minAngle), f = Nc(o, s), p = Math.abs(f), m = n.filter((e) => Bc(Wr(e, c, 0))).length, h = m <= 1 ? 0 : t.paddingAngle ?? 0, g = n.findIndex((e) => Bc(Wr(e, c, 0))), _ = (p >= 360 ? m : m - 1) * h, v = n.reduce((e, t) => {
		var n = Wr(t, c, 0);
		return e + (ti(n) ? n : 0);
	}, 0), y = d > 0 && v > 0 && n.some((e) => {
		var t = Wr(e, c, 0), n = (ti(t) ? t : 0) / v;
		return Bc(t) && n * p < d;
	}) ? d : 0, b = p - m * y - _, x;
	if (v > 0) {
		var S;
		x = n.map((e, n) => {
			var s = Wr(e, c, 0), d = Wr(e, l, n), p = Mc(t, i, e), m = (ti(s) ? s : 0) / v, _, x = Q(Q({}, e), r && r[n] && r[n].props), C = Q({}, x);
			delete C.id;
			var w = wi(x), T = w.color ?? t.fill, E = n > 0 && n === g, D = Bc(s) && !E;
			_ = n ? S.endAngle + di(f) * h * +!!D : o;
			var O = _ + di(f) * ((Bc(s) ? y : 0) + m * b), k = (_ + O) / 2, ee = (p.innerRadius + p.outerRadius) / 2, te = [{
				name: d,
				value: s,
				payload: x,
				dataKey: c,
				type: u,
				color: T,
				fill: T,
				graphicalItemId: t.id
			}], ne = vi(p.cx, p.cy, ee, k);
			return S = Q(Q(Q(Q(Q({}, t.presentationProps), {}, {
				percent: m,
				cornerRadius: typeof a == "string" ? parseFloat(a) : a,
				name: d,
				tooltipPayload: te,
				midAngle: k,
				middleRadius: ee,
				tooltipPosition: ne
			}, C), w.fillObject == null ? void 0 : { fill: T }), p), {}, {
				value: s,
				dataKey: c,
				startAngle: _,
				endAngle: O,
				payload: x,
				paddingAngle: D ? di(f) * h : 0
			}), S;
		});
	}
	return x;
}
function Hc(e) {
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
	return /*#__PURE__*/ Z.createElement(an, { value: t ? i : void 0 }, r);
}
var Uc = (e, t) => {
	if (e == null) return [];
	var n = [], r = e.find((e) => e.status !== "removed"), i = r ? r.next.startAngle : 0;
	return e.forEach((e, r) => {
		if (e.status !== "removed") {
			if (e.status === "matched") {
				var a = r > 0 ? Qr(Mr(e.prev, "paddingAngle", 0), Mr(e.next, "paddingAngle", 0), t) : 0, o = Qr(e.prev.endAngle - e.prev.startAngle, e.next.endAngle - e.next.startAngle, t), s = Q(Q({}, e.next), {}, {
					startAngle: i + a,
					endAngle: i + o + a
				});
				n.push(s), i = s.endAngle;
			} else {
				var c = r > 0 ? Mr(e.next, "paddingAngle", 0) : 0, l = Qr(0, e.next.endAngle - e.next.startAngle, t), u = Q(Q({}, e.next), {}, {
					startAngle: i + c,
					endAngle: i + l + c
				});
				n.push(u), i = u.endAngle;
			}
		}
	}), n;
};
function Wc(e) {
	var t = e.props, n = e.previousSectorsRef, r = e.id, i = e.graphicalItems, a = e.indexedActiveStyles, o = t.sectors, s = t.activeShape, c = t.inactiveShape, l = t.animationInterpolateFn, u = aa(i), d = ea(t.onAnimationStart, t.onAnimationEnd), f = d.isAnimating, p = d.handleAnimationStart, m = d.handleAnimationEnd, h = pa();
	if (h == null) return null;
	var g = o[0];
	return /*#__PURE__*/ Z.createElement(yt, { value: u }, /*#__PURE__*/ Z.createElement(vt, { value: Or }, /*#__PURE__*/ Z.createElement(Hc, {
		showLabels: !f,
		sectors: o
	}, /*#__PURE__*/ Z.createElement(Ge, {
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
	}, (e, n, i) => /*#__PURE__*/ Z.createElement(Ht, null, /*#__PURE__*/ Z.createElement(zc, {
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
	}))), /*#__PURE__*/ Z.createElement(Rc, {
		showLabels: !f,
		sectors: o,
		props: t
	}), /*#__PURE__*/ Z.createElement(rn, {
		cx: g?.cx ?? 0,
		cy: g?.cy ?? 0,
		innerRadius: g?.innerRadius ?? 0,
		outerRadius: g?.outerRadius ?? 0,
		startAngle: t.startAngle,
		endAngle: t.endAngle,
		clockWise: !1
	}, t.children))));
}
var Gc = {
	animationBegin: 400,
	animationDuration: 1500,
	animationEasing: "ease",
	animationInterpolateFn: Uc,
	animationMatchBy: ui,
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
	shape: Cc,
	startAngle: 0,
	stroke: "#fff",
	zIndex: bt.area
};
function Kc(e) {
	var t = e.id, n = e.graphicalItems, r = e.explicitStyleProps, i = e.pieFillObject, a = hc(e, fc), o = e.hide, s = e.className, c = e.rootTabIndex, l = ba(), u = (0, Z.useMemo)(() => kr(e.children, Qe), [e.children]), d = Kr(r), f = (0, Z.useMemo)(() => n.map((e) => d ? Ca(e.active) : e.active), [n, d]), p = ta((e) => lc(e, t, u)), m = (0, Z.useRef)(null), h = ur("recharts-pie", s);
	if (o || p == null) return m.current = null, /*#__PURE__*/ Z.createElement(Ht, {
		tabIndex: c,
		className: h
	});
	var g = p.map((e, t) => Ec(e, t, n, r)), _ = g.map((e, t) => zr(e.payload, t, i, l, d)), v = _.map((e, n) => e == null ? void 0 : Rr(Lr(t, n))), y = n.length > 0;
	return /*#__PURE__*/ Z.createElement(Xn, { zIndex: e.zIndex }, /*#__PURE__*/ Z.createElement(kc, {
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
	}), /*#__PURE__*/ Z.createElement(Ht, {
		tabIndex: c,
		className: h
	}, _.some((e) => e != null) && /*#__PURE__*/ Z.createElement("defs", null, _.map((e, n) => e == null ? null : /*#__PURE__*/ Z.createElement(Nt, {
		key: n,
		id: Lr(t, n),
		fillObject: e,
		color: g[n]?.fill
	}))), /*#__PURE__*/ Z.createElement(Wc, {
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
function qc(e) {
	var t = Gi(e.fill), n = t.color, r = t.fillObject, i = Q(Q({}, e), {}, { fill: n }), a = Ai(i, Gc), o = na((e) => ({ graphicalItems: e.graphicalItems }), {}, void 0), s = {
		fill: i.fill,
		fillOpacity: i.fillOpacity,
		stroke: i.stroke,
		strokeOpacity: i.strokeOpacity,
		strokeWidth: i.strokeWidth,
		strokeDasharray: i.strokeDasharray
	}, c = a.id, l = hc(a, pc), u = qi(l);
	return /*#__PURE__*/ Z.createElement(pn, {
		id: c,
		type: "pie"
	}, (e) => /*#__PURE__*/ Z.createElement(Z.Fragment, null, /*#__PURE__*/ Z.createElement(Mn, {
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
	}), /*#__PURE__*/ Z.createElement(Dc, mc({}, l, {
		id: e,
		graphicalItems: Fr(o?.graphicalItems) ?? [],
		explicitStyleProps: s,
		pieFillObject: r
	})), /*#__PURE__*/ Z.createElement(Kc, mc({}, l, {
		id: e,
		graphicalItems: Fr(o?.graphicalItems) ?? [],
		explicitStyleProps: s,
		pieFillObject: r
	}))));
}
var Jc = qc;
Jc.displayName = "Pie";
// node_modules/recharts/es6/chart/PieChart.js
function Yc(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Xc(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Yc(Object(n), !0).forEach(function(t) {
			Zc(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Yc(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Zc(e, t, n) {
	return (t = Qc(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Qc(e) {
	var t = $c(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function $c(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var el = ["item"], tl = Xc(Xc({}, Na), {}, {
	layout: "centric",
	startAngle: 0,
	endAngle: 360
}), nl = /*#__PURE__*/ (0, Z.forwardRef)((e, t) => {
	var n = Ai(e, tl);
	return /*#__PURE__*/ Z.createElement(Ma, {
		chartName: "PieChart",
		defaultTooltipEventType: "item",
		validateTooltipEventTypes: el,
		tooltipPayloadSearcher: rr,
		categoricalChartProps: n,
		ref: t
	});
}), rl = "input:not([type=\"hidden\"]), textarea, button[aria-haspopup=\"listbox\"]";
function il() {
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
				let t = [...e?.querySelectorAll("[data-settings-field]") ?? []].filter((e) => r.includes(e.dataset.settingsField ?? "")).map((e) => e.querySelector(rl)).filter((e) => !(!e || e.matches(":disabled")));
				t[0]?.focus();
				let n = t.map((e) => e.closest("[data-input-size]>div") ?? e).filter((e) => getComputedStyle(e).animationName === "field-shake");
				for (let e of n) e.style.animationName = "none";
				n[0]?.offsetWidth;
				for (let e of n) e.style.removeProperty("animation-name");
			}), !1);
		}
	};
}
var al = (e) => e.trim().replace(/\/+$/, "");
function ol(e) {
	let t = al(e);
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
function sl(e) {
	let t = al(e);
	if (!t || ol(t)) return !1;
	let { hostname: n } = new URL(t.includes("://") ? t : `http://${t}`);
	return n === "localhost" || n === "[::1]" || /^127\.\d+\.\d+\.\d+$/.test(n);
}
function cl(e) {
	return "/" + e.trim().replaceAll("\\", "/").split("/").filter(Boolean).join("/");
}
function ll(e) {
	if (!e.trim()) return !1;
	let t = cl(e);
	return t === "/" || t.split("/").some((e) => e === "." || e === "..");
}
// src/react/pt/dispatch.tsx
var $ = Oi(), ul = {
	legacy: "dispatchLegacy",
	v1: "dispatchV1",
	frozen: "dispatchFrozen"
}, dl = {
	legacy: "dispatchConfirmRestore",
	v1: "dispatchConfirmCutover",
	frozen: "dispatchConfirmFreeze"
}, fl = (e) => K(e === "web" ? "dispatchWeb" : "dispatchBrowser");
function pl({ binding: e }) {
	let t = e.snapshot, n = [
		["dispatchLegacyIds", t.legacy_ids],
		["dispatchIntentIds", t.intent_ids],
		["dispatchAddedLegacy", t.added_legacy_ids],
		["dispatchAddedIntents", t.added_intent_ids],
		["dispatchUnresolved", t.unresolved_ids],
		["dispatchUnresolvedIntents", t.unresolved_intent_ids]
	];
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: ir,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
				K("dispatchActive"),
				" · ",
				K(ul[e.owner])
			] }),
			/* @__PURE__ */ (0, $.jsxs)("span", {
				className: mi,
				children: [
					K("dispatchGeneration"),
					" ",
					e.generation,
					" · ",
					K("dispatchRevision"),
					" ",
					e.revision,
					" · ",
					_r(e.cutover_at)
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
function ml({ binding: e, scope: t, generation: n, description: r, busy: i, send: a }) {
	let [o, s] = (0, Z.useState)(), c = e?.owner === "frozen", l = e && (e.generation !== n || e.mapping_id !== t.mapping_id), u = !!e && !!(e.snapshot.unresolved_ids.length || e.snapshot.unresolved_intent_ids?.length), d = c && !l && !u;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		e && /* @__PURE__ */ (0, $.jsx)(pl, { binding: e }),
		l && /* @__PURE__ */ (0, $.jsx)("p", { children: K("dispatchChanged") }),
		u && /* @__PURE__ */ (0, $.jsx)("p", { children: K("dispatchBlocked") }),
		o && (o === "frozen" || d) ? /* @__PURE__ */ (0, $.jsxs)("section", {
			className: ir,
			role: "alert",
			children: [
				/* @__PURE__ */ (0, $.jsx)("p", { children: K(o === "frozen" ? "dispatchFreezeHelp" : "dispatchVerify") }),
				/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
					r,
					" → ",
					K(ul[o])
				] }),
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: Mi,
					children: [/* @__PURE__ */ (0, $.jsx)(N, {
						size: "small",
						disabled: i,
						onClick: () => {
							s(void 0), a(o);
						},
						children: K(dl[o])
					}), /* @__PURE__ */ (0, $.jsx)(N, {
						size: "small",
						variant: "secondary",
						disabled: i,
						onClick: () => s(void 0),
						children: K("back")
					})]
				})
			]
		}) : /* @__PURE__ */ (0, $.jsxs)("div", {
			className: Mi,
			children: [/* @__PURE__ */ (0, $.jsx)(N, {
				size: "small",
				variant: "secondary",
				disabled: i,
				onClick: () => s("frozen"),
				children: K(c && !l ? "dispatchRefresh" : "dispatchFreeze")
			}), d && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(N, {
				size: "small",
				variant: "secondary",
				disabled: i,
				onClick: () => s("v1"),
				children: K("dispatchCutover")
			}), /* @__PURE__ */ (0, $.jsx)(N, {
				size: "small",
				variant: "secondary",
				disabled: i,
				onClick: () => s("legacy"),
				children: K("dispatchRestore")
			})] })]
		})
	] });
}
function hl({ status: e }) {
	let t = ha("dispatch/bindings", 15e3), n = $i(), [r, i] = (0, Z.useState)("web"), [a, o] = (0, Z.useState)(e.libraries[0]?.id || ""), [s, c] = (0, Z.useState)(""), [l, u] = (0, Z.useState)(""), d = e.libraries.find((e) => e.id === a), f = (e) => t.data?.items.find((t) => t.provider === e && t.entry === r), p = e.downloaders.filter((e) => e.enabled && ["qbittorrent", "transmission"].includes(e.driver || "") && e.generation != null && e.mappings.some((e) => e.library_id === a) && t.data?.channels?.some((t) => t.library_id === a && t.provider === e.driver)), m = p.filter((e) => {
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
			className: mi,
			children: K("dispatchHelp")
		}),
		/* @__PURE__ */ (0, $.jsxs)("div", {
			className: Dr,
			children: [
				/* @__PURE__ */ (0, $.jsx)(ct, {
					name: "library",
					options: e.libraries,
					value: a,
					disabled: n.busy,
					select: (e) => {
						o(e), c(""), u("");
					}
				}),
				/* @__PURE__ */ (0, $.jsx)(ct, {
					name: "dispatchScope",
					value: r,
					disabled: n.busy,
					select: i,
					options: ["web", "browser"].map((e) => ({
						id: e,
						label: fl(e)
					}))
				}),
				/* @__PURE__ */ (0, $.jsx)(ct, {
					name: "client",
					options: m,
					value: h?.id || "",
					disabled: n.busy,
					select: (e) => {
						c(e), u("");
					}
				}),
				/* @__PURE__ */ (0, $.jsx)(ct, {
					name: "mapping",
					options: g,
					value: _?.id || "",
					disabled: n.busy,
					select: u
				})
			]
		}),
		t.data && !p.length && /* @__PURE__ */ (0, $.jsx)("p", { children: K("dispatchNoChannel") }),
		/* @__PURE__ */ (0, $.jsx)(on, {
			error: t.error,
			retry: t.refetch
		}),
		/* @__PURE__ */ (0, $.jsx)(on, { error: n.error }),
		(y || m.length < p.length) && /* @__PURE__ */ (0, $.jsx)("p", { children: K("dispatchConflict") }),
		t.data && !t.error && !y && b && h?.generation != null && /* @__PURE__ */ (0, $.jsx)(ml, {
			binding: v,
			scope: b,
			generation: h.generation,
			busy: x,
			send: (e) => n.run(async () => {
				b && !y && t.data && !t.error && await wa("dispatch/switch", {
					...b,
					expected_revision: v?.revision ?? 0,
					owner: e
				});
			}),
			description: [
				d?.label,
				fl(r),
				si(h.driver),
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
function gl({ status: e }) {
	let [t, n] = (0, Z.useState)(!1);
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		className: ir,
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			className: Mi,
			children: /* @__PURE__ */ (0, $.jsx)(N, {
				size: "small",
				variant: "secondary",
				"aria-expanded": t,
				onClick: () => n(!t),
				children: K(t ? "collapse" : "dispatchPanel")
			})
		}), t && /* @__PURE__ */ (0, $.jsx)(hl, { status: e })]
	});
}
// src/react/pt/mappings.tsx
function _l(e, t) {
	return e.filter((e) => e.kind === t).map((e) => ({
		id: e.root_id,
		label: e.label + " · " + si(e.mount_state) + (e.available_bytes == null ? "" : " · " + Ar(e.available_bytes))
	}));
}
function vl({ clients: e }) {
	let t = da("roots"), n = da("mappings"), r = $i(), [i, a] = (0, Z.useState)(""), [o, s] = (0, Z.useState)(""), [c, l] = (0, Z.useState)(""), [u, d] = (0, Z.useState)(""), [f, p] = (0, Z.useState)("index_in_place"), [m, h] = (0, Z.useState)(!1), [g, _] = (0, Z.useState)(!1), [v, y] = (0, Z.useState)(), b = e.find((e) => e.id === i) || (!i && e.length === 1 ? e[0] : void 0), x = _l(t.data || [], "source"), S = _l(t.data || [], "library"), C = o || (x.length === 1 ? x[0].id : ""), w = c || (S.length === 1 ? S[0].id : ""), T = b && u.trim() && n.data && x.some((e) => e.id === C) && S.some((e) => e.id === w), E = n.data?.filter((e) => e.downloader_id === b?.id && e.source_root_id === C && e.library_root_id === w).sort((e, t) => t.version - e.version)[0];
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
		className: ir,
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
				t.probe_result?.auto_hardlink ? K("autoHardlink") : si(t.mode)
			] }, t.mapping_id)),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Dr,
				children: [
					/* @__PURE__ */ (0, $.jsx)(ct, {
						name: "client",
						select: a,
						value: b?.id || "",
						options: e,
						disabled: r.busy
					}),
					/* @__PURE__ */ (0, $.jsx)(R, {
						label: K("remote"),
						name: "remote_root",
						value: u,
						onChange: d,
						isDisabled: r.busy,
						placeholder: b?.default_save_path
					}),
					/* @__PURE__ */ (0, $.jsx)(ct, {
						name: "sourceRoot",
						select: s,
						value: C,
						options: x,
						disabled: r.busy
					}),
					/* @__PURE__ */ (0, $.jsx)(ct, {
						name: "library",
						select: l,
						value: w,
						options: S,
						disabled: r.busy
					}),
					/* @__PURE__ */ (0, $.jsx)(ct, {
						name: "strategy",
						select: p,
						value: f,
						options: lr("index_in_place", "hardlink", "copy"),
						disabled: r.busy
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)("p", {
				className: mi,
				children: [
					K(f === "index_in_place" ? "mappingHelp" : "probeHelp"),
					" ",
					E && K("newVersion")
				]
			}),
			f !== "index_in_place" && /* @__PURE__ */ (0, $.jsx)(ot, {
				isSelected: g,
				isDisabled: !T || r.busy,
				onChange: (e) => {
					y(void 0), _(e), h(!1);
				},
				children: K(f === "hardlink" ? "allowHardlink" : "allowCopy")
			}),
			f === "hardlink" && g && /* @__PURE__ */ (0, $.jsx)(ot, {
				isSelected: m,
				isDisabled: !T || r.busy,
				onChange: (e) => {
					y(void 0), h(e);
				},
				children: K("allowAutomaticLink")
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Mi,
				children: [/* @__PURE__ */ (0, $.jsx)(N, {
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
							...g ? { idempotency_key: Di() } : {}
						};
						y(g ? await wa("mappings/probe", e) : await xa(He + "mappings/probe", e));
					}),
					children: K("probePath")
				}), /* @__PURE__ */ (0, $.jsx)(N, {
					size: "small",
					disabled: r.busy || !T || !k,
					onClick: () => r.run(async () => {
						y(void 0), k && v && Date.parse(v.expires_at) > Date.now() && (await wa("mappings", {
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
						si(e.name),
						" · ",
						si(e.state),
						" ",
						e.reason && (O && e.reason === "SAMPLE_REQUIRED" ? K("ownerDeferred") : si(e.reason))
					] }, e.name)),
					v.sample && /* @__PURE__ */ (0, $.jsxs)("span", { children: [
						v.sample.remote_path,
						" → ",
						v.sample.source_path
					] }),
					v.expires_at && /* @__PURE__ */ (0, $.jsxs)("span", {
						className: "text-body-2-regular text-text-secondary wrap-anywhere",
						children: [
							K("validUntil"),
							" ",
							_r(v.expires_at)
						]
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(on, { error: r.error || t.error || n.error })
		]
	});
}
// src/react/pt/settings.tsx
var yl = {
	search_day: 1e3,
	detail_hour: 100,
	acquire_hour: 100,
	acquire_day: 1e3
}, bl = Object.keys(yl);
function xl(e) {
	return Object.fromEntries(bl.map((t) => [t, String(e?.[t] ?? yl[t] * .8)]));
}
var Sl = (e) => e.split(/[,，\s]+/).filter(Boolean);
function Cl({ data: e }) {
	let t = e.stages || {}, n = [
		"auth",
		t.latest ? "latest" : "search",
		"resolve",
		"receive"
	], r = [t.resolve, t.receive].some((e) => ["blocked", "uncertain"].includes(e?.state));
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-2",
		role: "status",
		children: [
			/* @__PURE__ */ (0, $.jsx)("dl", {
				className: "inline-grid w-full min-w-0 grid-cols-2 gap-2 @xl:grid-cols-4",
				children: n.map((e) => {
					let n = t[e], r = n?.state, i = r === "verified" ? "lime" : r === "blocked" ? "rose" : r === "uncertain" ? "orange" : "neutral", a = r === "verified" ? "verified" : r === "blocked" ? "failed" : r === "uncertain" ? "stageUncertain" : "stageUnknown";
					return /* @__PURE__ */ (0, $.jsxs)("div", {
						className: Xi + " flex min-w-0 flex-col gap-1.5",
						children: [/* @__PURE__ */ (0, $.jsx)("dt", {
							className: "text-body-2-medium",
							children: K(e === "search" ? "stageSearch" : e)
						}), /* @__PURE__ */ (0, $.jsxs)("dd", {
							className: "flex flex-col items-start gap-1",
							children: [
								/* @__PURE__ */ (0, $.jsx)(st, {
									color: i,
									variant: "caption",
									children: K(a)
								}),
								n?.checked_at && /* @__PURE__ */ (0, $.jsx)("time", {
									className: "text-caption-1-regular tabular-nums text-text-secondary",
									dateTime: n.checked_at,
									children: _r(n.checked_at)
								}),
								n?.reason && /* @__PURE__ */ (0, $.jsx)("span", {
									className: "text-body-2-regular",
									children: si(n.reason)
								})
							]
						})]
					}, e);
				})
			}),
			e.download_config && /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: K({
					preset: "downloadPreset",
					custom: "downloadCustom",
					missing: "downloadMissing"
				}[e.download_config])
			}),
			r && /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-2-regular text-text-secondary wrap-anywhere",
					children: K("reviewOriginal")
				}), /* @__PURE__ */ (0, $.jsx)(Je, {
					href: "/downloads",
					size: "small",
					children: K("viewTasks")
				})]
			})
		]
	});
}
function wl({ data: e }) {
	return e?.stages ? /* @__PURE__ */ (0, $.jsx)(Cl, { data: e }) : e ? /* @__PURE__ */ (0, $.jsxs)("div", {
		className: mi,
		role: "status",
		children: [
			/* @__PURE__ */ (0, $.jsxs)("p", { children: [
				si(e.state),
				" ",
				e.reason && si(e.reason),
				" ",
				e.app_version,
				" ",
				e.protocol,
				" ",
				e.default_save_path
			] }),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: Mi,
				children: Object.entries(e.capabilities || {}).map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)("span", {
					title: _r(t.checked_at),
					children: [
						si(e),
						" · ",
						si(t.state),
						" ",
						t.reason && si(t.reason)
					]
				}, e))
			}),
			e.download_config && /* @__PURE__ */ (0, $.jsx)("p", { children: K({
				preset: "downloadPreset",
				custom: "downloadCustom",
				missing: "downloadMissing"
			}[e.download_config]) }),
			e.risks?.map((e) => /* @__PURE__ */ (0, $.jsx)("p", { children: si(e) }, e))
		]
	}) : null;
}
function Tl({ kind: e, saved: t, close: n }) {
	let r = e === "connections", [i, a] = (0, Z.useState)(t?.kind || t?.driver || (r ? "mteam" : "qbittorrent")), [o, s] = (0, Z.useState)(t?.uses || [i === "rss" ? "latest" : "search"]), [c, l] = (0, Z.useState)(!1), [u, d] = (0, Z.useState)(() => xl(t?.limits)), [f, p] = (0, Z.useState)(!1), [m, h] = (0, Z.useState)(t?.label || ""), [g, _] = (0, Z.useState)(t?.site_id || "mteam"), [v, y] = (0, Z.useState)(t ? "keep" : "normal"), [b, x] = (0, Z.useState)(""), [S, C] = (0, Z.useState)(""), [w, T] = (0, Z.useState)(""), [E, D] = (0, Z.useState)(t?.categories?.join(", ") || ""), [O, k] = (0, Z.useState)(""), [ee, te] = (0, Z.useState)(""), [ne, re] = (0, Z.useState)(t ? "keep" : "replace"), [ie, ae] = (0, Z.useState)(), A = $i(), oe = i === "rss", j = i === "mteam", se = ne === "replace", ce = !j || f, le = m.trim() || (j && !t ? K("mteam") : ""), ue = xl(t?.limits), de = j && bl.some((e) => u[e] !== ue[e]), fe = bl.every((e) => /^[1-9][0-9]*$/.test(u[e]) && Number(u[e]) <= yl[e]) && Number(u.acquire_hour) <= Number(u.acquire_day), pe = (!j || fe) && le && (!r || g.trim() && o.some((e) => e !== "auto")) && (b.trim() || t && !oe || j || t && !se) && (!t || !b.trim() || ne !== "keep") && (!se || oe || (r ? ee || !t && !j : !t || O || ee)), M = {
		...j && v !== "keep" ? { mode: v } : {},
		...c ? {
			tracker_hosts: [],
			download_hosts: []
		} : {},
		...S.trim() ? { tracker_hosts: Sl(S) } : {},
		...j && w.trim() ? { download_hosts: Sl(w) } : {}
	}, me = (e) => {
		d(xl()), a(e), _(e), p(!1), C(""), T(""), D(""), s([e === "rss" ? "latest" : "search"]), ae(void 0), x(""), te(""), k("");
	}, he = () => ({
		label: le,
		...t ? {
			expected_revision: t.revision,
			secret_action: ne
		} : {},
		...r ? {
			...de ? {
				limits: Object.fromEntries(bl.map((e) => [e, Number(u[e])])),
				...t ? { expected_limits_revision: t.limits_revision ?? 0 } : {}
			} : {},
			...t ? {} : {
				site_id: g.trim(),
				kind: i
			},
			uses: o,
			...b.trim() ? { endpoint_profile: b.trim() } : {},
			...Object.keys(M).length ? { profile: M } : {},
			categories: Sl(E),
			...se && !oe ? { secret: { [j ? "x_api_key" : "api_key"]: ee } } : {}
		} : {
			...t ? {} : {
				driver: i,
				mapping_ids: []
			},
			...b.trim() ? { endpoint: b.trim() } : {},
			...se ? { auth: {
				username: O,
				password: ee
			} } : {}
		}
	});
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: ir,
		onInput: () => ae(void 0),
		children: [
			/* @__PURE__ */ (0, $.jsx)("h4", {
				className: qr,
				children: K(t ? "edit" : r ? "addSite" : "addClient")
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Dr,
				children: [
					/* @__PURE__ */ (0, $.jsx)(ct, {
						name: "protocol",
						disabled: !!t || A.busy,
						value: i,
						options: r ? lr("mteam", "torznab", "rss") : lr("qbittorrent", "transmission"),
						select: me
					}),
					j && /* @__PURE__ */ (0, $.jsx)(ct, {
						name: "mode",
						value: v,
						disabled: A.busy,
						options: t ? lr("keep", "normal", "adult") : lr("normal", "adult"),
						select: (e) => {
							y(e), ae(void 0);
						}
					}),
					t && /* @__PURE__ */ (0, $.jsx)(ct, {
						name: "credentials",
						value: ne,
						options: lr("keep", "replace", "clear"),
						disabled: A.busy,
						select: (e) => {
							re(e), te(""), k(""), x("");
						}
					}),
					!r && se && /* @__PURE__ */ (0, $.jsx)(R, {
						label: K("user"),
						value: O,
						onChange: k,
						isDisabled: A.busy,
						autoComplete: "off"
					}),
					se && !oe && /* @__PURE__ */ (0, $.jsx)(R, {
						label: K(r ? "apiKey" : "password"),
						type: "password",
						autoComplete: "new-password",
						value: ee,
						onChange: te,
						isDisabled: A.busy
					})
				]
			}),
			j && /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(N, {
					size: "small",
					variant: "secondary",
					"aria-expanded": f,
					disabled: A.busy,
					onClick: () => p(!f),
					children: K(f ? "collapseAdvanced" : "advancedSettings")
				}), /* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-2-regular text-text-secondary wrap-anywhere",
					children: K(t ? "keepSiteSettings" : "mteamDefaults")
				})]
			}),
			t && j && f && /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(N, {
					size: "small",
					variant: "secondary",
					disabled: A.busy,
					"aria-pressed": c,
					onClick: () => {
						l(!c), C(""), T("");
					},
					children: K(c ? "undoHostReset" : "resetHosts")
				}), /* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-2-regular text-text-secondary wrap-anywhere",
					children: K("hostResetHint")
				})]
			}),
			c && /* @__PURE__ */ (0, $.jsx)("p", { children: K("hostResetPending") }),
			ce && /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "inline-grid w-full min-w-0 items-end grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3",
				children: [
					/* @__PURE__ */ (0, $.jsx)(R, {
						label: K("label"),
						value: m,
						placeholder: j ? K("mteam") : void 0,
						onChange: h,
						isDisabled: A.busy
					}),
					r && /* @__PURE__ */ (0, $.jsx)(R, {
						label: K("siteId"),
						value: g,
						onChange: _,
						isDisabled: !!t || A.busy
					}),
					(!t || se || !oe && ne === "clear") && /* @__PURE__ */ (0, $.jsx)(R, {
						label: K(oe ? "feed" : "endpoint"),
						type: oe ? "password" : "text",
						placeholder: t ? K("unchanged") : j ? K("defaultMteam") : void 0,
						autoComplete: "off",
						value: b,
						onChange: x,
						isDisabled: A.busy
					}),
					r && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsx)(R, {
							label: K("trackerHosts"),
							placeholder: t ? K("unchanged") : void 0,
							value: S,
							onChange: C,
							isDisabled: A.busy || c
						}),
						j && /* @__PURE__ */ (0, $.jsx)(R, {
							label: K("downloadHosts"),
							placeholder: t ? K("unchanged") : void 0,
							value: w,
							onChange: T,
							isDisabled: A.busy || c
						}),
						/* @__PURE__ */ (0, $.jsx)(R, {
							label: K("categories"),
							value: E,
							onChange: D,
							isDisabled: A.busy
						})
					] })
				]
			}),
			j && f && /* @__PURE__ */ (0, $.jsxs)("fieldset", {
				className: "flex min-w-0 flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, $.jsx)("legend", { children: K("rateLimits") }),
					/* @__PURE__ */ (0, $.jsx)("div", {
						className: "inline-grid w-full min-w-0 items-end grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3",
						children: bl.map((e) => /* @__PURE__ */ (0, $.jsxs)("label", {
							className: "flex min-w-0 flex-col gap-1 text-body-2-medium",
							children: [K(e), /* @__PURE__ */ (0, $.jsx)("input", {
								className: "h-9 w-full min-w-0 rounded-lg border border-border-button-default bg-background-primary-default px-3 text-body-regular tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
								type: "number",
								min: 1,
								max: yl[e],
								step: 1,
								value: u[e],
								disabled: A.busy,
								onChange: (t) => d({
									...u,
									[e]: t.target.value
								})
							})]
						}, e))
					}),
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, $.jsx)(N, {
							size: "small",
							variant: "secondary",
							disabled: A.busy,
							onClick: () => {
								ae(void 0), d(xl());
							},
							children: K("resetLimits")
						}), /* @__PURE__ */ (0, $.jsx)("span", {
							className: "text-body-2-regular text-text-secondary wrap-anywhere",
							children: K("rateHelp")
						})]
					})
				]
			}),
			j && !fe && /* @__PURE__ */ (0, $.jsx)("p", {
				role: "alert",
				children: K("rateError")
			}),
			r && ce && /* @__PURE__ */ (0, $.jsxs)("fieldset", {
				className: "flex min-w-0 flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, $.jsx)("legend", { children: K("uses") }),
					/* @__PURE__ */ (0, $.jsx)("div", {
						className: "flex min-w-0 flex-wrap items-center gap-2",
						children: (oe ? ["latest", "auto"] : [
							"search",
							"latest",
							"auto"
						]).map((e) => /* @__PURE__ */ (0, $.jsx)(ot, {
							isDisabled: A.busy,
							isSelected: o.includes(e),
							onChange: (t) => {
								ae(void 0), s(t ? [...o, e] : o.filter((t) => t !== e));
							},
							children: K(e === "auto" ? "authorizeAuto" : e)
						}, e))
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary wrap-anywhere",
						children: K("sitePermissionHelp")
					})
				]
			}),
			ce && /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: K(r ? "hostHelp" : "clientHelp")
			}),
			t && ne !== "keep" && /* @__PURE__ */ (0, $.jsx)("p", { children: K("changedSecret") }),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Mi,
				children: [
					!t && /* @__PURE__ */ (0, $.jsx)(N, {
						size: "small",
						variant: "secondary",
						disabled: A.busy || !pe,
						onClick: () => A.run(async () => ae(await xa("/api/v1/" + e + "/probe", he()))),
						children: K("probe")
					}),
					/* @__PURE__ */ (0, $.jsx)(N, {
						size: "small",
						disabled: A.busy || !pe || !t && !ie?.ok,
						onClick: () => A.run(async () => {
							let r = t && de && !Object.keys(M).length && !b.trim() && le === t.label && ne === "keep" && E === (t.categories?.join(", ") || "") && o.join() === (t.uses || ["search"]).join(), i = he();
							t ? await wa(e + "/" + br(t.id), r ? {
								limits: "limits" in i ? i.limits : void 0,
								expected_revision: t.revision,
								expected_limits_revision: t.limits_revision ?? 0
							} : i, "PATCH") : await wa(e, he()), n();
						}),
						children: K("save")
					}),
					t && /* @__PURE__ */ (0, $.jsx)(N, {
						size: "small",
						variant: "secondary",
						disabled: A.busy,
						onClick: n,
						children: K("back")
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(wl, { data: ie }),
			/* @__PURE__ */ (0, $.jsx)(on, { error: A.error })
		]
	});
}
function El({ item: e, kind: t }) {
	let [n, r] = (0, Z.useState)(!1), [i, a] = (0, Z.useState)(), o = $i(), s = () => wa(t + "/probe", { [t === "connections" ? "connection_id" : "downloader_id"]: e.id }), c = () => o.run(async () => {
		let n = e.revision;
		if (!e.enabled) {
			let e = await s();
			if (a(e), !e.ok) return;
			n = e.revision;
		}
		await wa(t + "/" + br(e.id), {
			enabled: !e.enabled,
			expected_revision: n
		}, "PATCH");
	}), l = i && (t === "downloaders" || i.revision > e.revision) ? i : e;
	return /* @__PURE__ */ (0, $.jsxs)("article", {
		className: "@container " + ir,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Mi,
				children: [
					/* @__PURE__ */ (0, $.jsx)("h4", {
						className: qr,
						children: e.label
					}),
					/* @__PURE__ */ (0, $.jsx)("span", {
						className: mi,
						children: si(e.kind || e.driver)
					}),
					/* @__PURE__ */ (0, $.jsx)(Vn, {
						tone: e.enabled ? "success" : "neutral",
						children: K(e.enabled ? "enabled" : "disabled")
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Mi,
				children: [
					e.mode && /* @__PURE__ */ (0, $.jsx)(st, {
						color: "blue",
						children: si(e.mode)
					}),
					e.uses?.map((e) => /* @__PURE__ */ (0, $.jsx)(st, {
						color: "neutral",
						children: si(e)
					}, e)),
					/* @__PURE__ */ (0, $.jsx)("span", {
						className: mi,
						children: K(e.secret_present ? "savedSecret" : "noSecret")
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(wl, { data: l }),
			n ? /* @__PURE__ */ (0, $.jsx)(Tl, {
				kind: t,
				saved: e,
				close: () => {
					r(!1), a(void 0);
				}
			}) : /* @__PURE__ */ (0, $.jsxs)("div", {
				className: Mi,
				children: [
					/* @__PURE__ */ (0, $.jsx)(N, {
						size: "small",
						variant: "secondary",
						disabled: o.busy,
						onClick: () => o.run(async () => a(await s())),
						children: K("probe")
					}),
					/* @__PURE__ */ (0, $.jsx)(N, {
						size: "small",
						variant: "secondary",
						disabled: o.busy,
						onClick: () => r(!0),
						children: K("edit")
					}),
					/* @__PURE__ */ (0, $.jsx)(N, {
						size: "small",
						variant: "secondary",
						disabled: o.busy,
						onClick: c,
						children: K(e.enabled ? "disable" : "enable")
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(on, { error: o.error })
		]
	});
}
function Dl({ kind: e }) {
	let t = ha("status", 15e3);
	return t.error ? /* @__PURE__ */ (0, $.jsx)(on, {
		error: t.error,
		retry: t.refetch
	}) : t.data ? t.data.configurable && t.data.writable ? /* @__PURE__ */ (0, $.jsx)(Ol, {
		kind: e,
		status: t.data
	}) : /* @__PURE__ */ (0, $.jsx)("p", {
		className: mi,
		children: K("permission")
	}) : null;
}
function Ol({ kind: e, status: t }) {
	let n = da(e, !0, e === "connections" && 3e4), [r, i] = (0, Z.useState)(0);
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		className: or,
		children: [
			/* @__PURE__ */ (0, $.jsx)(Mt, { children: K(e) }),
			e === "connections" && /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: K("stageHint")
			}),
			/* @__PURE__ */ (0, $.jsx)(on, {
				error: n.error,
				retry: n.refetch
			}),
			n.data?.map((t) => /* @__PURE__ */ (0, $.jsx)(El, {
				item: t,
				kind: e
			}, t.id)),
			/* @__PURE__ */ (0, $.jsx)(Tl, {
				kind: e,
				close: () => i(r + 1)
			}, r),
			e === "downloaders" && /* @__PURE__ */ (0, $.jsx)(gl, { status: t }),
			e === "downloaders" && n.data?.length ? /* @__PURE__ */ (0, $.jsx)(vl, { clients: n.data }) : null
		]
	});
}
function kl() {
	return /* @__PURE__ */ (0, $.jsx)(Dl, { kind: "connections" });
}
function Al() {
	return /* @__PURE__ */ (0, $.jsx)(Dl, { kind: "downloaders" });
}
// src/react/settings/configuration-contents.tsx
function jl({ entries: e }) {
	let t = e.filter((e) => !!e);
	return t.length ? /* @__PURE__ */ (0, $.jsx)(Cn, {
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
function Ml(e, t) {
	let n = e.split(".").map(Number), r = t.split(".").map(Number);
	for (let e = 0; e < 3; e++) if (n[e] !== r[e]) return n[e] > r[e];
	return !0;
}
function Nl(e, t, n) {
	if (typeof e == "string") return e;
	let r = n && e.paired, i = Ml(e.version, t.minimum_version);
	return t.version && !Ml(e.version, t.version) ? i ? "available" : "required" : !i || !e.canPair && !r ? "unsupported" : r ? "enabled" : e.paired ? "disabled" : "unpaired";
}
function Pl({ enabled: e, release: t, probe: n, connect: r, connecting: i, disabled: a, recheck: o }) {
	let { frame: s, attempt: c, status: l } = n, { checked: u } = Oa(), d = (0, Z.useRef)(0), f = typeof l == "object", p = Nl(l, t, e), m = p === "unsupported" && !t.version ? "installedNoPairing" : p, h = p === "enabled", g = p === "required", _ = p === "available", v = l === "checking" ? "progress" : l === "missing" ? "neutral" : g || _ || !h ? "warning" : "success", y = J(l === "checking" ? "settings:userscriptStatus.checking" : l === "missing" ? "settings:mediaLibraries.dependencyMissing" : g ? "settings:userscriptStatus.updateRequired" : _ ? "settings:userscriptStatus.updateAvailable" : p === "unsupported" ? "settings:userscriptStatus.noPairing" : h ? "settings:userscriptStatus.connected" : "settings:userscriptStatus.unpaired");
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
		className: sr({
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
				}), /* @__PURE__ */ (0, $.jsx)(Da, {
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
				}), /* @__PURE__ */ (0, $.jsx)(Vn, {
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
					l === "missing" || g || _ ? /* @__PURE__ */ (0, $.jsx)(Je, {
						"data-button-link": "",
						href: t.install_url,
						target: "_blank",
						rel: "noopener noreferrer",
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": `userscript.${l === "missing" ? "install" : "update"}.action`,
							children: J(l === "missing" ? "settings:userscriptStatus.install" : "settings:userscriptStatus.update")
						})
					}) : null,
					p === "unpaired" || p === "disabled" ? /* @__PURE__ */ (0, $.jsx)(N, {
						type: "button",
						disabled: a,
						onClick: r,
						...W(i),
						children: J("settings:browserAdd.connect")
					}) : null,
					h && f && l.canPair ? /* @__PURE__ */ (0, $.jsx)(N, {
						type: "button",
						variant: "secondary",
						disabled: a,
						onClick: r,
						...W(i),
						children: J("settings:browserAdd.reconnect")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(N, {
						variant: "secondary",
						type: "button",
						disabled: i,
						...W(l === "checking"),
						onClick: o,
						children: J("settings:userscriptStatus.checkAgain")
					}),
					l === "missing" ? /* @__PURE__ */ (0, $.jsx)(Ot, {
						href: "https://www.tampermonkey.net/faq.php#Q209",
						children: J("settings:userscriptStatus.permissionGuide")
					}) : null
				]
			})
		]
	})] });
}
// src/react/settings/userscript-probe.ts
function Fl() {
	let e = (0, Z.useRef)(null), [t, n] = (0, Z.useState)(0), [r, i] = (0, Z.useState)("checking");
	return (0, Z.useEffect)(() => {
		let t = Ci(), n = !1, r = e.current, a, o = () => {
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
var Il = "/api/configuration/jav-browser";
function Ll({ receipt: e, refreshKey: t, active: n }) {
	let r = X({
		queryKey: ["jav-browser-settings", t],
		queryFn: ({ signal: e }) => tr(Il, e),
		enabled: n,
		refetchOnMount: "always",
		refetchOnWindowFocus: "always"
	});
	return r.error && !r.data ? /* @__PURE__ */ (0, $.jsx)(un, {
		titleKey: "settings:browserAdd.loadFailed",
		query: r
	}) : r.isFetching && !r.data ? /* @__PURE__ */ (0, $.jsx)(Sn, {
		label: J("settings:browserAdd.loading"),
		html: ri
	}) : r.data ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [r.error ? /* @__PURE__ */ (0, $.jsx)(un, {
		titleKey: "settings:browserAdd.loadFailed",
		query: r
	}) : null, /* @__PURE__ */ (0, $.jsx)(Rl, {
		initial: r.data,
		receipt: e,
		active: n
	})] }) : null;
}
function Rl({ initial: e, receipt: t, active: n }) {
	let [r, i] = (0, Z.useState)(e), a = Y(), o = Fl(), s = X({
		queryKey: ["jav-browser-public-release"],
		queryFn: ({ signal: e }) => tr(Il + "/release", e),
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
	let l = r.providers.filter((e) => ei(e.key) && e.configured && e.target), u = l.length > 0, d = Nl(o.status, c, r.enabled);
	(0, Z.useEffect)(() => {
		d !== "checking" && Ti("javBrowser", {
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
			let t = "peach.userscript.browser", n = localStorage.getItem(t) || Ci().replaceAll("-", "");
			localStorage.setItem(t, n);
			let { token: r } = await U(Il, {
				action: "pair",
				browser: n
			}, "POST", e), i = Ci();
			return await o.exchange("pair", i, r, e), await U(Il, {
				action: "confirm",
				browser: n,
				token: r
			}, "POST", e), await o.exchange("save", i, r, e), U(Il, {
				action: "activate",
				browser: n,
				token: r
			}, "POST", e);
		}, (e) => {
			i(e), o.retry(), t(J("settings:browserAdd.connected"));
		});
	}, p = (e, n = "") => {
		a.run(e, (t) => U(Il, {
			action: e,
			provider: n
		}, "POST", t), (n) => {
			i(n), t(J(e === "disable" ? "settings:browserAdd.turnedOff" : "settings:shared.settingsSaved"));
		});
	}, m = (e) => {
		a.busy || (i((t) => ({
			...t,
			want_on_no_match: e
		})), a.run("want", (t) => U("/api/settings", { javBrowserWantOnNoMatch: e }, "POST", t), () => t(J("settings:shared.settingsSaved")), (t) => {
			i((t) => ({
				...t,
				want_on_no_match: !e
			})), a.setError(G(t));
		}));
	}, h = l.find((e) => e.key === r.active_provider);
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "browser",
		title: J("settings:javBrowser.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-4",
			children: [
				/* @__PURE__ */ (0, $.jsx)(Pl, {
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
				r.available ? null : /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:browserAdd.readOnly") }),
				/* @__PURE__ */ (0, $.jsx)(L, { children: /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "settings.browserAdd.lookupHelp",
					children: J("settings:browserAdd.lookupHelp")
				}) }),
				u ? /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col gap-1",
					children: [
						/* @__PURE__ */ (0, $.jsx)(jt, { children: J("settings:browserAdd.channel") }),
						/* @__PURE__ */ (0, $.jsx)(kn, {
							"aria-label": J("settings:browserAdd.channel"),
							selectedKey: h?.key ?? null,
							placeholder: J("settings:browserAdd.chooseChannel"),
							onSelectionChange: (e) => {
								e !== null && p("destination", String(e));
							},
							isDisabled: !r.available || !!a.busy,
							children: l.map((e) => {
								let t = J("settings:browserAdd.localDestination", { name: e.label });
								return /* @__PURE__ */ (0, $.jsx)(jn, {
									id: e.key,
									textValue: t,
									children: /* @__PURE__ */ (0, $.jsx)(zn, {
										source: e.key,
										label: t
									})
								}, e.key);
							})
						}),
						h ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:browserAdd.target", { path: h.target }) }) : null,
						r.active_provider && /* @__PURE__ */ (0, $.jsx)("div", { children: /* @__PURE__ */ (0, $.jsx)(N, {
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
					children: [/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:browserAdd.needsLocalClient") }), /* @__PURE__ */ (0, $.jsx)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: /* @__PURE__ */ (0, $.jsx)(Je, {
							href: "#downloads-local",
							variant: "secondary",
							size: "small",
							children: J("settings:localDownload.title")
						})
					})]
				}),
				r.problems?.map((e) => /* @__PURE__ */ (0, $.jsx)(L, { children: e }, e)),
				r.active_provider && !h ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:browserAdd.channelUnavailable") }) : null,
				/* @__PURE__ */ (0, $.jsx)("div", { children: /* @__PURE__ */ (0, $.jsx)(V, {
					label: J("settings:browserAdd.wantOnNoMatch"),
					description: J("settings:browserAdd.wantOnNoMatchHelp"),
					children: /* @__PURE__ */ (0, $.jsx)(Hn, {
						"aria-label": J("settings:browserAdd.wantOnNoMatch"),
						isSelected: r.want_on_no_match,
						isDisabled: !!a.busy || !r.enabled,
						onChange: m
					})
				}) })
			]
		}), a.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: a.error }) : null] }), r.enabled ? /* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
			variant: "secondary",
			type: "button",
			disabled: !r.available || !!a.busy,
			onClick: () => p("disable"),
			children: J("settings:javBrowser.disable")
		}) }) : null]
	});
}
// src/react/settings/download-profile.ts
function zl(e) {
	let t = al(e);
	return !t || ol(t) ? "" : new URL(t.includes("://") ? t : `http://${t}`).origin;
}
function Bl(e, t, n, r) {
	let i = zl(t), [a, o] = (0, Z.useState)("");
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
		queryFn: ({ signal: t }) => U(`/api/configuration/downloads/local/${e}/profile`, {
			address: i,
			username: n
		}, "POST", t),
		enabled: r && !!i && i === a,
		gcTime: 0,
		retry: !1
	}, Si);
}
// src/react/settings/local-download-settings.tsx
function Vl(e) {
	return /^[a-z]:[\\/]|^\\\\/i.test(e) ? e.replaceAll("/", "\\").replace(/\\+$/, "").toLowerCase() : e.replace(/\/+$/, "") || e;
}
var Hl = "/api/configuration/downloads", Ul = (e, t) => {
	let n = ol(e);
	return n ? q(n, "", { label: t }) : "";
}, Wl = (e) => ll(e) ? q("errors.downloads.localTargetInvalid", "") : "", Gl = (e, t) => (e.problems ?? []).map((t, n) => {
	let r = e.problem_codes?.[n];
	return r?.code ? q(r.code, t, r.params) : t;
}).filter((e) => e.includes(t)), Kl = (e) => e.problems.map((t, n) => {
	let r = e.problem_codes?.[n];
	return r?.code ? q(r.code, t, r.params) : t;
});
function ql(e) {
	let [t, n] = (0, Z.useState)("qbittorrent");
	return /* @__PURE__ */ (0, $.jsx)(Jl, {
		...e,
		client: t,
		select: n
	}, t);
}
function Jl({ active: e, state: t, settle: n, receipt: r, client: i, select: a }) {
	let o = Rt[i], s = i === "qbittorrent", c = s ? Hl + "/qbittorrent/check" : Hl + "/local/" + i + "/check", l = Hl + "/local/" + i + "/save", { checked: u, checkFailed: d } = Oa(), f = J("settings:connectionCheck.action", { service: o }), p = (i === "qbittorrent" ? t.qbittorrent : t.local_clients?.[i]) ?? {
		address: "",
		save_path: "",
		media_root: "",
		username: "",
		password_set: !1
	}, m = t.local_roots ?? [], [h, g] = (0, Z.useState)(), [_, v] = (0, Z.useState)(), [y, b] = (0, Z.useState)(), [x, S] = (0, Z.useState)(), C = (0, Z.useRef)(0), w = h ?? p.address, T = !(!e || !t.local_client_detection || w && !sl(w)), E = X({
		queryKey: ["bt-local-configuration", i],
		queryFn: ({ signal: e }) => U(Hl + "/local/" + i + "/detect", {}, "POST", e),
		enabled: T,
		refetchOnMount: "always",
		refetchOnWindowFocus: !0,
		refetchInterval: T ? 3e4 : !1,
		gcTime: 0,
		retry: !1
	}, Si), D = T && E.data?.found ? E.data : null, O = h ?? (D?.address || p.address), k = !!(D && zl(O) === zl(D.address)), ee = zl(O) === zl(p.address) && (_ === void 0 || _.trim() === p.username), te = Bl(i, O, _?.trim(), e && !ee && !!t.local_client_detection), ne = ee ? p : te.data?.found ? te.data : null, re = _ ?? (ne?.username || (k ? D?.username : "") || ""), ie = y ?? (ne?.save_path || (k ? D?.save_path : "") || ""), ae = (k || sl(O)) && ie ? m.filter((e) => Vl(e.root) === Vl(ie)) : [], A = x ?? (ne?.media_root || (ae.length === 1 ? ae[0].root : "")), oe = JSON.stringify([zl(O), re.trim()]), [j, se] = (0, Z.useState)({
		identity: "",
		value: ""
	}), ce = j.identity === oe ? j.value : "", le = (e) => se({
		identity: oe,
		value: e
	}), [ue, de] = (0, Z.useState)(null), [fe, pe] = (0, Z.useState)(""), M = Y(), me = il(), { errors: he } = me, ge = (0, Z.useId)();
	(0, Z.useEffect)(() => {
		g(void 0), C.current++, b(void 0), S(void 0), v(void 0);
	}, [
		p.address,
		p.save_path,
		p.media_root,
		p.username
	]);
	let _e = s ? {
		qbittorrent_address: O,
		qbittorrent_save_path: ie,
		qbittorrent_media_root: A,
		qbittorrent_username: re,
		qbittorrent_password: ce
	} : {
		address: O,
		username: re,
		password: ce,
		save_path: ie,
		media_root: A
	}, ve = (e, t) => {
		let n = !!al(O), r = {
			address: (t || n || !p.address) && !n ? q("errors.downloadRpc.address", "", { client: o }) : Ul(O, o),
			savePath: t || !n ? "" : ie.trim() ? Wl(ie) : q("errors.downloadRpc.directory", ""),
			mediaRoot: t || !n ? "" : A ? A && !m.some((e) => e.root.toLowerCase() === A.toLowerCase()) ? q("errors.downloads.notLocalRoot", "", {
				root: A,
				known: m.map((e) => e.root)
			}) : "" : q("labels.downloadsQbittorrent.mediaRootMissing", "")
		};
		return pe(""), me.check(e, r) ? !0 : (de(null), !1);
	}, ye = (e, t = !1) => {
		let n = e.currentTarget.form;
		if (!ve(n, !0)) return;
		let r = C.current;
		M.run("check", (e) => U(c, {
			..._e,
			...t ? {
				save_path: "",
				qbittorrent_save_path: ""
			} : {}
		}, "POST", e), (e) => {
			de(e), r === C.current && (t || !ie.trim()) && e.save_path && b(e.save_path), pe(""), e.ok ? u(J("settings:connectionCheck.passed", { service: o })) : d(f, Kl(e)[0] || J("settings:connectionCheck.details"));
		}, (e) => {
			let t = G(e);
			pe(t), d(f, t);
		});
	}, be = (e) => {
		if (!T) {
			ye(e, !0);
			return;
		}
		let t = C.current;
		M.run("read", () => E.refetch({ throwOnError: !0 }), (e) => {
			if (t !== C.current) return;
			if (!e.data?.found) {
				pe(J("settings:localDownload.notFound", { name: o }));
				return;
			}
			let n = e.data;
			g(n.address), v(n.username), b(n.save_path), S(void 0), de(null);
		}, (e) => pe(G(e)));
	}, xe = () => void M.run("forget", (e) => U(Hl + "/local/" + i + "/forget", {
		address: O,
		username: re
	}, "POST", e), (e) => {
		n(e), le(""), Si.invalidateQueries({ queryKey: ["download-profile", i] }), r(J("settings:localDownload.credentialRemoved"));
	}, (e) => pe(G(e))), Se = (e) => {
		e.preventDefault(), ve(e.currentTarget, !1) && M.run("save", (e) => U(l, _e, "POST", e), (e) => {
			let { qbittorrent_report: t, ...i } = e;
			n(i), le(""), de(t || null), pe(""), r(J("settings:localDownload.saved"));
		}, (e) => pe(G(e)));
	}, Ce = Gl(t, o);
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "download",
		title: J("settings:localDownload.title"),
		onSubmit: Se,
		children: [
			Ce.length ? /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(z, {
				tone: "error",
				title: J("settings:localDownload.needsAttention"),
				children: Ce.join("\n")
			}) }) : null,
			/* @__PURE__ */ (0, $.jsxs)(H, { children: [
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col gap-1",
					children: [/* @__PURE__ */ (0, $.jsx)(jt, { children: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": "settings.localDownload.client",
						children: J("settings:localDownload.client")
					}) }), /* @__PURE__ */ (0, $.jsx)(On, {
						"aria-label": J("settings:localDownload.client"),
						selectedKey: i,
						isDisabled: !!M.busy,
						onSelectionChange: (e) => {
							typeof e == "string" && ei(e) && a(e);
						},
						children: Object.entries(Rt).map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(An, {
							id: e,
							textValue: t,
							children: /* @__PURE__ */ (0, $.jsx)(zn, {
								source: e,
								label: t
							})
						}, e))
					})]
				}),
				/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:localDownload.help") }),
				k && D && /* @__PURE__ */ (0, $.jsx)(L, { children: J(D.rpc_enabled === !1 ? "settings:localDownload.detectedDisabled" : "settings:localDownload.detected", { name: o }) }),
				T && E.error && /* @__PURE__ */ (0, $.jsx)(P, { children: G(E.error) }),
				te.error && /* @__PURE__ */ (0, $.jsx)(P, { children: G(te.error) }),
				/* @__PURE__ */ (0, $.jsx)(R, {
					label: J("settings:localDownload.address", { name: o }),
					placeholder: i === "aria2" ? "http://127.0.0.1:6800" : s ? J("settings:localDownload.addressPlaceholder") : "http://127.0.0.1:9091",
					autoComplete: "off",
					maxLength: 200,
					value: O,
					isDisabled: !t.available,
					"data-settings-field": "address",
					validationBehavior: "aria",
					isInvalid: !!he.address,
					hint: he.address,
					onBlur: () => {
						O.trim() && me.update("address", Ul(O, o));
					},
					onChange: (e) => {
						M.cancel(), g(e), C.current++, b(void 0), S(void 0), v(void 0), le(""), de(null), me.update("address");
					}
				}),
				i !== "aria2" && /* @__PURE__ */ (0, $.jsx)(R, {
					label: J("settings:localDownload.username", { name: o }),
					autoComplete: "username",
					maxLength: 200,
					value: re,
					isDisabled: !t.available,
					onChange: (e) => {
						M.cancel(), v(e), le(""), b(void 0), S(void 0), de(null);
					}
				}),
				/* @__PURE__ */ (0, $.jsx)(R, {
					label: i === "aria2" ? J("settings:localDownload.rpcSecret") : J("settings:localDownload.password", { name: o }),
					type: "password",
					autoComplete: "current-password",
					maxLength: 400,
					placeholder: ne?.password_set ? J("settings:shared.savedLeaveBlank") : i === "aria2" ? "rpc-secret" : J("settings:localDownload.passwordPlaceholder", { name: o }),
					value: ce,
					isDisabled: !t.available,
					onChange: le
				}),
				ne?.password_set && /* @__PURE__ */ (0, $.jsx)("div", { children: /* @__PURE__ */ (0, $.jsx)(N, {
					type: "button",
					variant: "secondary",
					disabled: !t.available || !!M.busy,
					onClick: xe,
					children: J(i === "aria2" ? "settings:localDownload.clearSecret" : "settings:localDownload.clearPassword")
				}) }),
				/* @__PURE__ */ (0, $.jsx)(Aa, {
					canBrowse: sl(O),
					label: J("settings:localDownload.savePath"),
					placeholder: J("settings:localDownload.savePathPlaceholder"),
					autoComplete: "off",
					maxLength: 500,
					value: ie,
					isDisabled: !t.available,
					"data-settings-field": "savePath",
					validationBehavior: "aria",
					isInvalid: !!he.savePath,
					hint: he.savePath || J("settings:localDownload.savePathHint", { name: o }),
					onBlur: () => me.update("savePath", Wl(ie)),
					onChange: (e) => {
						C.current++, b(e), me.update("savePath");
					}
				}, O),
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col gap-1",
					children: [
						/* @__PURE__ */ (0, $.jsx)(jt, { children: J("settings:localDownload.mediaRoot") }),
						m.length ? /* @__PURE__ */ (0, $.jsx)(On, {
							"aria-label": J("settings:localDownload.mediaRoot"),
							selectedKey: A || null,
							"aria-describedby": he.mediaRoot ? ge : void 0,
							"data-settings-field": "mediaRoot",
							validationBehavior: "aria",
							isInvalid: !!he.mediaRoot,
							isDisabled: !t.available,
							placeholder: J("settings:localDownload.mediaRootPlaceholder"),
							onSelectionChange: (e) => {
								S(e === null ? "" : String(e)), me.update("mediaRoot");
							},
							children: m.map((e) => /* @__PURE__ */ (0, $.jsxs)(An, {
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
						}) : he.mediaRoot ? /* @__PURE__ */ (0, $.jsx)(P, { children: J("settings:localDownload.noLocalRoots", { section: J("navigation:configurationSections.library") }) }) : /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:localDownload.noLocalRoots", { section: J("navigation:configurationSections.library") }) }),
						he.mediaRoot && m.length ? /* @__PURE__ */ (0, $.jsx)(At, {
							id: ge,
							role: "alert",
							children: he.mediaRoot
						}) : null,
						/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:localDownload.mediaRootHelp") })
					]
				}),
				fe ? /* @__PURE__ */ (0, $.jsx)(P, { children: fe }) : null
			] }),
			ue ? /* @__PURE__ */ (0, $.jsxs)(H, {
				divided: !0,
				children: [
					/* @__PURE__ */ (0, $.jsx)("h4", {
						className: "text-body-medium text-text-primary",
						"data-copy-key": "settings.connectionCheck.results",
						children: J("settings:connectionCheck.results")
					}),
					/* @__PURE__ */ (0, $.jsxs)(kt, { children: [
						/* @__PURE__ */ (0, $.jsx)(F, {
							term: J("settings:localDownload.version"),
							children: ue.version || J("settings:shared.notFound")
						}),
						s && /* @__PURE__ */ (0, $.jsx)(F, {
							term: "WebAPI",
							children: ue.webapi_version || J("settings:shared.notFound")
						}),
						/* @__PURE__ */ (0, $.jsx)(F, {
							term: J("settings:localDownload.savePath"),
							children: ue.save_path || J("settings:shared.notSet")
						}),
						/* @__PURE__ */ (0, $.jsx)(F, {
							term: J("settings:localDownload.mediaRoot"),
							children: ue.media_root || J("settings:localDownload.mappingPending")
						})
					] }),
					ue.problems.length ? /* @__PURE__ */ (0, $.jsx)(z, {
						tone: "error",
						title: J("settings:localDownload.checkFailed"),
						children: Kl(ue).join("\n")
					}) : null
				]
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(I, {
				status: t.available ? void 0 : J("settings:localDownload.primaryOnly"),
				children: [
					/* @__PURE__ */ (0, $.jsx)(N, {
						type: "button",
						variant: "secondary",
						disabled: !t.available || !!M.busy,
						onClick: be,
						children: J("settings:localDownload.reread")
					}),
					/* @__PURE__ */ (0, $.jsx)(N, {
						type: "button",
						variant: "secondary",
						disabled: !t.available || M.busy === "save",
						...W(M.busy === "check"),
						leadingIcon: M.busy === "check" ? Ue : void 0,
						onClick: ye,
						children: J("settings:localDownload.testConnection")
					}),
					/* @__PURE__ */ (0, $.jsx)(N, {
						type: "submit",
						disabled: !t.available || M.busy === "check",
						...W(M.busy === "save"),
						leadingIcon: M.busy === "save" ? Ue : void 0,
						children: J("settings:shared.saveSettings")
					})
				]
			})
		]
	});
}
// src/react/settings/download-settings.tsx
function Yl({ initial: e, receipt: t, active: n, issues: r }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		r,
		n && /* @__PURE__ */ (0, $.jsx)(Al, {}),
		e ? /* @__PURE__ */ (0, $.jsx)(Xl, {
			initial: e,
			receipt: t,
			active: n
		}) : null
	] });
}
function Xl({ initial: e, receipt: t, active: n = !0 }) {
	let [r, i] = (0, Z.useState)(e);
	return (0, Z.useEffect)(() => {
		i((t) => ({
			...t,
			local_roots: e.local_roots
		}));
	}, [e.local_roots]), /* @__PURE__ */ (0, $.jsx)(jl, { entries: [
		{
			id: "downloads-local",
			label: J("settings:localDownload.title"),
			content: /* @__PURE__ */ (0, $.jsx)(ql, {
				active: n,
				state: r,
				settle: i,
				receipt: t
			})
		},
		{
			id: "downloads-preferences",
			label: J("settings:localDownload.preferencesTitle"),
			content: /* @__PURE__ */ (0, $.jsx)(Zl, {
				state: r,
				receipt: t
			})
		},
		{
			id: "downloads-browser",
			label: J("settings:javBrowser.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Ll, {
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
function Zl({ state: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(String(e.config.wait_hours)), [i, a] = (0, Z.useState)(e.config.edition_preferences ?? []), o = il(), s = Y(), c = !e.available || !!s.busy, l = () => /^\d+$/.test(n.trim()) ? Number(n) < 1 || Number(n) > e.max_wait_hours ? q("errors.downloads.waitHoursOutOfRange", "", { max: e.max_wait_hours }) : "" : q("errors.downloads.waitHoursNotNumber", "");
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:localDownload.preferencesTitle"),
		onSubmit: (e) => {
			if (e.preventDefault(), c || !o.check(e.currentTarget, { hours: l() })) return;
			let u = {
				wait_hours: Number(n),
				edition_preferences: i
			};
			s.run("save", (e) => U("/api/configuration/downloads", u, "POST", e), (e) => {
				r(String(e.config.wait_hours)), a(e.config.edition_preferences ?? []), t(J("settings:shared.settingsSaved"));
			});
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [
			/* @__PURE__ */ (0, $.jsx)(mt, {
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
			/* @__PURE__ */ (0, $.jsx)($l, {
				values: i,
				disabled: c,
				onChange: a
			}),
			s.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: s.error }) : null
		] }), /* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
			type: "submit",
			disabled: c,
			...W(!!s.busy),
			children: J("settings:shared.saveSettings")
		}) })]
	});
}
var Ql = Object.keys(Ct);
function $l({ values: e, disabled: t, onChange: n }) {
	let r = J("settings:localDownload.editionPreferences"), i = [...e, ...Ql.filter((t) => !e.includes(t))], a = Object.fromEntries(Ql.map((e) => [e, yr(e)])), o = {
		label: r,
		keys: i,
		defaults: Ql,
		commit: n
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-2",
		role: "group",
		"aria-label": r,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, $.jsx)(jt, { children: r }), /* @__PURE__ */ (0, $.jsx)(L, { children: J(e.length ? "settings:localDownload.editionPreferencesHelp" : "settings:localDownload.editionPreferencesDefault") })]
			}),
			/* @__PURE__ */ (0, $.jsx)(Yt, {
				order: o,
				labels: a,
				fixed: t ? i : [],
				reset: !1,
				render: (e) => /* @__PURE__ */ (0, $.jsx)("small", {
					className: hr("javedition", Ct[e]),
					children: a[e]
				})
			}),
			e.length ? /* @__PURE__ */ (0, $.jsx)(N, {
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
var eu = "/api/configuration/startup";
function tu({ active: e, initial: t, receipt: n }) {
	let r = X({
		queryKey: ["configuration", "startup"],
		queryFn: ({ signal: e }) => tr(eu, e),
		enabled: e,
		initialData: t
	});
	return r.data ? /* @__PURE__ */ (0, $.jsx)(nu, {
		startup: r.data,
		receipt: n
	}) : e ? /* @__PURE__ */ (0, $.jsx)(B, {
		guide: "startup",
		title: J("settings:startup.title"),
		children: r.isError ? /* @__PURE__ */ (0, $.jsx)(z, {
			tone: "error",
			action: /* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				size: "small",
				...W(r.isFetching),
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
function nu({ startup: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e.enabled), [i, a] = (0, Z.useState)(e.silent), [o, s] = (0, Z.useState)(e.desktop), c = Y(), l = e.available && !e.desktop_message, u = dr(e, "desktop_message"), d = dr(e, "message");
	return e.available ? /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "startup",
		title: J("settings:startup.title"),
		onSubmit: (r) => {
			r.preventDefault(), e.available && c.run("save", (e) => U(eu, {
				enabled: n,
				silent: i,
				desktop: o
			}, "POST", e), () => t(J("settings:shared.settingsSaved")));
		},
		children: [
			/* @__PURE__ */ (0, $.jsxs)(mn, { children: [
				/* @__PURE__ */ (0, $.jsx)(V, {
					label: J("settings:startup.launchAtStartup"),
					description: J("settings:startup.launchAtStartupHelp"),
					children: /* @__PURE__ */ (0, $.jsx)(Hn, {
						"aria-label": J("settings:startup.launchAtStartup"),
						isSelected: n,
						isDisabled: !e.available,
						onChange: r
					})
				}),
				/* @__PURE__ */ (0, $.jsx)(V, {
					label: J("settings:startup.trayOnly"),
					description: J("settings:startup.trayOnlyHelp"),
					children: /* @__PURE__ */ (0, $.jsx)(Hn, {
						"aria-label": J("settings:startup.trayOnly"),
						isSelected: i,
						isDisabled: !e.available || !n,
						onChange: a
					})
				}),
				e.desktop_message_code === "labels.desktopStartup.noDesktop" ? null : /* @__PURE__ */ (0, $.jsx)(V, {
					label: J("settings:startup.desktopShortcut"),
					description: u || void 0,
					children: /* @__PURE__ */ (0, $.jsx)(Hn, {
						"aria-label": J("settings:startup.desktopShortcut"),
						isSelected: o,
						isDisabled: !l,
						onChange: s
					})
				})
			] }),
			d || c.error ? /* @__PURE__ */ (0, $.jsxs)(H, {
				divided: !0,
				children: [d ? /* @__PURE__ */ (0, $.jsx)(L, { children: d }) : null, c.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: c.error }) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
				type: "submit",
				disabled: !e.available,
				...W(c.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	}) : /* @__PURE__ */ (0, $.jsx)(B, {
		guide: "startup",
		title: J("settings:startup.title"),
		children: /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(L, { children: d }) })
	});
}
// src/react/settings/ledger-backup-settings.tsx
var ru = "/api/configuration/ledger-backups", iu = 1500, au = 36e5, ou = (e) => (/* @__PURE__ */ new Date(e.modified_at * 1e3)).toLocaleString(Zr);
function su(e) {
	return [e.source === "manual" ? J("settings:databaseBackups.manual") : J("settings:databaseBackups.automatic", { purpose: q(`ledgerBackup.purpose.${e.purpose_code}`, e.purpose) }), Ar(e.bytes)].join(" · ");
}
function cu({ job: e, task: t, label: n }) {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"aria-live": "polite",
		className: "flex flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsx)(Kn, {
			embedded: !0,
			kind: $n(t, e.stage_code),
			label: [n, Ki(e)].filter(Boolean).join(" · "),
			value: e.done || 0,
			total: e.total
		}), /* @__PURE__ */ (0, $.jsx)(Gn, {})]
	});
}
function lu({ receipt: e }) {
	let [t, n] = (0, Z.useState)(null), [r, i] = (0, Z.useState)(""), a = Y(), o = t?.backup.status === "running", s = t?.restore.status === "running", c = o || s, l = (0, Z.useRef)({
		backup: !1,
		restore: !1
	});
	if ((0, Z.useEffect)(() => {
		let e = new AbortController();
		return tr(ru, e.signal).then(n, (t) => {
			e.signal.aborted || i(String(t?.message || t));
		}), () => e.abort();
	}, []), (0, Z.useEffect)(() => {
		if (!c) return;
		let e = new AbortController();
		return yi({
			signal: e.signal,
			everyMs: iu,
			limitMs: au,
			read: (e) => tr(ru, e),
			apply: n,
			done: (e) => e.backup.status !== "running" && e.restore.status !== "running"
		}), () => e.abort();
	}, [c]), (0, Z.useEffect)(() => {
		if (t) for (let n of ["backup", "restore"]) {
			let r = t[n];
			r.status === "running" ? l.current[n] = !0 : l.current[n] && (l.current[n] = !1, r.status === "complete" && e(n === "backup" ? J("settings:databaseBackups.backedUp", { name: r.name }) : J("settings:databaseBackups.restored", { name: r.saved })));
		}
	}, [t]), !t && !r) return /* @__PURE__ */ (0, $.jsx)(Sn, {
		label: J("settings:databaseBackups.loading"),
		html: ci
	});
	if (!t) return /* @__PURE__ */ (0, $.jsx)(B, {
		id: "ledgerBackups",
		guide: "ledger-backups",
		title: J("settings:databaseBackups.title"),
		children: /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(P, { children: r }) })
	});
	let u = () => void a.run("backup", (e) => U(`${ru}/backup`, {}, "POST", e), n), d = (e) => void pr({
		title: J("settings:databaseBackups.restoreTitle"),
		danger: !0,
		body: J("settings:databaseBackups.restoreBody", {
			time: ou(e),
			details: su(e)
		}),
		confirmLabel: J("settings:databaseBackups.replaceCurrent"),
		onConfirm: async () => {
			l.current.restore = !0, n(await U(`${ru}/restore`, {
				id: e.id,
				confirm: !0
			}));
		}
	}), f = [t.backup, t.restore].find((e) => e.status === "failed"), p = t.last_restore, m = o ? J("settings:databaseBackups.backingUp") : s ? J("settings:databaseBackups.restoring") : t.backups.length ? J("settings:databaseBackups.count", { count: t.backups.length }) : J("settings:databaseBackups.empty");
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "ledgerBackups",
		guide: "ledger-backups",
		title: J("settings:databaseBackups.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(H, { children: [
				/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:databaseBackups.help") }),
				t.writer ? null : /* @__PURE__ */ (0, $.jsxs)(L, { children: [J("settings:databaseBackups.notPrimary"), dr(t, "writer_reason")] }),
				o ? /* @__PURE__ */ (0, $.jsx)(cu, {
					job: t.backup,
					task: "ledger-backup",
					label: J("settings:databaseBackups.backupProgress")
				}) : null,
				s ? /* @__PURE__ */ (0, $.jsx)(cu, {
					job: t.restore,
					task: "ledger-restore",
					label: J("settings:databaseBackups.restoreProgress")
				}) : null,
				f ? /* @__PURE__ */ (0, $.jsx)(P, { children: ii(f, "error") || J("settings:databaseBackups.jobIncomplete") }) : null,
				p ? p.outcome === "kept" || p.outcome === "completed" ? /* @__PURE__ */ (0, $.jsx)(L, { children: dr(p, "message") }) : /* @__PURE__ */ (0, $.jsx)(P, { children: dr(p, "message") }) : null,
				a.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: a.error }) : null
			] }),
			t.backups.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				"data-ledger-backups": "",
				children: /* @__PURE__ */ (0, $.jsx)(mn, { children: t.backups.map((e) => /* @__PURE__ */ (0, $.jsx)(V, {
					label: ou(e),
					description: su(e),
					children: /* @__PURE__ */ (0, $.jsx)(N, {
						variant: "secondary",
						disabled: !t.writer || c,
						onClick: () => d(e),
						children: J("settings:databaseBackups.restore")
					})
				}, e.id)) })
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(I, {
				status: /* @__PURE__ */ (0, $.jsx)("p", { children: m }),
				children: /* @__PURE__ */ (0, $.jsx)(N, {
					disabled: c,
					onClick: u,
					...W(a.busy === "backup" || o),
					children: J("settings:databaseBackups.backUpNow")
				})
			})
		]
	});
}
// src/react/boardui/components/base/time-field/time-field.tsx
var uu = "rounded-md px-0.5 text-body-regular text-text-primary tabular-nums caret-transparent outline-none transition-colors duration-100 ease-out data-[placeholder]:text-text-tertiary data-[type=literal]:px-0 data-[type=literal]:text-text-tertiary data-[focused]:bg-accent-500 data-[focused]:text-white data-[disabled]:text-input-disabled-text";
function du({ label: e, hint: t, tooltip: n, size: r = "medium", icon: i = jr, className: a, fieldClassName: o, ...s }) {
	return /* @__PURE__ */ (0, $.jsx)(Js, {
		...s,
		className: hr("group flex w-full flex-col items-start gap-1", a),
		children: ({ isInvalid: a }) => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
			e ? /* @__PURE__ */ (0, $.jsx)(zt, {
				isRequired: s.isRequired,
				isInvalid: a,
				tooltip: n,
				children: e
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "relative w-full",
				children: [/* @__PURE__ */ (0, $.jsx)(Ys, {
					className: (e) => hr(Xr(e, r), "peer block cursor-text whitespace-nowrap text-body-regular", i ? "ps-[34px]" : "ps-3", o),
					children: (e) => /* @__PURE__ */ (0, $.jsx)(Qs, {
						segment: e,
						className: uu
					})
				}), i ? /* @__PURE__ */ (0, $.jsx)(i, {
					"aria-hidden": !0,
					className: hr("pointer-events-none absolute start-2 top-1/2 size-5 -translate-y-1/2 text-foreground-icon-tertiary", "peer-data-[invalid]:text-foreground-icon-error peer-data-[disabled]:text-input-disabled-foreground")
				}) : null]
			}),
			t ? /* @__PURE__ */ (0, $.jsx)(Pt, {
				isInvalid: a,
				children: t
			}) : null
		] })
	});
}
// src/react/components/settings-row.tsx
var fu = "flex min-h-13 w-full items-center justify-between gap-4 border-b border-separator-border py-2.5 pr-2.5 last:border-b-0";
function pu({ label: e, description: t, icon: n, children: r, className: i, ...a }) {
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
		className: hr(fu, i),
		children: [n ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 items-center gap-3",
			children: [n, o]
		}) : o, r]
	});
}
// src/react/settings/background-work-settings.tsx
var mu = "/api/configuration/background-work", hu = ["background-work-settings"], gu = {
	loudness_idle: "loudness",
	playback_cache_idle: "playbackCache",
	previews_idle: "previews",
	timeline_idle: "timeline",
	images_idle: "images",
	precompute_idle: "idlePages",
	precompute: "precompute"
}, _u = (e) => J("settings:backgroundWork." + e);
function vu({ name: e, control: t = !1 }) {
	return /* @__PURE__ */ (0, $.jsx)("span", {
		"data-copy-key": "settings.backgroundWork." + e,
		"data-copy-interact": t ? "" : void 0,
		children: _u(e)
	});
}
function yu({ saved: e, ready: t, disabled: n, save: r }) {
	let [i, a] = (0, Z.useState)(!!e), [o, s] = (0, Z.useState)(() => k(e?.start ?? "01:00")), [c, l] = (0, Z.useState)(() => k(e?.end ?? "06:00"));
	(0, Z.useEffect)(() => {
		a(!!e), s(k(e?.start ?? "01:00")), l(k(e?.end ?? "06:00"));
	}, [e?.start, e?.end]);
	let u = o?.toString().slice(0, 5), d = c?.toString().slice(0, 5), f = !!u && u === d, p = (0, Z.useId)(), m = i && (!u || !d || f), h = i ? u !== e?.start || d !== e?.end : e !== null;
	return /* @__PURE__ */ (0, $.jsxs)("form", {
		"aria-label": _u("windowLabel"),
		noValidate: !0,
		className: "border-b border-separator-border",
		onSubmit: (e) => {
			e.preventDefault(), t && !n && h && (i ? u && d && !m && r({
				start: u,
				end: d
			}) : r(null));
		},
		children: [
			/* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "min-w-40 flex-1",
					children: [/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-regular text-text-primary",
						children: /* @__PURE__ */ (0, $.jsx)(vu, { name: "windowLabel" })
					}), /* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: /* @__PURE__ */ (0, $.jsx)(vu, { name: "windowHelp" })
					})]
				}), /* @__PURE__ */ (0, $.jsxs)(Tn, {
					"aria-label": _u("windowLabel"),
					selectedKeys: [i ? "range" : "all"],
					isDisabled: !t || n,
					onSelectionChange: (e) => a(e.has("range")),
					children: [/* @__PURE__ */ (0, $.jsx)(En, {
						id: "all",
						"data-copy-interact": "",
						children: /* @__PURE__ */ (0, $.jsx)(vu, { name: "allHours" })
					}), /* @__PURE__ */ (0, $.jsx)(En, {
						id: "range",
						"data-copy-interact": "",
						children: /* @__PURE__ */ (0, $.jsx)(vu, { name: "setHours" })
					})]
				})]
			}) }),
			i ? /* @__PURE__ */ (0, $.jsxs)(H, {
				divided: !0,
				children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex max-w-xs gap-3",
					children: [/* @__PURE__ */ (0, $.jsx)(du, {
						className: "min-w-0 flex-1",
						label: /* @__PURE__ */ (0, $.jsx)(vu, {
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
					}), /* @__PURE__ */ (0, $.jsx)(du, {
						className: "min-w-0 flex-1",
						label: /* @__PURE__ */ (0, $.jsx)(vu, {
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
				}), f ? /* @__PURE__ */ (0, $.jsx)(At, {
					id: p,
					role: "alert",
					children: _u("differentTimes")
				}) : null]
			}) : null,
			h ? /* @__PURE__ */ (0, $.jsx)(I, {
				className: "rounded-b-none",
				children: /* @__PURE__ */ (0, $.jsx)(N, {
					type: "submit",
					size: "small",
					disabled: !t || n || m,
					children: /* @__PURE__ */ (0, $.jsx)(vu, {
						name: "saveWindow",
						control: !0
					})
				})
			}) : null
		]
	});
}
function bu({ receipt: e }) {
	let t = X({
		queryKey: hu,
		queryFn: ({ signal: e }) => tr(mu, e)
	}), n = Y(), r = (t) => void n.run("save", (e) => U(mu, t, "POST", e), (t) => {
		Si.setQueryData(hu, t), e(J("settings:shared.settingsSaved"));
	});
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "backgroundWork",
		title: _u("title"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(yu, {
				saved: t.data?.window ?? null,
				ready: !!t.data,
				disabled: !!n.busy,
				save: (e) => r({ window: e })
			}),
			/* @__PURE__ */ (0, $.jsx)(mn, { children: Object.keys(gu).map((e) => /* @__PURE__ */ (0, $.jsx)(pu, {
				label: /* @__PURE__ */ (0, $.jsx)(vu, {
					name: gu[e],
					control: !0
				}),
				description: /* @__PURE__ */ (0, $.jsx)(vu, { name: gu[e] + "Help" }),
				children: /* @__PURE__ */ (0, $.jsx)(Hn, {
					"aria-label": _u(gu[e]),
					isSelected: t.data?.[e] ?? !1,
					isDisabled: !t.data || !!n.busy,
					onChange: (t) => r({ [e]: t })
				})
			}, e)) }),
			t.error ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(un, {
					titleKey: "settings:backgroundWork.loadFailed",
					query: t
				})
			}) : null,
			n.error ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(P, { children: n.error })
			}) : null
		]
	});
}
// src/react/settings/docker-update.tsx
var xu = 3e3, Su = 9e5;
async function Cu(e, t, n) {
	let r = "";
	return await yi({
		read: n.read || ((e) => tr("/api/client-updates", e)),
		apply: (t) => {
			let n = t.runtime?.version;
			n && n !== e && (r = n);
		},
		done: () => !!r,
		signal: t,
		everyMs: xu,
		limitMs: Math.max(1, n.limitMs),
		pause: n.pause
	}), t.aborted ? null : r ? {
		state: "done",
		version: r
	} : { state: "timeout" };
}
function wu(e) {
	let [t, n] = (0, Z.useState)({ state: "idle" }), r = Y(), i = (0, Z.useRef)(0), [a, o] = (0, Z.useState)("");
	return (0, Z.useEffect)(() => {
		if (t.state !== "updating") return;
		let r = new AbortController();
		return Cu(e, r.signal, { limitMs: Su - (Date.now() - i.current) }).then((e) => {
			e && n(e);
		}), () => r.abort();
	}, [t.state, e]), {
		job: t,
		run: () => r.run("docker-update", (e) => (o(""), U("/api/configuration/docker-update", {}, "POST", e)), () => {
			i.current = Date.now(), n({ state: "updating" });
		}, (e) => {
			let t = e instanceof qe ? e.body : null;
			t?.message_code === "errors.dockerUpdate.tokenMismatch" && t.message_params?.command ? (o(t.message_params.command), r.setError(J("settings:dockerUpdate.tokenRecovery"))) : r.setError(G(e));
		}),
		busy: r.busy === "docker-update",
		error: r.error,
		recoveryCommand: a
	};
}
function Tu({ job: e }) {
	return e.state === "updating" ? /* @__PURE__ */ (0, $.jsx)(Kn, {
		embedded: !0,
		kind: "clock",
		label: J("settings:dockerUpdate.updating")
	}) : e.state === "done" ? /* @__PURE__ */ (0, $.jsx)(L, {
		role: "status",
		children: J("settings:dockerUpdate.done", { version: e.version })
	}) : e.state === "timeout" ? /* @__PURE__ */ (0, $.jsxs)(H, { children: [
		/* @__PURE__ */ (0, $.jsx)(P, { children: J("settings:dockerUpdate.timeout") }),
		/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:dockerUpdate.panelLogs") }),
		/* @__PURE__ */ (0, $.jsx)(St, {
			summary: J("settings:dockerUpdate.logsLabel"),
			children: /* @__PURE__ */ (0, $.jsx)(dt, {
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
var Eu = /* @__PURE__ */ new Set([
	"downloading",
	"verifying",
	"extracting",
	"preparing",
	"restarting",
	"installing"
]), Du = [
	65,
	75,
	90
], Ou = 7, ku = "https://github.com/peach-mitao/peach/releases", Au = /((?:[\w.-]+\/[\w.-]+)?#\d+)/;
function ju(e) {
	let [t, n] = e.split("#");
	return `https://github.com/${t || "peach-mitao/peach"}/issues/${n}`;
}
function Mu({ text: e }) {
	return /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: e.split("`").map((e, t) => t % 2 ? /* @__PURE__ */ (0, $.jsx)("code", {
		className: "wrap-anywhere rounded-sm bg-background-tertiary-default px-1 font-mono",
		children: e
	}, t) : e.split(Au).map((e, n) => n % 2 ? /* @__PURE__ */ (0, $.jsx)("a", {
		href: ju(e),
		target: "_blank",
		rel: "noopener noreferrer",
		className: "text-accent-600 hover:underline",
		children: e
	}, `${t}-${n}`) : e)) });
}
function Nu({ notes: e }) {
	let t = Zr === "zh-CN" ? "zh-CN" : "en";
	return /* @__PURE__ */ (0, $.jsx)(St, {
		summary: J("settings:releaseUpdates.changelogTitle", { versions: ai(e.map((e) => e.version)) }),
		children: /* @__PURE__ */ (0, $.jsx)("div", {
			className: "flex flex-col gap-5 pt-3",
			children: e.map((e) => /* @__PURE__ */ (0, $.jsxs)("section", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ (0, $.jsx)("h3", {
						className: "text-body-2-medium text-text-primary",
						children: e.version
					}), /* @__PURE__ */ (0, $.jsx)(Ot, {
						href: e.url,
						children: J("settings:releaseUpdates.releasePage")
					})]
				}), /* @__PURE__ */ (0, $.jsx)("ul", {
					className: "flex list-disc flex-col gap-1 ps-5 text-body-2-regular text-text-primary",
					children: e[t].map((e, t) => /* @__PURE__ */ (0, $.jsxs)("li", { children: [e.title ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "text-body-2-medium",
						children: J("settings:releaseUpdates.highlightTitle", { title: e.title })
					}) : null, /* @__PURE__ */ (0, $.jsx)(Mu, { text: e.text })] }, t))
				})]
			}, e.version))
		})
	});
}
function Pu({ initial: e, initialJob: t }) {
	let [n, r] = (0, Z.useState)(e), [i, a] = (0, Z.useState)(t || {
		state: "idle",
		progress: 0
	}), { snapshot: o, failures: s } = ra(), c = (0, Z.useRef)(o), l = Y(), { checked: u, checkFailed: d } = Oa(), f = (0, Z.useRef)(!1), p = (0, Z.useRef)(!0), m = Eu.has(i.state), h = wu(e.current_version), g = n.state === "available" && !!n.one_click?.available, _ = h.job.state === "updating", v = n.installation_code === "standalone", y = () => void pr({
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
		let e = await U("/api/configuration/update-restart", {});
		p.current && a(e), cr();
	}, x = () => void pr({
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
		m || (f.current = !1, l.run("download", (e) => U("/api/configuration/update", {}, "POST", e), (e) => {
			a(e), cr();
		}));
	}, C = () => void l.run("check", (e) => tr("/api/configuration/updates", e), (e) => {
		r(e);
		let t = Vi(e);
		e.state === "error" ? d(J("settings:releaseUpdates.check"), t) : u(t || J("settings:releaseUpdates.checkDone"));
	}, (t) => {
		let n = G(t);
		r({
			...e,
			state: "error"
		}), l.setError(n), d(J("settings:releaseUpdates.check"), n);
	}), w = s >= Ou ? J("settings:releaseUpdates.connectionLost") : "", T = l.error || w || h.error, E = Vi(n), D = n.installation_code === "standalone" && (n.state === "available" || i.state !== "idle") ? n.package_kind : void 0, O = D === "update" ? J("settings:releaseUpdates.updatePackageHelp") : D === "full" ? J("settings:releaseUpdates.includesMediaTools") : D === "installer" ? J("settings:releaseUpdates.installerHelp") : "", k = i.state === "downloading" && i.total ? `${((i.downloaded || 0) / 1048576).toFixed(1)} / ${(i.total / 1048576).toFixed(1)} MB` : `${i.progress}%`;
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "releaseUpdates",
		guide: "updates",
		title: J("settings:releaseUpdates.check"),
		aside: /* @__PURE__ */ (0, $.jsx)(Vn, {
			tone: T || n.state === "error" || i.state === "error" || h.job.state === "timeout" ? "error" : m || _ ? "progress" : h.job.state === "done" ? "success" : n.state === "available" ? "warning" : n.state === "unchecked" ? "neutral" : "success",
			children: T || n.state === "error" || i.state === "error" ? J("settings:releaseUpdates.checkIncomplete") : h.job.state === "timeout" ? J("settings:releaseUpdates.updateIncomplete") : m ? J("settings:releaseUpdates.preparing") : _ ? J("settings:releaseUpdates.updating") : h.job.state === "done" ? J("settings:releaseUpdates.updated") : i.state === "ready" ? J("settings:releaseUpdates.readyToInstall") : n.state === "available" ? J("settings:releaseUpdates.updateAvailable") : n.state === "unchecked" ? J("settings:releaseUpdates.notChecked") : J("settings:releaseUpdates.checkDone")
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(kt, { children: [
				/* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:releaseUpdates.currentVersion"),
					children: h.job.state === "done" ? h.job.version : n.current_version
				}),
				/* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:releaseUpdates.installation"),
					children: q(`release.installation.${n.installation_code}`, n.installation)
				}),
				/* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:releaseUpdates.channel"),
					children: q(`release.channel.${n.channel_code}`, n.channel)
				}),
				/* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:releaseUpdates.latestVersion"),
					children: n.latest_version || J("settings:shared.notFound")
				}),
				D ? /* @__PURE__ */ (0, $.jsxs)(F, {
					term: J("settings:releaseUpdates.package"),
					children: [J(D === "update" ? "settings:releaseUpdates.appUpdatePackage" : D === "installer" ? "settings:releaseUpdates.macosDiskImage" : "settings:releaseUpdates.appAndTools"), n.asset_size ? ` · ${(n.asset_size / 1048576).toFixed(1)} MB` : ""]
				}) : null
			] }),
			O ? /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(L, { children: O }) }) : null,
			n.state === "unchecked" && !n.checked_at && !T && i.state === "idle" ? null : /* @__PURE__ */ (0, $.jsxs)(H, {
				divided: !0,
				children: [
					n.checked_at ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:releaseUpdates.checkedAt", { time: (/* @__PURE__ */ new Date(n.checked_at * 1e3)).toLocaleString(Zr) }) }) : null,
					h.job.state === "done" ? null : n.state === "available" && !T ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(z, {
						tone: "info",
						title: J("settings:releaseUpdates.updateAvailable"),
						children: E
					}), n.notes?.length ? /* @__PURE__ */ (0, $.jsx)(Nu, { notes: n.notes }) : null] }) : T || n.state === "error" ? /* @__PURE__ */ (0, $.jsx)(P, { children: T || E }) : n.state === "unchecked" ? null : /* @__PURE__ */ (0, $.jsx)(L, {
						role: "status",
						children: E
					}),
					n.state === "available" && !T && !g && h.job.state === "idle" && n.steps?.length ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:releaseUpdates.containerPanel") }),
						/* @__PURE__ */ (0, $.jsx)(St, {
							summary: J("settings:releaseUpdates.updateOnHost"),
							children: /* @__PURE__ */ (0, $.jsx)(dt, {
								label: J("settings:releaseUpdates.updateOnHost"),
								steps: n.steps.map((e) => ({
									...e,
									text: q(`release.dockerStep.${e.id}`, e.text)
								}))
							})
						}),
						/* @__PURE__ */ (0, $.jsx)(L, { children: (n.one_click?.reason ? dr(n.one_click, "reason") : "") || J("settings:releaseUpdates.watchtowerHint") })
					] }) : null,
					h.recoveryCommand && T === h.error ? /* @__PURE__ */ (0, $.jsx)(St, {
						summary: J("settings:releaseUpdates.updateOnHost"),
						children: /* @__PURE__ */ (0, $.jsx)(ut, { command: h.recoveryCommand })
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(Tu, { job: h.job }),
					i.state === "error" ? /* @__PURE__ */ (0, $.jsx)(P, { children: ii(i) }) : null,
					i.state !== "idle" && i.state !== "error" ? /* @__PURE__ */ (0, $.jsxs)("div", {
						"aria-live": "polite",
						className: "flex flex-col gap-2",
						children: [
							/* @__PURE__ */ (0, $.jsx)(cn, {
								label: J("settings:releaseUpdates.progressLabel"),
								value: i.progress,
								stops: Du
							}),
							/* @__PURE__ */ (0, $.jsxs)(L, { children: [
								J("settings:releaseUpdates.progressSteps"),
								" ",
								ii(i)
							] }),
							/* @__PURE__ */ (0, $.jsx)(L, { children: /* @__PURE__ */ (0, $.jsx)(Ke, { value: k }) })
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(I, {
				status: /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, $.jsx)(Ot, {
							href: "https://peach.video/#download",
							children: J("settings:shared.officialSite")
						}),
						/* @__PURE__ */ (0, $.jsx)(Ot, {
							href: "https://github.com/peach-mitao/peach",
							children: "GitHub"
						}),
						/* @__PURE__ */ (0, $.jsx)(Ot, {
							href: n.release_url || ku,
							children: J("settings:releaseUpdates.releasePage")
						})
					]
				}),
				children: [
					/* @__PURE__ */ (0, $.jsx)(N, {
						variant: "ghost",
						onClick: () => document.dispatchEvent(new Event(dn)),
						children: J("settings:releaseUpdates.whatsNew")
					}),
					/* @__PURE__ */ (0, $.jsx)(N, {
						variant: i.state === "ready" || g || n.state === "available" && v ? "secondary" : "primary",
						disabled: m || _,
						onClick: C,
						...W(l.busy === "check"),
						children: J("settings:releaseUpdates.check")
					}),
					h.job.state === "done" ? /* @__PURE__ */ (0, $.jsx)(N, {
						variant: "primary",
						onClick: () => window.location.reload(),
						children: J("settings:releaseUpdates.refreshPage")
					}) : g ? /* @__PURE__ */ (0, $.jsx)(N, {
						variant: "primary",
						onClick: y,
						...W(_ || h.busy),
						children: J("settings:releaseUpdates.oneClickUpdate")
					}) : null,
					n.state === "available" && n.in_app_update && i.state !== "ready" ? /* @__PURE__ */ (0, $.jsx)(N, {
						variant: "primary",
						onClick: S,
						...W(m || l.busy === "download"),
						children: J("settings:releaseUpdates.downloadAndInstall")
					}) : n.state === "available" && v && n.asset_url ? /* @__PURE__ */ (0, $.jsx)(Je, {
						variant: "primary",
						href: n.asset_url,
						children: J("settings:releaseUpdates.downloadNewVersion")
					}) : null,
					i.state === "ready" ? /* @__PURE__ */ (0, $.jsx)(N, {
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
var Fu = "/api/configuration/retention", Iu = ["retention-settings"], Lu = [
	2,
	5,
	10,
	20
], Ru = [
	30,
	90,
	183,
	365
], zu = (e) => e === 183 ? J("settings:retention.halfYear") : e === 365 ? J("settings:retention.oneYear") : J("settings:retention.days", { count: e });
function Bu({ receipt: e }) {
	let t = X({
		queryKey: Iu,
		queryFn: ({ signal: e }) => tr(Fu, e)
	}), n = Y(), r = !t.data || !!n.busy, i = (t) => void n.run("save", (e) => U(Fu, t, "POST", e), (t) => {
		Si.setQueryData(Iu, t), e(J("settings:shared.settingsSaved"));
	});
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:retention.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(mn, { children: [/* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:retention.backups"),
				description: J("settings:retention.backupsHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "backupKeepSetting",
					className: "shrink-0",
					children: /* @__PURE__ */ (0, $.jsx)(kn, {
						"aria-label": J("settings:retention.backups"),
						selectedKey: String(t.data?.backup_keep ?? 5),
						isDisabled: r,
						onSelectionChange: (e) => {
							e !== null && i({ backup_keep: Number(e) });
						},
						children: Lu.map((e) => /* @__PURE__ */ (0, $.jsx)(jn, {
							id: String(e),
							children: J("settings:retention.copies", { count: e })
						}, e))
					})
				})
			}), /* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:retention.logs"),
				description: J("settings:retention.logsHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "logDaysSetting",
					className: "shrink-0",
					children: /* @__PURE__ */ (0, $.jsx)(kn, {
						"aria-label": J("settings:retention.logs"),
						selectedKey: String(t.data?.log_days ?? 183),
						isDisabled: r,
						onSelectionChange: (e) => {
							e !== null && i({ log_days: Number(e) });
						},
						children: Ru.map((e) => /* @__PURE__ */ (0, $.jsx)(jn, {
							id: String(e),
							children: zu(e)
						}, e))
					})
				})
			})] }),
			t.error ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(un, {
					titleKey: "settings:retention.loadFailed",
					query: t
				})
			}) : null,
			n.error ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(P, { children: n.error })
			}) : null
		]
	});
}
// src/react/settings/library-sharing-settings.tsx
function Vu({ value: e }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("ul", {
		className: "list-disc space-y-2 pl-5",
		children: Bi(e.fields, e.field_codes).map((e) => /* @__PURE__ */ (0, $.jsx)("li", { children: /* @__PURE__ */ (0, $.jsx)(L, { children: e }) }, e))
	}), /* @__PURE__ */ (0, $.jsx)(L, { children: dr(e, "notice") })] });
}
function Hu({ value: e }) {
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
		e.consent_state === "needs-consent" ? /* @__PURE__ */ (0, $.jsxs)(H, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(Vn, {
					tone: "warning",
					children: J("settings:librarySharing.needsConsent")
				})
			}), /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.fieldsChanged") })]
		}) : null,
		t ? /* @__PURE__ */ (0, $.jsxs)(H, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)(kt, { children: /* @__PURE__ */ (0, $.jsx)(F, {
				term: J("settings:librarySharing.participation"),
				children: /* @__PURE__ */ (0, $.jsx)(Vn, {
					"aria-label": J("settings:librarySharing.participation"),
					tone: t.pending_state ? "progress" : r[t.status] || "neutral",
					children: t.pending_state ? t.pending_state === "disabled" ? J("settings:librarySharing.pendingOff") : J("settings:librarySharing.pendingOn") : n[t.status] || J("settings:librarySharing.resultUnknown")
				})
			}) }), e.last_sent_at ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.lastSentAt", { date: new Date(e.last_sent_at).toLocaleDateString(Zr) }) }) : null]
		}) : null,
		e.enabled && e.last_attempt?.snapshot_id ? /* @__PURE__ */ (0, $.jsxs)(H, {
			divided: !0,
			children: [
				/* @__PURE__ */ (0, $.jsxs)(kt, { children: [/* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:librarySharing.snapshot"),
					children: /* @__PURE__ */ (0, $.jsx)(Vn, {
						tone: r[e.last_attempt.status || ""] || "neutral",
						children: n[e.last_attempt.status || ""] || J("settings:librarySharing.waitingData")
					})
				}), /* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:librarySharing.snapshotId"),
					children: e.last_attempt.snapshot_id
				})] }),
				e.last_attempt.raw_bytes !== void 0 && e.last_attempt.compressed_bytes !== void 0 ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.snapshotSizes", {
					raw: (e.last_attempt.raw_bytes / 1024).toFixed(1),
					compressed: (e.last_attempt.compressed_bytes / 1024).toFixed(1)
				}) }) : null,
				e.last_attempt.status === "accepted" ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.acceptedHelp") }) : null
			]
		}) : null,
		e.enabled && e.last_attempt?.status === "failed" ? /* @__PURE__ */ (0, $.jsxs)(H, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(Vn, {
					tone: e.last_attempt.attempted ? "error" : "warning",
					children: e.last_attempt.attempted ? J("settings:librarySharing.uploadFailed") : J("settings:librarySharing.retryPending")
				})
			}), /* @__PURE__ */ (0, $.jsx)(P, { children: e.last_attempt.attempted ? J("settings:librarySharing.failedThisWeek") : J("settings:librarySharing.incomplete") })]
		}) : null,
		e.enabled && e.last_attempt?.status === "waiting-data" ? /* @__PURE__ */ (0, $.jsxs)(H, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(Vn, { children: J("settings:librarySharing.waitingData") })
			}), /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.waitingDataHelp") })]
		}) : null,
		e.enabled && e.last_attempt?.status === "unknown" ? /* @__PURE__ */ (0, $.jsxs)(H, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(Vn, {
					tone: "warning",
					children: J("settings:librarySharing.resultUnknown")
				})
			}), /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.resultUnknownHelp") })]
		}) : null
	] });
}
function Uu({ preview: e }) {
	let t = JSON.stringify(e.data, null, 2);
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.snapshotSizes", {
			raw: (e.bytes / 1024).toFixed(1),
			compressed: (e.compressed_bytes / 1024).toFixed(1)
		}) }),
		/* @__PURE__ */ (0, $.jsx)(lt, {
			code: t,
			language: "json",
			label: J("settings:librarySharing.previewLabel"),
			maxCharacters: 24e3
		}),
		t.length > 24e3 ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.truncated") }) : null
	] });
}
// src/react/settings/seed-sharing-details.tsx
function Wu() {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)("ul", {
			className: "list-disc space-y-2 pl-5",
			children: [
				"works",
				"entities",
				"decisions",
				"images",
				"sources"
			].map((e) => /* @__PURE__ */ (0, $.jsx)("li", { children: /* @__PURE__ */ (0, $.jsx)(L, { children: J(`settings:seedSharing.${e}`) }) }, e))
		}),
		/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:seedSharing.excluded") }),
		/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:seedSharing.independent") }),
		/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:seedSharing.notice") })
	] });
}
function Gu({ value: e }) {
	let t = e.last_attempt.status;
	return /* @__PURE__ */ (0, $.jsxs)(H, {
		divided: !0,
		children: [
			/* @__PURE__ */ (0, $.jsx)(Vn, {
				className: "self-start",
				tone: t === "failed" ? "error" : t === "accepted" ? "success" : "neutral",
				children: J(t ? `settings:seedSharing.status.${t}` : "settings:librarySharing.notSent")
			}),
			t === "accepted" ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:seedSharing.acceptedHelp") }) : null,
			e.name_candidates && Object.values(e.name_candidates).some(Boolean) ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:seedSharing.names", { ...e.name_candidates }) }) : null
		]
	});
}
function Ku({ preview: e }) {
	let t = JSON.stringify(e.data, null, 2);
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(lt, {
		code: t,
		language: "json",
		label: J("settings:seedSharing.previewData"),
		maxCharacters: 24e3
	}), t.length > 24e3 ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.truncated") }) : null] });
}
// src/react/settings/sharing-choice.tsx
function qu({ label: e, description: t, selected: n, available: r, disabled: i, busy: a = !1, onChange: o }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(V, {
		label: e,
		description: t,
		children: /* @__PURE__ */ (0, $.jsx)(Hn, {
			"aria-label": e,
			isSelected: n,
			isDisabled: i,
			onChange: o,
			...W(a)
		})
	}) }), r === !1 ? /* @__PURE__ */ (0, $.jsx)(H, {
		divided: !0,
		children: /* @__PURE__ */ (0, $.jsx)(Vn, {
			className: "self-start",
			children: J("settings:librarySharing.unavailable")
		})
	}) : null] });
}
// src/react/settings/community-sharing-settings.tsx
var Ju = "/api/configuration/community-sharing", Yu = ["community-sharing"];
async function Xu(e) {
	let t = await tr(Ju, e);
	if (!t?.library || !t.metadata || !t.product_usage) throw Error(J("settings:communitySharing.readFailed"));
	return t;
}
function Zu(e) {
	let t = JSON.stringify({
		library: e.library.data,
		public_metadata: e.metadata.data
	}, null, 2), n = URL.createObjectURL(new Blob([t], { type: "application/json" })), r = document.createElement("a");
	r.href = n, r.download = "peach-community-sharing-preview.json", r.click(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
}
function Qu({ title: e, children: t }) {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsx)("p", {
			className: "text-body-semibold text-text-primary",
			children: e
		}), t]
	});
}
function $u({ active: e, receipt: t }) {
	let n = ma(), r = X({
		queryKey: Yu,
		enabled: e,
		queryFn: ({ signal: e }) => Xu(e)
	}), [i, a] = (0, Z.useState)(null), o = (0, Z.useRef)(null);
	(0, Z.useEffect)(() => {
		i && o.current?.focus();
	}, [i]);
	let s = Y(), c = r.data, l = c?.library.enabled === !0, u = c?.metadata.enabled === !0, d = c?.product_usage.enabled === !0, f = l || u || d, p = l && u && d, m = c ? c.library.available && c.metadata.available && c.product_usage.available : void 0, h = f && !p, g = c?.library.participation, _ = c?.product_usage.delivery, v = !!(c && (c.library.consent_state === "needs-consent" || c.library.last_sent_at || c.library.last_attempt?.status || g?.pending_state || g?.status && g.status !== "not-attempted" || c.metadata.last_attempt.status || _ || Object.values(c.metadata.name_candidates ?? {}).some(Boolean))), y = (e) => n.setQueryData(Yu, e), b = () => void s.run("refresh", Xu, y), x = () => void s.run("preview", async (e) => {
		let [t, n] = await Promise.all([tr("/api/configuration/library-sharing/preview", e), tr("/api/configuration/seed-sharing/preview", e)]);
		return {
			library: t,
			metadata: n
		};
	}, a), S = (e) => void s.run("save", (t) => U(Ju, {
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
		/* @__PURE__ */ (0, $.jsx)(qu, {
			label: J("settings:communitySharing.enable"),
			description: J("settings:communitySharing.description"),
			selected: f,
			available: m,
			disabled: !c,
			busy: !!s.busy,
			onChange: (e) => e ? x() : S(!1)
		}),
		h ? /* @__PURE__ */ (0, $.jsx)(H, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(Vn, {
				className: "self-start",
				tone: "warning",
				children: J("settings:communitySharing.partial")
			})
		}) : null,
		c && i ? /* @__PURE__ */ (0, $.jsx)("section", {
			"aria-labelledby": "community-sharing-preview",
			children: /* @__PURE__ */ (0, $.jsxs)(H, {
				divided: !0,
				children: [
					/* @__PURE__ */ (0, $.jsx)("h4", {
						id: "community-sharing-preview",
						ref: o,
						tabIndex: -1,
						className: "text-body-semibold text-text-primary",
						children: J("settings:communitySharing.previewTitle")
					}),
					/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:communitySharing.productUsageScope") }),
					/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.previewSummary", {
						count: i.library.data.library.length,
						uncoded: i.library.data.coverage.uncoded_items,
						size: (i.library.bytes / 1024).toFixed(1)
					}) }),
					/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:seedSharing.summary", {
						count: i.metadata.data.claims.length,
						omitted: i.metadata.data.omitted,
						size: (i.metadata.bytes / 1024).toFixed(1)
					}) }),
					/* @__PURE__ */ (0, $.jsx)(St, {
						summary: J("settings:communitySharing.previewDetails"),
						children: /* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex min-w-0 flex-col gap-6",
							children: [/* @__PURE__ */ (0, $.jsxs)(Qu, {
								title: J("settings:communitySharing.study"),
								children: [/* @__PURE__ */ (0, $.jsx)(Vu, { value: c.library }), /* @__PURE__ */ (0, $.jsx)(Uu, { preview: i.library })]
							}), /* @__PURE__ */ (0, $.jsxs)(Qu, {
								title: J("settings:seedSharing.title"),
								children: [/* @__PURE__ */ (0, $.jsx)(Wu, {}), /* @__PURE__ */ (0, $.jsx)(Ku, { preview: i.metadata })]
							})]
						})
					})
				]
			})
		}) : null,
		c?.failed?.length || r.isError || s.error ? /* @__PURE__ */ (0, $.jsx)(H, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(P, { children: s.error || (c?.failed?.length ? J("settings:communitySharing.saveFailed") : J("settings:communitySharing.readFailed")) })
		}) : null,
		c && !i && v ? /* @__PURE__ */ (0, $.jsx)("div", {
			id: "seedSharing",
			children: /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsxs)(St, {
					summary: J("settings:communitySharing.deliveryStatus"),
					children: [
						_ ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:communitySharing.productDelivery." + _.status) }) : null,
						/* @__PURE__ */ (0, $.jsx)(Qu, {
							title: J("settings:communitySharing.study"),
							children: /* @__PURE__ */ (0, $.jsx)(Hu, { value: c.library })
						}),
						/* @__PURE__ */ (0, $.jsx)(Qu, {
							title: J("settings:seedSharing.title"),
							children: /* @__PURE__ */ (0, $.jsx)(Gu, { value: c.metadata })
						})
					]
				})
			})
		}) : null,
		/* @__PURE__ */ (0, $.jsx)(I, {
			status: c && !i && !v ? /* @__PURE__ */ (0, $.jsx)("span", {
				id: "seedSharing",
				children: /* @__PURE__ */ (0, $.jsx)(Vn, {
					"aria-label": J("settings:communitySharing.deliveryStatus"),
					children: J("settings:librarySharing.notSent")
				})
			}) : void 0,
			children: i ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(N, {
					variant: "secondary",
					onClick: () => a(null),
					children: J("settings:shared.cancel")
				}),
				/* @__PURE__ */ (0, $.jsx)(N, {
					variant: "secondary",
					onClick: () => Zu(i),
					children: J("settings:librarySharing.downloadPreview")
				}),
				p ? null : /* @__PURE__ */ (0, $.jsx)(N, {
					variant: "primary",
					disabled: !m,
					onClick: () => S(!0),
					...W(s.busy === "save"),
					children: J("settings:communitySharing.agree")
				})
			] }) : /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [v || f || r.isError ? /* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				onClick: b,
				...W(s.busy === "refresh"),
				children: J("settings:communitySharing.refresh")
			}) : null, /* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				disabled: !c,
				onClick: x,
				...W(s.busy === "preview"),
				children: J(h ? "settings:communitySharing.complete" : "settings:communitySharing.preview")
			})] })
		})
	] });
}
// src/react/settings/remote-reporting-settings.tsx
function ed({ value: e, onChange: t, busy: n = !1 }) {
	return /* @__PURE__ */ (0, $.jsx)(qu, {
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
function td({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e), i = Y(), a = Object.values(n.delivery ?? {}).flatMap((e) => e.last_sent_at ? [Date.parse(e.last_sent_at)] : []).filter(Number.isFinite), o = a.length ? Math.max(...a) : null;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(ed, {
			value: n,
			busy: i.busy === "save",
			onChange: (e) => {
				i.run("save", (t) => U("/api/configuration/remote-reporting", {
					usage: e.usage,
					errors: e.errors
				}, "POST", t), (e) => {
					r(e), t(J("settings:diagnosticsReporting.saved"));
				});
			}
		}),
		/* @__PURE__ */ (0, $.jsxs)(H, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsxs)(St, {
				summary: J("settings:diagnosticsReporting.fieldsAndRules"),
				children: [
					/* @__PURE__ */ (0, $.jsx)(L, { children: q(n.field_codes?.usage ?? "", n.fields.usage) }),
					/* @__PURE__ */ (0, $.jsx)(L, { children: q(n.field_codes?.errors ?? "", n.fields.errors) }),
					/* @__PURE__ */ (0, $.jsx)(L, { children: dr(n, "notice") })
				]
			}), o === null ? null : /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:librarySharing.lastSentAt", { date: new Date(o).toLocaleDateString(Zr) }) })]
		}),
		i.error ? /* @__PURE__ */ (0, $.jsx)(H, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(P, { children: i.error })
		}) : null
	] });
}
// src/react/evilcharts/registry/charts/recharts-pie-chart.tsx
var nd = 5, rd = 2e3, id = 0, ad = "80%", od = 0, sd = 0, cd = 0, ld = 360, ud = [], dd = (0, Z.createContext)(null);
function fd() {
	let e = (0, Z.use)(dd);
	if (!e) throw Error("Pie chart parts (<Pie />, <Tooltip />, …) must be used within <EvilPieChart />");
	return e;
}
function pd({ config: e, data: t, dataKey: n, nameKey: r, children: i, className: a, chartProps: o, defaultSelectedSector: s = null, onSelectionChange: c, isLoading: l = !1 }) {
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
	return /* @__PURE__ */ (0, $.jsx)(dd, {
		value: p,
		children: /* @__PURE__ */ (0, $.jsxs)(et, {
			className: a,
			config: e,
			children: [/* @__PURE__ */ (0, $.jsx)(Wt, { isLoading: l }), /* @__PURE__ */ (0, $.jsx)(nl, {
				id: "evil-charts-pie-chart",
				accessibilityLayer: !0,
				...o,
				children: i
			})]
		})
	});
}
var md = () => null, hd = (e, t) => {
	let n = null;
	return Z.Children.forEach(e, (e) => {
		if (!(0, Z.isValidElement)(e) || e.type !== md) return;
		let { dataKey: r, labelListProps: i } = e.props;
		n = /* @__PURE__ */ (0, $.jsx)(Bt, {
			dataKey: r ?? t,
			stroke: "none",
			fontSize: 12,
			fontWeight: 500,
			fill: "currentColor",
			className: "fill-background",
			...i
		});
	}), n;
}, gd = ({ id: e, config: t }) => /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: Object.entries(t).map(([t, n]) => {
	let r = Ir(n);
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
}) }), _d = ({ id: e, glowingSectors: t }) => /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: t.map((t) => /* @__PURE__ */ (0, $.jsxs)("filter", {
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
}, `${e}-glow-${t}`)) }), vd = Array.from({ length: nd }, (e, t) => ({
	name: `loading${t}`,
	value: 100 / nd
})), yd = (e) => {
	let { index: t = 0, ...n } = e, r = t / nd * (rd / 1e3);
	return /* @__PURE__ */ (0, $.jsx)(pi.g, {
		initial: { opacity: .15 },
		animate: { opacity: [
			.15,
			.5,
			.15
		] },
		transition: {
			duration: rd / 1e3,
			delay: r,
			repeat: 1e400,
			ease: "easeInOut"
		},
		children: /* @__PURE__ */ (0, $.jsx)(wn, {
			...n,
			fill: "currentColor"
		})
	});
};
pd.Pie = function({ variant: e = "gradient", innerRadius: t = id, outerRadius: n = ad, cornerRadius: r = od, paddingAngle: i = sd, startAngle: a = cd, endAngle: o = ld, isClickable: s = !1, glowingSectors: c = ud, children: l, pieProps: u }) {
	let { config: d, data: f, dataKey: p, nameKey: m, isLoading: h, selectedSector: g, selectSector: _ } = fd(), v = (0, Z.useId)().replace(/:/g, "");
	if (h) return /* @__PURE__ */ (0, $.jsx)(Jc, {
		data: vd,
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
		shape: (e) => /* @__PURE__ */ (0, $.jsx)(yd, { ...e })
	});
	let y = hd(l, p), b = f.map((e) => ({
		...e,
		fill: `url(#${v}-colors-${e[m]})`
	}));
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(Jc, {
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
			return /* @__PURE__ */ (0, $.jsx)(wn, {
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
	}), /* @__PURE__ */ (0, $.jsxs)("defs", { children: [/* @__PURE__ */ (0, $.jsx)(gd, {
		id: v,
		config: d,
		variant: e
	}), c.length > 0 && /* @__PURE__ */ (0, $.jsx)(_d, {
		id: v,
		glowingSectors: c
	})] })] });
}, pd.Label = md, pd.Tooltip = function({ variant: e, roundness: t, defaultIndex: n }) {
	let { isLoading: r, nameKey: i } = fd();
	return r ? null : /* @__PURE__ */ (0, $.jsx)(it, {
		defaultIndex: n,
		content: /* @__PURE__ */ (0, $.jsx)(at, {
			nameKey: i,
			hideLabel: !0,
			roundness: t,
			variant: e
		})
	});
}, pd.Legend = function({ variant: e, align: t = "center", verticalAlign: n = "bottom", isClickable: r = !1 }) {
	let { nameKey: i, selectedSector: a, selectSector: o } = fd();
	return /* @__PURE__ */ (0, $.jsx)(tt, {
		verticalAlign: n,
		align: t,
		content: /* @__PURE__ */ (0, $.jsx)(nt, {
			selected: a,
			onSelectChange: o,
			isClickable: r,
			nameKey: i,
			variant: e
		})
	});
}, pd.Background = function({ variant: e = "dots" }) {
	return /* @__PURE__ */ (0, $.jsx)($e, { variant: e });
};
// src/react/settings/storage-charts.tsx
var bd = {
	database: "var(--color-chart-1)",
	backups: "var(--color-chart-2)",
	playback: "var(--color-chart-3)",
	thumbnails: "var(--color-chart-4)",
	previews: "var(--color-chart-5)",
	downloads: "var(--color-chart-6)",
	follow_snapshots: "var(--color-chart-7)",
	records: "var(--color-chart-8)",
	project_archives: "var(--color-chart-9)"
}, xd = "var(--color-text-tertiary)", Sd = {
	database: "bg-chart-1",
	backups: "bg-chart-2",
	playback: "bg-chart-3",
	thumbnails: "bg-chart-4",
	previews: "bg-chart-5",
	downloads: "bg-chart-6",
	follow_snapshots: "bg-chart-7",
	records: "bg-chart-8",
	project_archives: "bg-chart-9"
}, Cd = (e) => Ar(e);
function wd(e) {
	let t = e.filter((e) => bd[e.key] && e.bytes > 0).map((e) => ({
		key: e.key,
		target: e.key,
		label: e.label,
		bytes: e.bytes,
		color: bd[e.key]
	})), n = e.filter((e) => !bd[e.key]), r = n.reduce((e, t) => e + t.bytes, 0), i = n.find((e) => e.bytes > 0)?.key ?? "";
	return r > 0 ? [...t, {
		key: "rest",
		target: i,
		label: J("settings:storageCharts.rest"),
		bytes: r,
		color: xd
	}] : t;
}
function Td({ storage: e, onPick: t }) {
	let n = e.usage, r = wd(n.categories), i = Object.fromEntries(r.map((e) => [e.key, {
		label: e.label,
		colors: Zi(e.color)
	}])), a = r.map((e) => ({
		slice: e.key,
		value: e.bytes
	}));
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-5 md:flex-row md:items-center",
		children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "relative mx-auto size-48 flex-none",
			role: "img",
			"aria-label": J("settings:storageCharts.categoryShare", { size: Cd(n.total_bytes) }),
			children: [/* @__PURE__ */ (0, $.jsxs)(pd, {
				data: a,
				dataKey: "value",
				nameKey: "slice",
				config: i,
				className: "aspect-square size-48 flex-none",
				children: [/* @__PURE__ */ (0, $.jsx)(pd.Pie, {
					innerRadius: "68%",
					outerRadius: "100%",
					paddingAngle: 1,
					cornerRadius: 3
				}), /* @__PURE__ */ (0, $.jsx)(rt, {
					nameKey: "slice",
					hideLabel: !0,
					format: Cd
				})]
			}), /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center",
				children: [/* @__PURE__ */ (0, $.jsx)("b", {
					className: "text-title-2-medium tabular-nums text-text-primary",
					children: Cd(n.total_bytes)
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
						className: hr(Wn, Sd[e.key] || "bg-text-tertiary")
					}), /* @__PURE__ */ (0, $.jsxs)(Ut, {
						variant: "secondary",
						size: "xs",
						"aria-label": J("settings:storageCharts.showCategory", {
							category: e.label,
							size: Cd(e.bytes)
						}),
						onClick: () => t(e.target),
						children: [
							e.label,
							" ",
							/* @__PURE__ */ (0, $.jsx)("span", {
								className: "tabular-nums text-text-primary",
								children: Cd(e.bytes)
							})
						]
					})]
				}, e.key))
			}), /* @__PURE__ */ (0, $.jsx)(Ed, { storage: e })]
		})]
	});
}
function Ed({ storage: e }) {
	if (e.total_bytes === null || e.free_bytes === null || !e.usage) return null;
	let t = Math.min(e.usage.total_bytes, e.total_bytes), n = e.free_bytes, r = Math.max(0, e.total_bytes - n - t), i = {
		peach: {
			label: J("settings:storageCharts.peachData"),
			colors: Zi("var(--color-border-focus-ring)")
		},
		others: {
			label: J("settings:storageCharts.otherFiles"),
			colors: Zi(xd)
		},
		free: {
			label: J("settings:storageCharts.free"),
			colors: Zi("var(--color-background-tertiary-default)")
		}
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsx)("p", {
			className: "text-caption-1-regular text-text-secondary",
			children: J("settings:storageCharts.diskSummary", {
				total: Cd(e.total_bytes),
				systemDrive: e.system_drive ? J("settings:storageCharts.systemDrive") : "",
				share: ((t) => {
					let n = t / e.total_bytes * 100;
					return n < .1 ? J("settings:storageCharts.underTenthPercent") : `${n.toFixed(+(n < 10))}%`;
				})(t),
				free: Cd(n)
			})
		}), /* @__PURE__ */ (0, $.jsxs)(Dt, {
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
				/* @__PURE__ */ (0, $.jsx)(Dt.YAxis, {
					dataKey: "disk",
					hide: !0
				}),
				/* @__PURE__ */ (0, $.jsx)(Dt.XAxis, { hide: !0 }),
				/* @__PURE__ */ (0, $.jsx)(Dt.Bar, { dataKey: "peach" }),
				/* @__PURE__ */ (0, $.jsx)(Dt.Bar, { dataKey: "others" }),
				/* @__PURE__ */ (0, $.jsx)(Dt.Bar, { dataKey: "free" }),
				/* @__PURE__ */ (0, $.jsx)(rt, {
					hideLabel: !0,
					format: Cd
				})
			]
		})]
	});
}
// src/react/settings/storage-budget-settings.tsx
var Dd = [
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
], Od = (e) => !e.trim() || /^\d+$/.test(e.trim()) && Number(e) <= 1048576 ? "" : J("settings:storageLimits.invalidLimit"), kd = (e) => Bi(e.reasons, e.reason_codes?.map((e) => e?.code ?? null), e.reason_codes?.map((e) => e?.params ?? null));
function Ad({ initial: e, after: t, receipt: n }) {
	let [r, i] = (0, Z.useState)(e.policy), a = Y(dr(e, "error")), [o, s] = (0, Z.useState)({}), c = il(), l = (e, t) => i((n) => n && {
		...n,
		[e]: t
	}), u = e.last_check;
	if (!r) return /* @__PURE__ */ (0, $.jsx)(B, {
		title: J("settings:storageLimits.title"),
		children: /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(P, { children: a.error || J("settings:storageLimits.loadFailed") }) })
	});
	let d = (e) => {
		let t = o[e] ?? (r[e] ? String(r[e]) : "");
		return {
			"data-settings-field": e,
			value: t,
			validationBehavior: "aria",
			isInvalid: !!c.errors[e],
			hint: c.errors[e],
			onBlur: () => c.update(e, Od(t)),
			onChange: (t) => {
				s((n) => ({
					...n,
					[e]: t
				})), c.update(e);
			}
		};
	};
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "storageBudgetSettings",
		title: J("settings:storageLimits.title"),
		onSubmit: (e) => {
			e.preventDefault();
			let o = r.enabled ? Dd.map(([e]) => e) : [], l = Object.fromEntries(o.map((e) => [e, Od(d(e).value)]));
			if (!c.check(e.currentTarget, l)) return;
			let { enabled: u, auto_clean: f, minimum_free_gib: p, data_max_gib: m, cache_max_gib: h } = r, g = {
				enabled: u,
				auto_clean: f,
				minimum_free_gib: p,
				data_max_gib: m,
				cache_max_gib: h
			};
			for (let e of o) g[e] = Number(d(e).value);
			a.run("save", (e) => U("/api/configuration/storage/policy", g, "POST", e), (e) => {
				s({}), i(e.budget?.policy ?? g), t(e), n(J("settings:storageLimits.saved"));
			});
		},
		children: [
			/* @__PURE__ */ (0, $.jsxs)(mn, { children: [/* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:storageLimits.enable"),
				description: J("settings:storageLimits.enableHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(Hn, {
					"aria-label": J("settings:storageLimits.enable"),
					isSelected: r.enabled,
					isDisabled: !!a.busy,
					onChange: (e) => l("enabled", e)
				})
			}), r.enabled ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [Dd.map(([e, t, n]) => /* @__PURE__ */ (0, $.jsx)(V, {
				label: t,
				description: n,
				children: /* @__PURE__ */ (0, $.jsx)(mt, {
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
			}, e)), /* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:storageLimits.autoClean"),
				description: J("settings:storageLimits.autoCleanHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(Hn, {
					"aria-label": J("settings:storageLimits.autoClean"),
					isSelected: r.auto_clean,
					isDisabled: !!a.busy,
					onChange: (e) => l("auto_clean", e)
				})
			})] }) : null] }),
			r.enabled ? /* @__PURE__ */ (0, $.jsxs)(H, {
				divided: !0,
				children: [
					/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:storageLimits.limitsHelp") }),
					u?.paused ? /* @__PURE__ */ (0, $.jsx)(P, { children: J("settings:storageLimits.pausedWithReasons", { reasons: kd(u).join(J("shell:format.semicolonSeparator")) }) }) : null,
					a.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: a.error }) : null
				]
			}) : a.error ? /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(P, { children: a.error }) }) : null,
			/* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
				type: "submit",
				...W(a.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	});
}
// src/react/settings/storage-settings.tsx
var jd = "/api/configuration/storage", Md = 1500, Nd = 36e5, Pd = 864e5, Fd = (e) => e instanceof qe && ar(e.body)?.target || G(e);
function Id(e) {
	if (e.free_bytes === null || e.total_bytes === null) return J("settings:shared.notFound");
	let t = J("settings:storageSpace.diskFreeOfTotal", {
		free: Ar(e.free_bytes),
		total: Ar(e.total_bytes)
	});
	return e.system_drive ? J("settings:storageSpace.systemDriveSuffix", { summary: t }) : t;
}
var Ld = (e) => e.cleanable && e.reclaimable > 0, Rd = (e) => ({
	...e,
	label: q(`storage.category.${e.key}.label`, e.label),
	description: q(`storage.category.${e.key}.description`, e.description),
	note: q(`storage.category.${e.key}.note`, e.note)
}), zd = (e) => [dr(e, "message"), ...(e.notes ?? []).map((t, n) => q(e.note_codes?.[n]?.code ?? "", t, e.note_codes?.[n]?.params))], Bd = (e) => ({
	text: dr(e, "text"),
	command: dr(e, "command")
});
function Vd({ job: e }) {
	let t = e.files || 0, n = e.expected_files || 0, r = {
		files: /* @__PURE__ */ (0, $.jsx)(Ke, { value: t }),
		size: /* @__PURE__ */ (0, $.jsx)(Ke, {
			value: e.bytes || 0,
			format: Ar
		})
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"aria-live": "polite",
		className: "flex flex-col gap-2",
		children: [n ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(cn, {
			label: J("settings:storageSpace.measureProgress"),
			value: Math.min(t, n * .99),
			max: n
		}), /* @__PURE__ */ (0, $.jsx)(L, { children: Qi("settings:storageSpace.measuringOfLast", {
			count: t,
			expected: n
		}, r) })] }) : /* @__PURE__ */ (0, $.jsx)(We, {
			kind: "radar",
			label: J("settings:storageSpace.measuringLabel")
		}), n ? null : /* @__PURE__ */ (0, $.jsx)(L, { children: Qi("settings:storageSpace.measuring", { count: t }, r) })]
	});
}
var Hd = /* @__PURE__ */ new Set([
	"follow_snapshots",
	"source_snapshots",
	"project_archives"
]);
function Ud({ category: e, selected: t, disabled: n, onToggle: r }) {
	let i = Ld(e), a = e.key === "follow_snapshots" || e.key === "project_archives", o = e.cleanable ? e.reclaimable > 0 ? J("settings:storageSpace.afterCleanup", { effect: e.note }) : J("settings:storageSpace.nothingToClean") : a ? e.note : J("settings:storageSpace.cannotClean", { reason: e.note });
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"data-category": e.key,
		tabIndex: -1,
		className: hr(fu, "items-start justify-start gap-3 scroll-mt-20 outline-none"),
		children: [
			e.cleanable ? /* @__PURE__ */ (0, $.jsx)(ot, {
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
							className: hr("size-2.5 shrink-0 rounded-xs", Sd[e.key] || "bg-text-tertiary")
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
						children: o
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex shrink-0 flex-col items-end gap-0.5 text-right",
				children: [/* @__PURE__ */ (0, $.jsx)(Ke, {
					value: e.bytes,
					format: Ar,
					className: "text-body-regular text-text-primary"
				}), i ? /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "text-caption-1-regular text-text-secondary",
					children: [
						J("settings:storageSpace.canFree"),
						" ",
						Ar(e.reclaimable)
					]
				}) : null]
			})
		]
	});
}
function Wd({ initial: e, receipt: t, active: n = !0 }) {
	let [r, i] = (0, Z.useState)(e), [a, o] = (0, Z.useState)(""), [s, c] = (0, Z.useState)(/* @__PURE__ */ new Set()), l = Y(), u = r.job.state !== "idle", d = (0, Z.useRef)(u), f = (0, Z.useRef)(!1), p = (0, Z.useRef)(null);
	(0, Z.useEffect)(() => {
		n && !f.current && (f.current = !0, e.usage || e.job.state !== "idle" || document.body.classList.contains("peach-guiding") || l.run("measure", (e) => U(`${jd}/measure`, {}, "POST", e), i));
	}, [
		n,
		e,
		l.run
	]), (0, Z.useEffect)(() => {
		if (!u) return;
		let e = new AbortController();
		return yi({
			signal: e.signal,
			everyMs: Md,
			limitMs: Nd,
			read: (e) => tr(jd, e),
			apply: i,
			done: (e) => e.job.state === "idle"
		}), () => e.abort();
	}, [u]), (0, Z.useEffect)(() => {
		u ? d.current = !0 : d.current && (d.current = !1, c(/* @__PURE__ */ new Set()), r.job.error || t(dr(r.job, "message") || J("settings:storageSpace.measured")));
	}, [u]);
	let m = () => void l.run("measure", (e) => U(`${jd}/measure`, {}, "POST", e), i), h = r.usage && {
		...r.usage,
		categories: r.usage.categories.map(Rd)
	}, g = h?.categories.filter(Ld) ?? [], _ = g.filter((e) => s.has(e.key)), v = (e, t) => {
		if (!e.length) return;
		let n = e.reduce((e, t) => e + t.reclaimable, 0);
		pr({
			title: t,
			body: J("settings:storageSpace.cleanBody", {
				size: Ar(n),
				items: ai(e.map((e) => J("settings:storageSpace.cleanItem", {
					label: e.label,
					size: Ar(e.reclaimable),
					effect: e.note
				})))
			}),
			confirmLabel: J("settings:storageSpace.cleanSize", { size: Ar(n) }),
			holdToConfirm: !0,
			danger: e.some((e) => e.key === "backups"),
			onConfirm: async () => i(await U(`${jd}/clean`, { categories: e.map((e) => e.key) }))
		});
	}, y = () => void l.run("relocate", async (e) => {
		let t = await _i(r.data_root, (t) => U(Zt, t, "POST", e), "data");
		if (!t) return;
		let n = r.usage ? Ar(r.usage.total_bytes) : "";
		await pr({
			title: J("settings:storageSpace.moveDataDirectory"),
			body: J("settings:storageSpace.moveConfirm", {
				size: n,
				from: r.data_root,
				to: t
			}),
			confirmLabel: J("settings:storageSpace.moveDataDirectory"),
			onConfirm: async () => {
				try {
					o(Vi(await U(`${jd}/relocate`, { target: t })));
				} catch (e) {
					throw Error(Fd(e));
				}
			}
		});
	}, () => void 0), b = r.relocation.last, x = b && (b.state === "error" || (b.notes?.length ?? 0) > 0 || Date.now() - b.finished_at * 1e3 < Pd), S = h?.categories.find((e) => e.key === r.job.category)?.label, C = a || (r.job.state === "cleaning" ? J("settings:storageSpace.cleaningCategory", { category: S || "" }) : r.job.state === "measuring" ? J("settings:storageSpace.measuringStatus") : _.length ? J("settings:storageSpace.selectedSummary", {
		count: _.length,
		size: Ar(_.reduce((e, t) => e + t.reclaimable, 0))
	}) : h ? J("settings:storageSpace.measuredAt", { time: (/* @__PURE__ */ new Date(h.measured_at * 1e3)).toLocaleString(Zr) }) : ""), w = u || !!a, T = (e) => {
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
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)(B, {
		id: "storageSettings",
		guide: "storage",
		title: J("settings:diskUsage.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(kt, { children: [/* @__PURE__ */ (0, $.jsx)(F, {
				term: J("settings:shared.dataDirectory"),
				children: /* @__PURE__ */ (0, $.jsx)(nn, {
					path: r.data_root,
					className: "text-body-regular text-text-primary",
					onRevealed: t
				})
			}), /* @__PURE__ */ (0, $.jsx)(F, {
				term: J("settings:diskUsage.disk"),
				children: Id(r)
			})] }),
			/* @__PURE__ */ (0, $.jsxs)(H, {
				divided: !0,
				children: [
					r.job.state === "measuring" ? /* @__PURE__ */ (0, $.jsx)(Vd, { job: r.job }) : null,
					h?.capacity_error ? /* @__PURE__ */ (0, $.jsxs)(P, { children: [J("settings:storageSpace.capacityIncomplete"), h.capacity_error] }) : null,
					h?.allocated_bytes == null ? null : /* @__PURE__ */ (0, $.jsxs)(L, { children: [
						J("settings:storageSpace.allocatedOnDisk"),
						" ",
						Ar(h.allocated_bytes)
					] }),
					h ? /* @__PURE__ */ (0, $.jsxs)("div", {
						"data-storage-result": "",
						className: sr({
							variant: "outlined",
							padding: "none",
							className: "flex flex-col"
						}),
						children: [/* @__PURE__ */ (0, $.jsx)("div", {
							className: "border-b border-separator-border p-4",
							children: /* @__PURE__ */ (0, $.jsx)(Td, {
								storage: h ? {
									...r,
									usage: h
								} : r,
								onPick: T
							})
						}), /* @__PURE__ */ (0, $.jsx)("div", {
							ref: p,
							className: "flex flex-col pl-4",
							children: h.categories.filter((e) => e.files > 0 || !Hd.has(e.key)).map((e) => /* @__PURE__ */ (0, $.jsx)(Ud, {
								category: e,
								selected: s.has(e.key),
								disabled: w,
								onToggle: E(e.key)
							}, e.key))
						})]
					}) : r.job.state === "measuring" ? null : /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:diskUsage.emptyHelp") }),
					r.relocation.available ? null : /* @__PURE__ */ (0, $.jsx)(L, { children: dr(r.relocation, "message") }),
					!r.relocation.available && r.relocation.steps?.length ? /* @__PURE__ */ (0, $.jsxs)(St, {
						summary: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": "settings.storageSpace.moveOnHost",
							children: J("settings:storageSpace.moveOnHost")
						}),
						children: [/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:storageSpace.containerPanel") }), /* @__PURE__ */ (0, $.jsx)(dt, {
							label: J("settings:storageSpace.moveOnHost"),
							steps: r.relocation.steps.map(Bd)
						})]
					}) : null,
					r.job.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: dr(r.job, "message") }) : null,
					l.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: l.error }) : null,
					x && b ? b.state === "error" ? /* @__PURE__ */ (0, $.jsx)(P, { children: zd(b).join(J("shell:format.semicolonSeparator")) }) : /* @__PURE__ */ (0, $.jsx)(L, { children: zd(b).join(J("shell:format.semicolonSeparator")) }) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(I, {
				status: C ? /* @__PURE__ */ (0, $.jsx)("p", {
					role: a ? "status" : void 0,
					children: C
				}) : null,
				children: [
					h ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(N, {
						variant: "secondary",
						disabled: w || !_.length,
						...W(r.job.state === "cleaning" && _.length > 0),
						onClick: () => v(_, J("settings:storageSpace.cleanSelectedTitle")),
						children: J("settings:storageSpace.cleanSelected")
					}), /* @__PURE__ */ (0, $.jsx)(N, {
						variant: "secondary",
						disabled: w || !g.length,
						onClick: () => v(g, J("settings:storageSpace.cleanAllTitle")),
						children: J("settings:storageSpace.cleanAll")
					})] }) : null,
					r.relocation.available ? /* @__PURE__ */ (0, $.jsx)(N, {
						variant: "secondary",
						disabled: w || !h,
						onClick: y,
						...W(l.busy === "relocate"),
						children: J("settings:diskUsage.changeLocation")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(N, {
						disabled: !!a || r.job.state === "cleaning",
						onClick: m,
						...W(l.busy === "measure" || r.job.state === "measuring"),
						children: J(h ? "settings:diskUsage.measureAgain" : "settings:diskUsage.measure")
					})
				]
			})
		]
	}), r.budget ? /* @__PURE__ */ (0, $.jsx)(Ad, {
		initial: r.budget,
		after: i,
		receipt: t
	}) : null] });
}
// src/react/settings/upgrade-repairs.tsx
var Gd = {
	pending: J("settings:upgradeRepairs.pending"),
	running: J("settings:upgradeRepairs.repairing"),
	failed: J("settings:repairCenter.needsRetry"),
	deferred: J("settings:repairCenter.deferred"),
	review: J("settings:upgradeRepairs.needsReview"),
	complete: J("settings:shared.completed"),
	unavailable: J("settings:upgradeRepairs.unavailable")
}, Kd = (e) => Qi("settings:upgradeRepairs.itemCount", { count: e }, { value: /* @__PURE__ */ (0, $.jsx)(Ke, { value: e }) });
function qd({ lastCapacityCheckPassed: e = !1 } = {}) {
	let { snapshot: t } = ra(), [n, r] = (0, Z.useState)(null), i = Y();
	(0, Z.useEffect)(() => r(null), [t]);
	let a = n ?? t?.repairs, o = a?.state || "pending", s = a?.message_code === "labels.upgradeRepairs.mediaPaused" && e, c = a?.items.reduce((e, t) => e + (t.pending || 0), 0) || 0, l = a?.items.reduce((e, t) => e + (t.failed || 0), 0) || 0, u = a?.items.reduce((e, t) => e + (t.deferred || 0), 0) || 0, d = a?.items.reduce((e, t) => e + (t.review_count || 0), 0) || 0;
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "upgradeRepairs",
		title: J("settings:upgradeRepairs.title"),
		aside: /* @__PURE__ */ (0, $.jsx)(Vn, {
			tone: o === "failed" ? "error" : o === "running" ? "progress" : o === "review" ? "warning" : o === "complete" ? "success" : "neutral",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": `upgradeRepairs.${o}.status`,
				children: Gd[o] || J("settings:shared.notFound")
			}, o)
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(kt, { children: [
				/* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:upgradeRepairs.toDo"),
					children: /* @__PURE__ */ (0, $.jsx)("span", { children: Kd(c) })
				}),
				/* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:shared.failed"),
					children: /* @__PURE__ */ (0, $.jsx)("span", { children: Kd(l) })
				}),
				u ? /* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:upgradeRepairs.deferred"),
					children: /* @__PURE__ */ (0, $.jsx)("span", { children: Kd(u) })
				}) : null,
				/* @__PURE__ */ (0, $.jsx)(F, {
					term: J("settings:upgradeRepairs.toReview"),
					children: /* @__PURE__ */ (0, $.jsx)("span", { children: Kd(d) })
				})
			] }),
			s && !i.error ? /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:upgradeRepairs.capacityReady") }) }) : a?.message || i.error ? /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(P, { children: i.error || dr(a, "message") }) }) : null,
			o === "running" ? /* @__PURE__ */ (0, $.jsxs)(H, { children: [/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:upgradeRepairs.runningHelp") }), /* @__PURE__ */ (0, $.jsx)(Gn, {})] }) : null,
			o === "deferred" ? /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:upgradeRepairs.deferredHelp") }) }) : null,
			/* @__PURE__ */ (0, $.jsxs)(I, {
				status: d ? /* @__PURE__ */ (0, $.jsx)(Ot, {
					href: "/api/configuration/upgrade-repairs/review",
					children: J("settings:upgradeRepairs.downloadReviewLog")
				}) : null,
				children: [/* @__PURE__ */ (0, $.jsx)(Ut, {
					href: fn,
					size: "small",
					trailingIcon: Jr,
					children: J("settings:upgradeRepairs.repairCenterLink")
				}), /* @__PURE__ */ (0, $.jsx)(N, {
					size: "small",
					variant: "secondary",
					disabled: !a?.available || o === "running" || !!i.busy || !l && o !== "failed",
					onClick: () => void i.run("retry", (e) => U("/api/configuration/upgrade-repairs/retry", {}, "POST", e), (e) => {
						r(e), cr();
					}),
					children: J("settings:upgradeRepairs.retryFailed")
				})]
			})
		]
	});
}
// src/react/settings/maintenance-settings.tsx
var Jd = [
	["6", J("settings:automaticUpdates.every6Hours")],
	["24", J("settings:automaticUpdates.daily")],
	["168", J("settings:automaticUpdates.weekly")]
];
function Yd({ entry: e, children: t }) {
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
function Xd({ data: e, receipt: t, reopenTutorial: n, active: r }) {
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
	return /* @__PURE__ */ (0, $.jsxs)(Cn, {
		inline: !0,
		label: J("settings:configurationPage.contents"),
		entries: c,
		children: [
			/* @__PURE__ */ (0, $.jsxs)(Yd, {
				entry: i,
				children: [
					e.updates ? /* @__PURE__ */ (0, $.jsx)(Pu, {
						initial: e.updates,
						initialJob: e.update_job
					}) : null,
					e.automatic_updates?.available ? /* @__PURE__ */ (0, $.jsx)(Qd, {
						initial: e.automatic_updates,
						receipt: t
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(qd, { lastCapacityCheckPassed: e.storage?.budget?.last_check?.paused === !1 })
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(Yd, {
				entry: a,
				children: [
					e.startup_supported ?? e.startup?.available ? /* @__PURE__ */ (0, $.jsx)(tu, {
						active: r,
						initial: e.startup,
						receipt: t
					}) : null,
					e.storage ? /* @__PURE__ */ (0, $.jsx)(bu, { receipt: t }) : null,
					e.storage ? /* @__PURE__ */ (0, $.jsx)(Wd, {
						initial: e.storage,
						receipt: t,
						active: r
					}) : null,
					/* @__PURE__ */ (0, $.jsx)($d, {
						facts: e.facts,
						receipt: t
					}),
					/* @__PURE__ */ (0, $.jsx)(Zd, {
						receipt: t,
						reopenTutorial: n
					})
				]
			}),
			e.storage ? /* @__PURE__ */ (0, $.jsxs)(Yd, {
				entry: o,
				children: [/* @__PURE__ */ (0, $.jsx)(lu, { receipt: t }), /* @__PURE__ */ (0, $.jsx)(Bu, { receipt: t })]
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(Yd, {
				entry: s,
				children: [e.remote_reporting ? /* @__PURE__ */ (0, $.jsx)(B, {
					guide: "diagnostics-reporting",
					title: J("settings:dataSharing.diagnosticsTitle"),
					children: /* @__PURE__ */ (0, $.jsx)(td, {
						initial: e.remote_reporting,
						receipt: t
					})
				}) : null, /* @__PURE__ */ (0, $.jsx)(B, {
					id: "librarySharing",
					guide: "reporting",
					title: J("settings:dataSharing.communityTitle"),
					children: /* @__PURE__ */ (0, $.jsx)($u, {
						active: r,
						receipt: t
					})
				})]
			}),
			e.uninstall ? /* @__PURE__ */ (0, $.jsx)(ef, {
				uninstall: e.uninstall,
				receipt: t
			}) : null
		]
	});
}
function Zd({ reopenTutorial: e }) {
	return /* @__PURE__ */ (0, $.jsx)("section", {
		"aria-label": J("settings:tour.guidedTour"),
		className: "w-full",
		children: /* @__PURE__ */ (0, $.jsx)(Fn, { children: /* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(V, {
			label: J("settings:tour.guidedTour"),
			description: J("settings:tour.reopenDescription"),
			children: /* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				onClick: () => void e(),
				children: J("settings:tour.reopen")
			})
		}) }) })
	});
}
function Qd({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e.mode), [i, a] = (0, Z.useState)(e.interval_hours), o = Y(e.error ? dr(e, "error") : e.error), s = (r) => {
		r.preventDefault(), e.available && o.run("save", (e) => U("/api/configuration/automatic-updates", {
			mode: n,
			interval_hours: i
		}, "POST", e), () => t(J("settings:shared.settingsSaved")));
	}, c = J(e.available ? "settings:autoUpdate.autoCheckHelp" : "settings:automaticUpdates.needsTray");
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "automaticUpdates",
		guide: "automatic-updates",
		title: J("settings:autoUpdate.title"),
		onSubmit: s,
		children: [
			/* @__PURE__ */ (0, $.jsxs)(mn, { children: [
				/* @__PURE__ */ (0, $.jsx)(V, {
					label: J("settings:autoUpdate.autoCheck"),
					description: c,
					children: /* @__PURE__ */ (0, $.jsx)(Hn, {
						"aria-label": J("settings:autoUpdate.autoCheck"),
						isSelected: n !== "off",
						isDisabled: !e.available,
						onChange: (e) => r(e ? "check" : "off")
					})
				}),
				/* @__PURE__ */ (0, $.jsx)(V, {
					label: J("settings:autoUpdate.frequency"),
					children: /* @__PURE__ */ (0, $.jsx)(kn, {
						"aria-label": J("settings:autoUpdate.frequency"),
						selectedKey: String(i),
						isDisabled: !e.available || n === "off",
						onSelectionChange: (e) => {
							e !== null && a(Number(e));
						},
						children: Jd.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(jn, {
							id: e,
							children: t
						}, e))
					})
				}),
				e.download_available ? /* @__PURE__ */ (0, $.jsx)(V, {
					label: J("settings:autoUpdate.autoDownload"),
					description: J("settings:autoUpdate.autoDownloadHelp"),
					children: /* @__PURE__ */ (0, $.jsx)(Hn, {
						"aria-label": J("settings:autoUpdate.autoDownload"),
						isSelected: n === "download",
						isDisabled: !e.available || !e.download_available || n === "off",
						onChange: (e) => r(e ? "download" : "check")
					})
				}) : null
			] }),
			o.error ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(P, { children: o.error })
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
				type: "submit",
				disabled: !e.available,
				...W(o.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	});
}
function $d({ facts: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(null), i = n ?? e, a = Y(), o = (e) => void a.run(e, (t) => U("/api/configuration/media-tools", { tool: e }, "POST", t), (e) => {
		r(e.facts.map(li)), t(Vi(e) || e.message);
	});
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "facts",
		title: J("settings:runtimeInfo.title"),
		children: [/* @__PURE__ */ (0, $.jsx)(kt, { children: i.map(({ term: e, value: t, install_tool: n, download_url: r, download_label: i }) => /* @__PURE__ */ (0, $.jsx)(F, {
			term: e,
			children: n ? /* @__PURE__ */ (0, $.jsxs)("span", {
				className: "flex min-w-0 items-center gap-3",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					className: "min-w-0",
					children: t
				}), /* @__PURE__ */ (0, $.jsx)(N, {
					size: "small",
					className: "shrink-0",
					onClick: () => o(n),
					...W(a.busy === n),
					children: J("settings:shared.install")
				})]
			}) : /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [t, r ? /* @__PURE__ */ (0, $.jsx)(Ot, {
				href: r,
				children: i
			}) : null] })
		}, e)) }), a.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: a.error }) : null]
	});
}
function ef({ uninstall: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(""), i = async (e) => {
		let t = await U("/api/configuration/uninstall", {
			delete_data: e,
			confirmation: "uninstall-peach"
		});
		r(Vi(t) || t.message);
	}, a = () => void pr({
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
	}), o = n || dr(e, "message");
	if (!e.available) return /* @__PURE__ */ (0, $.jsx)(B, {
		id: "uninstallPeach",
		guide: "uninstall",
		title: J("settings:uninstall.title"),
		children: /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(L, { children: o }) })
	});
	let s = [.../* @__PURE__ */ new Set([e.data_root, ...e.directories])];
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "uninstallPeach",
		guide: "uninstall",
		title: J("settings:uninstall.title"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:uninstall.help") }) }),
			/* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(St, {
					summary: J("settings:shared.dataDirectory"),
					children: s.map((e) => /* @__PURE__ */ (0, $.jsx)(nn, {
						path: e,
						className: "text-body-2-regular text-text-secondary",
						onRevealed: t
					}, e))
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(I, {
				status: o ? /* @__PURE__ */ (0, $.jsx)("p", {
					role: n ? "status" : void 0,
					children: o
				}) : null,
				children: /* @__PURE__ */ (0, $.jsx)(N, {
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
var tf = 8e3, nf = "^\\+{3}\\s*(?<code>FC2-PPV-\\d+)\n\\[(?<code>[A-Z]+-\\d+)\\]";
function rf({ receipt: e }) {
	let t = X({
		queryKey: bn,
		queryFn: ({ signal: e }) => wr(e)
	}), [n, r] = (0, Z.useState)(null), i = Y(), a = n ?? (t.data?.codePatterns ?? []).join("\n"), o = i.error || (t.error ? G(t.error) : "");
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "codes",
		title: J("settings:codePatterns.title"),
		onSubmit: (t) => {
			t.preventDefault();
			let n = a.split("\n").map((e) => e.trim()).filter(Boolean);
			i.run("save", (e) => U(xn, { codePatterns: n }, "POST", e), (t) => {
				Si.setQueryData(bn, t), r(null), e(J("settings:shared.settingsSaved"));
			});
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:codePatterns.help") }), /* @__PURE__ */ (0, $.jsx)(Jn, {
			id: "codePatternSetting",
			"aria-label": J("settings:codePatterns.title"),
			rows: 3,
			autoResize: !0,
			maxRows: 12,
			spellCheck: "false",
			autoComplete: "off",
			placeholder: nf,
			value: a,
			isDisabled: !t.data,
			isInvalid: !!o,
			hint: o || void 0,
			onChange: r
		})] }), /* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
			type: "submit",
			...W(i.busy === "save"),
			children: J("settings:shared.saveSettings")
		}) })]
	});
}
// src/react/settings/service-preferences.tsx
var af = [
	["off", J("settings:timelineThumbnails.off")],
	["precise", J("settings:timelineThumbnails.precise")],
	["coarse", J("settings:timelineThumbnails.coarse")]
], of = [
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
function sf({ receipt: e }) {
	let t = X({
		queryKey: bn,
		queryFn: ({ signal: e }) => wr(e)
	}), n = va(), r = n.error || t.error, i = !t.data || n.isPending;
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:taskSpeed.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(mn, { children: [/* @__PURE__ */ (0, $.jsx)(V, {
			label: J("settings:taskSpeed.defaultSpeed"),
			description: J("settings:taskSpeed.defaultSpeedHelp"),
			children: /* @__PURE__ */ (0, $.jsx)(sn, {
				value: t.data?.taskSpeedMode || "standard",
				busy: i,
				onChange: (t) => n.mutate({ taskSpeedMode: t }, { onSuccess: () => e(J("settings:taskSpeed.saved")) })
			})
		}), of.map((r) => /* @__PURE__ */ (0, $.jsx)(V, {
			label: r.label(),
			description: r.help(),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: `${r.key}Setting`,
				className: "shrink-0",
				children: /* @__PURE__ */ (0, $.jsx)(kn, {
					"aria-label": r.label(),
					selectedKey: String(t.data?.[r.key] ?? r.fallback),
					isDisabled: i,
					onSelectionChange: (t) => {
						t !== null && n.mutate({ [r.key]: Number(t) }, { onSuccess: () => e(J("settings:sourceBudget.saved")) });
					},
					children: r.choices.map((e) => /* @__PURE__ */ (0, $.jsx)(jn, {
						id: String(e),
						children: r.option(e)
					}, e))
				})
			})
		}, r.key))] }), r ? /* @__PURE__ */ (0, $.jsx)(H, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(P, { children: G(r) })
		}) : null]
	});
}
function cf({ epoch: e = 0, disabled: t = !1 }) {
	let n = X({
		queryKey: Un,
		queryFn: ({ signal: e }) => Er(e),
		refetchOnMount: "always"
	}), r = ya(), i = r.reset;
	(0, Z.useEffect)(() => {
		i();
	}, [e, i]);
	let a = n.data, o = r.error || n.error;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(V, {
			label: J("settings:videoPreviews.timeline"),
			description: J("settings:videoPreviews.timelineHelp"),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: "videoThumbnailSetting",
				children: /* @__PURE__ */ (0, $.jsx)(kn, {
					"aria-label": J("settings:timelineThumbnails.interval"),
					selectedKey: a?.mode || "off",
					isDisabled: t || !a || n.isFetching || r.isPending,
					onSelectionChange: (e) => {
						e !== null && r.mutate(String(e));
					},
					children: af.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(jn, {
						id: e,
						children: t
					}, e))
				})
			})
		}) }),
		r.isPending || a?.status === "running" ? /* @__PURE__ */ (0, $.jsxs)(H, {
			divided: !0,
			children: [r.isPending ? /* @__PURE__ */ (0, $.jsx)(Kn, {
				embedded: !0,
				kind: "gather",
				label: J("settings:shared.saving")
			}) : /* @__PURE__ */ (0, $.jsx)(Kn, {
				embedded: !0,
				kind: $n("timeline-thumbnails"),
				label: J("settings:timelineThumbnails.generating")
			}), r.isPending ? null : /* @__PURE__ */ (0, $.jsx)(Gn, {})]
		}) : null,
		o ? /* @__PURE__ */ (0, $.jsx)(H, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(P, { children: G(o) })
		}) : null
	] });
}
function lf() {
	return /* @__PURE__ */ (0, $.jsx)(B, {
		guide: "follow-options",
		title: J("settings:followFetch.title"),
		children: /* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(df, { kind: "feed" }) })
	});
}
var uf = { feed: {
	id: "feedScheduleSetting",
	label: () => J("settings:followFetch.feedSchedule"),
	help: () => J("settings:followSchedule.feedScheduleHelp"),
	input: () => J("settings:followSchedule.feedScheduleInterval"),
	running: () => J("settings:followSchedule.fetchingFeeds"),
	activity: "feed-check",
	failure: () => J("settings:followSchedule.lastFetchFailed")
} };
function df({ kind: e }) {
	let t = uf[e], { key: n, fetch: r } = hn[e], i = X({
		queryKey: n,
		queryFn: ({ signal: e }) => r(e),
		refetchOnMount: "always",
		refetchInterval: Ni
	}), a = _a(e), o = i.data, [s, c] = (0, Z.useState)("toggle"), [l, u] = (0, Z.useState)(0), d = a.error || i.error, f = o && !o.available ? J("settings:followSchedule.primaryOnly") : t.help();
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(V, {
			label: t.label(),
			description: f,
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: t.id,
				className: "flex min-h-9 shrink-0 flex-wrap items-center justify-end gap-2",
				children: /* @__PURE__ */ (0, $.jsx)(Xt, {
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
		o?.running ? /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(Kn, {
			embedded: !0,
			kind: $n(t.activity),
			label: t.running()
		}) }) : null,
		/* @__PURE__ */ (0, $.jsx)(ff, {
			kind: e,
			status: o,
			title: t.failure()
		}),
		d ? /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(P, { children: G(d) }) }) : null
	] });
}
function ff({ kind: e, status: t, title: n }) {
	let r = ga(e);
	if (!t?.enabled || t.running || !t.last_error) return null;
	let i = t.consecutive_failures ?? 0, a = fi(t.next_run_at), o = [i > 1 ? J("settings:followSchedule.consecutiveFailures", { count: i }) : "", a ? J("settings:followSchedule.nextRun", { time: a }) : ""].filter(Boolean).join(J("shell:format.clauseSeparator")), s = [
		t.last_error,
		o,
		r.error ? J("settings:followSchedule.retryFailed", { error: G(r.error) }) : ""
	].filter(Boolean).join("\n");
	return /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(z, {
		tone: "error",
		title: n,
		action: /* @__PURE__ */ (0, $.jsx)(N, {
			variant: "secondary",
			size: "small",
			disabled: !t.available,
			...W(r.isPending),
			onClick: () => r.mutate(),
			children: J("settings:shared.retryNow")
		}),
		children: s
	}) });
}
// src/react/settings/media-processing-settings.tsx
function pf({ receipt: e }) {
	let t = X({
		queryKey: Gt,
		queryFn: ({ signal: e }) => Cr(e)
	}), n = Y(), r = n.error || (t.error ? G(t.error) : ""), i = !t.data || t.isFetching || !!n.busy;
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "preview",
		title: J("settings:videoPreviews.title"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:videoPreviews.generate"),
				description: J("settings:videoPreviews.generateHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(Hn, {
					"aria-label": J("settings:videoPreviews.generate"),
					isSelected: !!t.data && !t.data.metadata_only,
					isDisabled: i,
					onChange: (t) => void n.run("save", (e) => U(Kt, { metadata_only: !t }, "POST", e), (t) => {
						Si.setQueryData(Gt, t), Si.invalidateQueries({ queryKey: Un }), Si.invalidateQueries({ queryKey: Lt }), e(t.metadata_only ? J("settings:videoPreview.turnedOff") : J("settings:videoPreview.turnedOn"));
					})
				})
			}) }),
			/* @__PURE__ */ (0, $.jsx)(cf, { disabled: !t.data || t.data.metadata_only || !!n.busy }),
			/* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:videoPreviews.decoder"),
				description: J("settings:videoPreviews.decoderHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "previewAccelerationSetting",
					children: /* @__PURE__ */ (0, $.jsxs)(On, {
						"aria-label": J("settings:videoPreviews.decoder"),
						selectedKey: t.data?.preview_acceleration || "auto",
						isDisabled: i || !!t.data?.metadata_only,
						onSelectionChange: (t) => {
							t !== null && n.run("preview_acceleration", (e) => U(Kt, { preview_acceleration: String(t) }, "POST", e), (t) => {
								Si.setQueryData(Gt, t), e(J("settings:videoPreview.decodingSaved"));
							});
						},
						children: [/* @__PURE__ */ (0, $.jsx)(An, {
							id: "auto",
							glyph: Gr,
							children: J("settings:videoProcessing.autoHardwareFirst")
						}), /* @__PURE__ */ (0, $.jsx)(An, {
							id: "software",
							glyph: Yi,
							children: J("settings:videoPreview.softwareDecoding")
						})]
					})
				})
			}) }),
			n.busy ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(Kn, {
					embedded: !0,
					kind: "gather",
					label: J("settings:shared.saving")
				})
			}) : null,
			r ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(P, { children: r })
			}) : null
		]
	});
}
var mf = [
	0,
	1080,
	720,
	480
];
function hf({ receipt: e }) {
	let t = X({
		queryKey: Gt,
		queryFn: ({ signal: e }) => Cr(e)
	}), n = Y(), r = n.error || (t.error ? G(t.error) : ""), i = !t.data || t.isFetching || !!n.busy;
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "transcode",
		title: J("settings:transcoding.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(mn, { children: [/* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:transcoding.mode"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "playbackAccelerationSetting",
					children: /* @__PURE__ */ (0, $.jsxs)(On, {
						"aria-label": J("settings:transcoding.mode"),
						selectedKey: t.data?.playback_acceleration || "auto",
						isDisabled: i,
						onSelectionChange: (t) => {
							t !== null && n.run("playback_acceleration", (e) => U(Kt, { playback_acceleration: String(t) }, "POST", e), (t) => {
								Si.setQueryData(Gt, t), e(J("settings:playbackTranscode.saved"));
							});
						},
						children: [/* @__PURE__ */ (0, $.jsx)(An, {
							id: "auto",
							glyph: Gr,
							children: J("settings:videoProcessing.autoHardwareFirst")
						}), /* @__PURE__ */ (0, $.jsx)(An, {
							id: "software",
							glyph: Yi,
							children: J("settings:playbackTranscode.software")
						})]
					})
				})
			}), /* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:transcoding.quality"),
				description: J("settings:transcoding.qualityHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "playbackQualitySetting",
					children: /* @__PURE__ */ (0, $.jsx)(On, {
						"aria-label": J("settings:transcoding.quality"),
						selectedKey: String(t.data?.playback_max_height ?? 0),
						isDisabled: i,
						onSelectionChange: (t) => {
							t !== null && n.run("playback_max_height", (e) => U(Kt, { playback_max_height: Number(t) }, "POST", e), (t) => {
								Si.setQueryData(Gt, t), e(J("settings:playbackTranscode.qualitySaved"));
							});
						},
						children: mf.map((e) => /* @__PURE__ */ (0, $.jsx)(An, {
							id: String(e),
							children: e ? J("settings:transcoding.qualityHeight", { height: e }) : J("settings:transcoding.original")
						}, e))
					})
				})
			})] }),
			n.busy ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(Kn, {
					embedded: !0,
					kind: "gather",
					label: J("settings:shared.saving")
				})
			}) : null,
			r ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(P, { children: r })
			}) : null
		]
	});
}
// src/react/settings/library-icon-picker.tsx
var gf = [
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
function _f(e) {
	let t = e === "local" ? "" : qt[e];
	return t ? [t, J("settings:libraryIcons.auto")] : ["hard-drive", J("settings:libraryIcons.default")];
}
var vf = "auto";
function yf({ value: e, label: t, kind: n = "local", onChange: r }) {
	let i = (0, Z.useRef)(null), [a, o] = (0, Z.useState)(!1), [s, c] = (0, Z.useState)(e), [l, u] = _f(n);
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(N, {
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
			children: [/* @__PURE__ */ (0, $.jsx)(Bn, { mark: e || l }), ((e) => e && gf.find(([t]) => t === e)?.[1] || u)(e)]
		})
	}), /* @__PURE__ */ (0, $.jsx)(O, {
		triggerRef: i,
		isOpen: a,
		onOpenChange: o,
		placement: "bottom start",
		offset: 4,
		className: Jt,
		children: /* @__PURE__ */ (0, $.jsxs)(Ie, {
			"aria-label": J("settings:libraryIcons.dialogLabel", { label: t }),
			className: "flex w-72 flex-col gap-3 outline-none",
			children: [
				/* @__PURE__ */ (0, $.jsx)(h, {
					slot: "title",
					className: "px-1 text-body-medium text-text-primary",
					children: J("settings:libraryIcons.title")
				}),
				/* @__PURE__ */ (0, $.jsx)(Re, {
					"aria-label": J("settings:libraryIcons.choices"),
					value: s || vf,
					onChange: (e) => c(e === vf ? "" : e),
					className: "inline-grid grid-cols-7 gap-1",
					children: gf.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(ze, {
						value: e || vf,
						"aria-label": e ? t : u,
						className: "flex h-10 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary outline-none hover:bg-dropdown-item-hover-background focus-visible:ring-2 focus-visible:ring-border-focus-ring data-selected:bg-dropdown-item-hover-background data-selected:text-text-primary",
						children: /* @__PURE__ */ (0, $.jsx)(Bn, { mark: e || l })
					}, e || vf))
				}),
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex justify-end gap-2 border-t border-separator-border pt-2.5",
					children: [/* @__PURE__ */ (0, $.jsx)(N, {
						variant: "secondary",
						onClick: () => o(!1),
						children: J("settings:shared.cancel")
					}), /* @__PURE__ */ (0, $.jsx)(N, {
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
var bf = [
	["probe", J("settings:libraryPolicy.stepProbe")],
	["metadata", J("settings:libraryPolicy.stepMetadata")],
	["cover", J("settings:libraryPolicy.stepCovers")],
	["people", J("settings:libraryPolicy.stepAvatars")],
	["preview", J("settings:libraryPolicy.stepContactSheet")]
], xf = [
	"probe",
	"metadata",
	"cover",
	"people",
	"preview"
], Sf = [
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
function Cf() {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"data-policy-legend": "",
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ (0, $.jsx)(L, { children: tn }), /* @__PURE__ */ (0, $.jsxs)(St, {
			summary: J("settings:libraryPolicy.compare"),
			children: [/* @__PURE__ */ (0, $.jsx)("div", {
				"data-static-table": "",
				className: "mt-1 w-full max-w-140 overflow-x-auto",
				children: /* @__PURE__ */ (0, $.jsxs)("table", {
					"data-policy-matrix": "",
					className: "bui-table min-w-96",
					children: [/* @__PURE__ */ (0, $.jsx)("thead", { children: /* @__PURE__ */ (0, $.jsxs)("tr", { children: [/* @__PURE__ */ (0, $.jsx)("th", {
						scope: "col",
						children: /* @__PURE__ */ (0, $.jsx)(Me, { children: J("settings:libraryPolicy.step") })
					}), Qt.map((e) => /* @__PURE__ */ (0, $.jsx)("th", {
						scope: "col",
						children: e
					}, e))] }) }), /* @__PURE__ */ (0, $.jsx)("tbody", { children: en.map(([e, ...t]) => /* @__PURE__ */ (0, $.jsxs)("tr", { children: [/* @__PURE__ */ (0, $.jsx)("th", {
						scope: "row",
						children: e
					}), t.map((e, t) => /* @__PURE__ */ (0, $.jsx)("td", { children: e === "✓" ? /* @__PURE__ */ (0, $.jsx)("span", {
						"aria-label": J("settings:libraryPolicy.included"),
						children: "✓"
					}) : e === "—" ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "text-text-tertiary",
						"aria-label": J("settings:libraryPolicy.notIncluded"),
						children: "—"
					}) : e }, Qt[t]))] }, e)) })]
				})
			}), /* @__PURE__ */ (0, $.jsx)(L, { children: $t })]
		})]
	});
}
function wf({ name: e, value: t, onChange: n }) {
	return /* @__PURE__ */ (0, $.jsx)(On, {
		"data-guide-target": "library-policy",
		className: "w-full",
		"aria-label": J("settings:libraryPolicy.modeLabel", { name: e }),
		selectedKey: t,
		prefix: J("settings:libraryPolicy.mode"),
		renderValue: /* @__PURE__ */ (0, $.jsx)("span", {
			className: "truncate",
			children: Sf.find(([e]) => e === t)?.[1]
		}),
		onSelectionChange: (e) => n(String(e)),
		children: Sf.map(([e, t, n]) => /* @__PURE__ */ (0, $.jsx)(An, {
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
function Tf({ name: e, value: t, onChange: n, previewsOff: r = !1 }) {
	return /* @__PURE__ */ (0, $.jsxs)(St, {
		defaultOpen: !0,
		summary: J("settings:libraryPolicy.stepsSummary", {
			name: e,
			selected: t.length,
			total: bf.length
		}),
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			className: "flex flex-wrap gap-x-6 gap-y-2",
			role: "group",
			"aria-label": J("settings:libraryPolicy.stepsLabel", { name: e }),
			children: bf.map(([e, i]) => /* @__PURE__ */ (0, $.jsx)(ot, {
				isSelected: t.includes(e),
				isDisabled: r && e === "preview",
				onChange: (r) => n(r ? [...t, e] : t.filter((t) => t !== e)),
				children: i
			}, e))
		}), r ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:libraryPolicy.previewsOff") }) : null]
	});
}
function Ef({ id: e, name: t, value: n, onChange: r }) {
	let i = (0, Z.useRef)(null), [a, o] = (0, Z.useState)(!1), s = Be.find(([e]) => e === n)?.[1] || J("settings:libraryColor.none"), c = (t) => {
		r(t), bi(e, t), o(!1);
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
	}), /* @__PURE__ */ (0, $.jsx)(se, {
		getContainer: () => hi(i.current),
		children: /* @__PURE__ */ (0, $.jsx)(O, {
			triggerRef: i,
			isOpen: a,
			onOpenChange: o,
			placement: "bottom start",
			offset: 8,
			containerPadding: 12,
			className: Jt,
			children: /* @__PURE__ */ (0, $.jsxs)(Ie, {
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
					}), Be.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)("button", {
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
var Df = "/api/configuration/push-discovery";
function Of({ label: e, help: t, status: n, children: r }) {
	return /* @__PURE__ */ (0, $.jsx)(pu, {
		label: e,
		description: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("span", { children: t }), n ? /* @__PURE__ */ (0, $.jsx)("span", {
			className: "block",
			children: n
		}) : null] }),
		children: r
	});
}
function kf({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e), [i, a] = (0, Z.useState)(""), o = Y(), [s, c] = (0, Z.useState)(e), l = (e, n) => {
		r(e), c(e), a(""), t(n);
	}, u = (e) => {
		e.preventDefault(), a("");
		let t = {
			enabled: n.enabled,
			watch_local: n.watch_local
		};
		o.run("save", (e) => U(Df, t, "POST", e), (e) => l(e, J("settings:shared.settingsSaved")), (e) => a(G(e)));
	}, d = [
		J("settings:pushDiscovery.ingestedCount", { count: s.queue.ingested }),
		s.queue.failed ? J("settings:pushDiscovery.failedCount", { count: s.queue.failed }) : "",
		s.queue.pending ? J("settings:pushDiscovery.pendingCount", { count: s.queue.pending }) : ""
	].filter(Boolean).join(J("shell:format.clauseSeparator")), f = s.local_running ? J("settings:pushDiscovery.monitoring", { paths: ai(s.local_roots) }) : (s.local_message ? dr(s, "local_message") : "") || J("settings:pushDiscovery.notRunningDetail");
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "pushDiscovery",
		guide: "discovery",
		title: J("settings:fileDiscovery.title"),
		onSubmit: u,
		children: [
			/* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-regular text-text-secondary",
					children: J("settings:pushDiscovery.localMonitoring")
				}), /* @__PURE__ */ (0, $.jsx)(Vn, {
					tone: !s.enabled || !s.watch_local ? "neutral" : s.local_running ? "progress" : "warning",
					children: !s.enabled || !s.watch_local ? J("settings:shared.notEnabled") : s.local_running ? J("settings:shared.running") : J("settings:pushDiscovery.notRunning")
				})]
			}) }),
			/* @__PURE__ */ (0, $.jsxs)(mn, { children: [/* @__PURE__ */ (0, $.jsx)(Of, {
				label: J("settings:fileDiscovery.autoImport"),
				help: J("settings:fileDiscovery.autoImportHelp"),
				status: s.enabled ? d : void 0,
				children: /* @__PURE__ */ (0, $.jsx)(Hn, {
					"aria-label": J("settings:fileDiscovery.autoImport"),
					isSelected: n.enabled,
					isDisabled: !n.available,
					onChange: (e) => r({
						...n,
						enabled: e
					})
				})
			}), /* @__PURE__ */ (0, $.jsx)(Of, {
				label: J("settings:fileDiscovery.monitorLocal"),
				help: J("settings:fileDiscovery.monitorLocalHelp"),
				status: s.enabled && s.watch_local ? f : void 0,
				children: /* @__PURE__ */ (0, $.jsx)(Hn, {
					"aria-label": J("settings:fileDiscovery.monitorLocal"),
					isSelected: n.watch_local,
					isDisabled: !n.available || !n.enabled,
					onChange: (e) => r({
						...n,
						watch_local: e
					})
				})
			})] }),
			s.enabled && s.queue.last_error ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(z, {
					tone: "error",
					title: J("settings:pushDiscovery.lastImportFailed"),
					children: s.queue.last_error
				})
			}) : null,
			i || o.error ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(P, { children: i || o.error })
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
				type: "submit",
				disabled: !n.available,
				...W(o.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	});
}
// src/react/settings/media-settings.tsx
async function Af(e) {
	let t;
	try {
		t = await Sr();
	} catch {
		return !0;
	}
	if (!xi(t)) return !0;
	let { confirmed: n } = await pr({
		title: J("settings:mediaLibraries.processingRunning"),
		body: ji(t, e),
		confirmLabel: J("settings:mediaLibraries.saveAnyway")
	});
	return n;
}
var jf = (e) => Ra.find(([t]) => t === e)?.[1] ?? e, Mf = [...Ra, ["smb", J("settings:mediaLibraries.smbShare")]], Nf = (e) => e.library_icon || _f(e.transport === "smb" ? "smb" : e.location)[0], Pf = async (e) => _i(e, (e) => U(Zt, e)), Ff = (e) => ({
	library_id: e.library_id,
	library: e.library,
	library_icon: e.library_icon,
	library_color: e.library_color,
	library_policy: e.library_policy,
	library_stages: e.library_stages
}), If = (e) => e.library_stages ? xf.filter((t) => e.library_stages.split(",").includes(t)) : [], Lf = (e = "") => ({
	path: e,
	transport: e.startsWith("smb://") ? "smb" : "filesystem",
	location: "local",
	root: "",
	library_id: Ci(),
	library: "",
	library_icon: "",
	library_color: "",
	library_policy: "auto",
	library_stages: "",
	cost: "free"
});
function Rf(e) {
	let t = e.media_sources?.filter((e) => Ra.some(([t]) => t === e.location));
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
		library_id: e.library_id || Ci(),
		cost: e.cost ?? Wi(e.location)
	})) : e.media_sources?.length ? [Lf()] : (e.media_dirs.length ? e.media_dirs : [""]).map((e) => Lf(e));
}
var zf = (e) => !(e instanceof qe) || e.status !== 400 ? null : ar(e.body) ?? null;
function Bf({ data: e, receipt: t }) {
	let n = !e.section_errors?.media_sources && !e.section_errors?.library_count;
	return (0, Z.useEffect)(() => {
		if (n && e.editable) {
			let t = /* @__PURE__ */ new Map();
			for (let n of Rf(e)) t.set(n.library_id, (t.get(n.library_id) ?? 0) + 1);
			Ti("media", { folders: [...t.values()] });
		}
		let t = e.push_discovery;
		n && t && Ti("discovery", {
			enabled: t.enabled,
			watchLocal: t.watch_local
		});
	}, [e, n]), /* @__PURE__ */ (0, $.jsx)(jl, { entries: [
		n && {
			id: "library-folders",
			label: J("settings:libraryFolders.title"),
			content: e.editable ? /* @__PURE__ */ (0, $.jsx)(Vf, {
				data: e,
				receipt: t
			}) : /* @__PURE__ */ (0, $.jsx)(z, {
				tone: "neutral",
				title: J("settings:mediaLibraries.readOnly"),
				children: e.notice
			})
		},
		n && !e.editable && e.media_sources?.some((e) => e.location === "local") && {
			id: "library-mounts",
			label: J("settings:mountStatus.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Uf, { data: e })
		},
		n && e.push_discovery && {
			id: "library-discovery",
			label: J("settings:fileDiscovery.title"),
			content: /* @__PURE__ */ (0, $.jsx)(kf, {
				initial: e.push_discovery,
				receipt: t
			})
		},
		{
			id: "library-code-patterns",
			label: J("settings:codePatterns.title"),
			content: /* @__PURE__ */ (0, $.jsx)(rf, { receipt: t })
		},
		{
			id: "library-video-previews",
			label: J("settings:videoPreviews.title"),
			content: /* @__PURE__ */ (0, $.jsx)(pf, { receipt: t })
		},
		{
			id: "library-transcoding",
			label: J("settings:transcoding.title"),
			content: /* @__PURE__ */ (0, $.jsx)(hf, { receipt: t })
		},
		{
			id: "library-task-speed",
			label: J("settings:taskSpeed.title"),
			content: /* @__PURE__ */ (0, $.jsx)(sf, { receipt: t })
		}
	] });
}
function Vf({ data: e, receipt: t }) {
	let { checked: n, checkFailed: r } = Oa(), { rows: i, edit: a, add: o, remove: s, errors: c, setErrors: l, picking: u, pick: d, inputRef: f } = Ha({
		initial: () => Rf(e),
		blank: () => Lf(),
		pickFolder: Pf,
		describe: G
	}), [p, m] = (0, Z.useState)(/* @__PURE__ */ new Set()), h = X({
		queryKey: Gt,
		queryFn: ({ signal: e }) => Cr(e)
	}, Si).data?.metadata_only === !0, [g, _] = (0, Z.useState)(!1), [v, y] = (0, Z.useState)(""), [b, x] = (0, Z.useState)({}), [S, C] = (0, Z.useState)(null), w = (0, Z.useRef)(e.revision), T = (0, Z.useRef)(!1), E = Y();
	oa();
	let D = (e, t) => {
		i.forEach((n, r) => {
			n.library_id === i[e].library_id && a(r, t);
		});
	}, O = fa([...i.reduce((e, t) => e.has(t.library_id) ? e : e.set(t.library_id, t), /* @__PURE__ */ new Map()).values()], (e) => e.library_id), [k, ee] = (0, Z.useState)(null);
	(0, Z.useEffect)(() => {
		if (!k) return;
		let e = document.querySelector(`[data-library-key="${CSS.escape(k)}"] [data-library-head] input`);
		e?.scrollIntoView({ block: "center" }), e?.focus(), ee(null);
	}, [k]);
	let te = (e, t) => {
		let n = i.find((e) => e.library_id === t);
		if (n) {
			a(e, Ff(n));
			return;
		}
		let r = Ci();
		a(e, {
			library_id: r,
			library: "",
			library_icon: "",
			library_color: "",
			library_policy: "auto",
			library_stages: ""
		}), ee(r);
	};
	(0, Z.useEffect)(() => {
		if (!S) return;
		let e = setTimeout(() => location.assign(S.url), tf);
		return () => clearTimeout(e);
	}, [S]);
	let ne = (e) => {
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
		Af(n).then((e) => {
			T.current = !1, e && ae(n);
		});
	}, re = (t) => e.media_sources?.find((e) => e.root_id === t.root_id && e.path === t.path), ie = (e) => {
		let t = e.transport === "smb" ? re(e) : void 0;
		if (!(t?.root_id && p.has(t.root_id))) return t?.smb_username || t?.smb_password_saved ? t : void 0;
	}, ae = (n) => {
		E.run("save", (t) => U(Ze, {
			revision: w.current,
			media_dirs: i.map((e) => e.path),
			...e.media_sources ? { media_sources: i } : {},
			port: String(e.port),
			scan_now: n
		}, "POST", t), (e) => {
			w.current = e.revision, l([]), t(J("settings:shared.settingsSaved")), C(e);
		}, (e) => {
			let t = zf(e);
			l(t?.media_dirs ?? []), (!t || t.port) && y(t?.port || G(e));
		});
	};
	return S ? /* @__PURE__ */ (0, $.jsx)(B, {
		guide: "media",
		title: J("settings:libraryFolders.title"),
		children: /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsxs)(z, {
			tone: "success",
			title: J("settings:shared.configSaved"),
			children: [
				J("settings:mediaLibraries.restartingRedirect"),
				/* @__PURE__ */ (0, $.jsx)(Ut, {
					href: S.url,
					size: "small",
					children: J("settings:mediaLibraries.goToCollection")
				}),
				J("shell:format.period")
			]
		}) })
	}) : /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "media",
		title: J("settings:libraryFolders.title"),
		onSubmit: ne,
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [
			/* @__PURE__ */ (0, $.jsx)(Cf, {}),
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
						className: sr({
							variant: "raised",
							padding: "none",
							className: "flex flex-col p-2"
						}),
						"data-library": e.library_color ? e.library_id : void 0,
						children: [
							/* @__PURE__ */ (0, $.jsxs)("div", {
								"data-library-head": "",
								children: [
									/* @__PURE__ */ (0, $.jsx)(yf, {
										label: J("settings:mediaLibraries.iconLabel", { name: v }),
										value: e.library_icon,
										kind: e.transport === "smb" ? "smb" : e.location,
										onChange: (e) => D(l, { library_icon: e })
									}),
									/* @__PURE__ */ (0, $.jsx)(R, {
										className: "w-full",
										"aria-label": J("settings:mediaLibraries.nameLabel", { name: v }),
										maxLength: 80,
										placeholder: J("settings:mediaLibraries.namePlaceholder"),
										value: e.library,
										onChange: (e) => D(l, { library: e })
									}),
									/* @__PURE__ */ (0, $.jsx)(Ef, {
										id: e.library_id,
										name: e.library,
										value: e.library_color,
										onChange: (e) => D(l, { library_color: e })
									}),
									/* @__PURE__ */ (0, $.jsx)(wf, {
										name: v,
										value: _,
										onChange: (t) => D(l, {
											library_policy: t,
											library_stages: t === "custom" ? e.library_stages || xf.join(",") : ""
										})
									})
								]
							}),
							_ === "custom" ? /* @__PURE__ */ (0, $.jsx)(Tf, {
								name: v,
								value: If(e),
								previewsOff: h,
								onChange: (e) => D(l, { library_stages: xf.filter((t) => e.includes(t)).join(",") })
							}) : null,
							/* @__PURE__ */ (0, $.jsxs)("div", {
								"data-library-folders": "",
								role: "group",
								"aria-label": J("settings:mediaLibraries.directoriesLabel", { name: v }),
								children: [p.map(({ row: o, index: l }) => {
									let h = ie(o);
									return /* @__PURE__ */ (0, $.jsxs)(La, {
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
										status: re(o) ? /* @__PURE__ */ (0, $.jsx)(Hf, { online: re(o)?.online }) : null,
										children: [/* @__PURE__ */ (0, $.jsxs)(Ia, { children: [
											/* @__PURE__ */ (0, $.jsx)(Ba, {
												index: l,
												value: o.transport === "smb" ? "smb" : o.location,
												options: Mf,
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
											/* @__PURE__ */ (0, $.jsx)(za, {
												index: l,
												cost: o.cost,
												onChange: (e) => a(l, { cost: e }),
												error: g && !o.cost ? J("settings:mediaLibraries.readPolicyRequired") : void 0
											}),
											o.root_id && !re(o) ? /* @__PURE__ */ (0, $.jsx)(Fa, {
												label: J("settings:mediaLibraries.changeType"),
												className: "w-full @lg:w-auto @lg:flex-1",
												children: /* @__PURE__ */ (0, $.jsxs)(On, {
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
													children: [/* @__PURE__ */ (0, $.jsx)(An, {
														id: "relocate",
														glyph: "folder-sync",
														children: J("settings:mediaLibraries.relocate")
													}), /* @__PURE__ */ (0, $.jsx)(An, {
														id: "add",
														glyph: "plus",
														children: J("settings:mediaLibraries.addAnother")
													})]
												})
											}) : null,
											O.length > 1 ? /* @__PURE__ */ (0, $.jsx)(Fa, {
												label: J("settings:mediaLibraries.moveTo"),
												className: "w-full @lg:w-48",
												children: /* @__PURE__ */ (0, $.jsxs)(On, {
													className: "w-full",
													"aria-label": J("settings:mediaLibraries.moveToLabel", { index: l + 1 }),
													selectedKey: o.library_id,
													renderValue: /* @__PURE__ */ (0, $.jsxs)("span", {
														className: "flex min-w-0 items-center gap-2",
														children: [/* @__PURE__ */ (0, $.jsx)(Bn, { mark: Nf(e) }), /* @__PURE__ */ (0, $.jsx)("span", {
															className: "truncate",
															children: v
														})]
													}),
													onSelectionChange: (e) => {
														e && te(l, String(e));
													},
													children: [O.map((e) => /* @__PURE__ */ (0, $.jsx)(An, {
														id: e.library_id,
														textValue: e.library || J("settings:mediaLibraries.untitled"),
														children: /* @__PURE__ */ (0, $.jsxs)("span", {
															className: "flex min-w-0 items-center gap-2",
															children: [/* @__PURE__ */ (0, $.jsx)(Bn, { mark: Nf(e) }), /* @__PURE__ */ (0, $.jsx)("span", {
																className: "truncate",
																children: e.library || J("settings:mediaLibraries.untitled")
															})]
														})
													}, e.library_id)), p.length > 1 ? /* @__PURE__ */ (0, $.jsx)(An, {
														id: "new",
														textValue: J("settings:mediaLibraries.newLibrary"),
														children: /* @__PURE__ */ (0, $.jsxs)("span", {
															className: "flex min-w-0 items-center gap-2",
															children: [/* @__PURE__ */ (0, $.jsx)(Bn, { mark: "plus" }), /* @__PURE__ */ (0, $.jsx)("span", { children: J("settings:mediaLibraries.newLibrary") })]
														})
													}) : null]
												})
											}) : null
										] }), o.transport === "smb" ? /* @__PURE__ */ (0, $.jsxs)("div", {
											className: "flex w-full flex-col gap-2",
											children: [
												/* @__PURE__ */ (0, $.jsxs)(Ia, { children: [/* @__PURE__ */ (0, $.jsx)(Fa, {
													label: J("settings:smbShare.account"),
													className: "w-full @lg:flex-1",
													children: /* @__PURE__ */ (0, $.jsx)(R, {
														"aria-label": J("settings:smbShare.accountLabel", { index: l + 1 }),
														value: o.smb_username || "",
														autoComplete: "off",
														onChange: (e) => a(l, { smb_username: e })
													})
												}), /* @__PURE__ */ (0, $.jsx)(Fa, {
													label: J("settings:smbShare.password"),
													className: "w-full @lg:flex-1",
													children: /* @__PURE__ */ (0, $.jsx)(R, {
														"aria-label": J("settings:smbShare.passwordLabel", { index: l + 1 }),
														type: "password",
														value: o.smb_password || "",
														autoComplete: "new-password",
														placeholder: h?.smb_password_saved ? J("settings:smbShare.keepPassword") : "",
														onChange: (e) => a(l, { smb_password: e })
													})
												})] }),
												h?.root_id ? /* @__PURE__ */ (0, $.jsx)(N, {
													className: "self-start",
													variant: "secondary",
													size: "small",
													onClick: () => void pr({
														title: J("settings:smbShare.removeAccount"),
														body: h.path,
														confirmLabel: J("settings:smbShare.removeAccount"),
														danger: !0,
														onConfirm: async () => {
															await U("/api/configuration/smb/remove-login", {
																root_id: h.root_id,
																path: h.path,
																revision: w.current
															}), m((e) => new Set(e).add(h.root_id)), o.smb_username === h.smb_username && a(l, { smb_username: "" }), Si.invalidateQueries({ queryKey: Ye }), t(J("settings:smbShare.loginRemoved"));
														}
													}),
													children: J("settings:smbShare.removeAccount")
												}) : null,
												/* @__PURE__ */ (0, $.jsxs)("div", {
													className: "flex flex-wrap items-center justify-between gap-3",
													children: [/* @__PURE__ */ (0, $.jsx)(Hn, {
														"data-smb-encryption": "",
														isSelected: o.smb_encrypt || !1,
														onChange: (e) => a(l, { smb_encrypt: e }),
														children: J("settings:smbShare.requireEncryption")
													}), /* @__PURE__ */ (0, $.jsx)(N, {
														className: "ml-auto",
														variant: "secondary",
														...W(E.busy === `smb-${l}`),
														onClick: () => void E.run(`smb-${l}`, (e) => U("/api/configuration/smb/test", o, "POST", e), (e) => {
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
												b[l] ? /* @__PURE__ */ (0, $.jsx)(L, { children: b[l].message }) : null,
												b[l]?.directories.length ? /* @__PURE__ */ (0, $.jsx)(On, {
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
													children: b[l].directories.map((e) => /* @__PURE__ */ (0, $.jsx)(An, {
														id: e,
														glyph: "folder-open",
														children: e
													}, e))
												}) : null,
												/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:smbShare.help") })
											]
										}) : null]
									}, l);
								}), /* @__PURE__ */ (0, $.jsx)("div", {
									className: "flex",
									children: /* @__PURE__ */ (0, $.jsx)(N, {
										variant: "secondary",
										"aria-label": J("settings:mediaLibraries.addDirectoryLabel", { name: v }),
										onClick: () => {
											o(), a(i.length, {
												...Ff(e),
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
			/* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				className: "self-start",
				onClick: o,
				children: J("settings:mediaLibraries.addLibrary")
			}),
			/* @__PURE__ */ (0, $.jsx)(L, { children: It }),
			v ? /* @__PURE__ */ (0, $.jsx)(z, {
				tone: "error",
				title: J("settings:shared.notSaved"),
				children: v
			}) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(I, {
			status: J("settings:libraryFolders.restartNotice"),
			children: [/* @__PURE__ */ (0, $.jsx)(N, {
				type: "submit",
				...W(E.busy === "save"),
				children: J("settings:shared.saveSettings")
			}), /* @__PURE__ */ (0, $.jsx)(N, {
				type: "submit",
				value: "scan",
				variant: "secondary",
				disabled: !!E.busy,
				children: J("settings:mediaLibraries.saveAndScan")
			})]
		})]
	});
}
function Hf({ online: e }) {
	return /* @__PURE__ */ (0, $.jsx)(Da, { online: e });
}
function Uf({ data: e }) {
	let t = e.media_sources?.filter((e) => e.location === "local"), n = Y(), { checked: r, checkFailed: i } = Oa();
	return t?.length ? /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "mounts",
		title: J("settings:mountStatus.title"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(kt, { children: t.map((e, t) => /* @__PURE__ */ (0, $.jsxs)(F, {
				term: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(Bn, { mark: Va(e.location) }), jf(e.location)] }),
				children: [e.path || J("settings:mountStatus.notConfigured"), /* @__PURE__ */ (0, $.jsx)(Hf, { online: e.online })]
			}, t)) }),
			n.error ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(P, { children: n.error })
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				onClick: () => void n.run("refresh", (e) => xr(e), (e) => {
					Si.setQueryData(Ye, e), !e.section_errors?.media_sources && e.media_sources ? r(J("settings:mountStatus.refreshed")) : i(J("settings:mountStatus.refresh"), e.section_errors?.media_sources?.message || J("settings:shared.notFound"));
				}, (e) => {
					let t = G(e);
					n.setError(t), i(J("settings:mountStatus.refresh"), t);
				}),
				...W(n.busy === "refresh"),
				children: J("settings:mountStatus.refresh")
			}) })
		]
	}) : null;
}
// src/react/settings/password-pair.tsx
function Wf({ label: e, password: t, confirmation: n, onPassword: r, onConfirmation: i, disabled: a = !1, passwordError: o, passwordHint: s, confirmationError: c, confirmationInvalid: l = !1 }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(R, {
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
	}), /* @__PURE__ */ (0, $.jsx)(R, {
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
var Gf = {
	legacy: J("settings:accessPassword.legacyHelp"),
	locked: J("settings:accessPassword.lockedHelp"),
	password: J("settings:accessPassword.passwordHelp")
};
function Kf({ initial: e, receipt: t, onSaved: n }) {
	let [r, i] = (0, Z.useState)(e), [a, o] = (0, Z.useState)(""), [s, c] = (0, Z.useState)(""), [l, u] = (0, Z.useState)(""), [d, f] = (0, Z.useState)(!1), [p, m] = (0, Z.useState)({}), h = (0, Z.useRef)(null), g = Y(), _ = (e) => {
		e.preventDefault();
		let p = {};
		r.mode === "password" && !a && (p.current_password = J("settings:accessPassword.enterCurrent")), d || ((s.length < 8 || s.length > 256) && (p.password = J("settings:accessPassword.lengthError")), s !== l && (p.confirmation = J("settings:accessPassword.mismatch"))), m(p), Object.keys(p).length ? requestAnimationFrame(() => h.current?.querySelector("input[aria-invalid=\"true\"]")?.focus()) : g.run("save", (e) => U("/api/configuration/access", {
			revision: r.revision,
			action: d ? "disable" : "set",
			confirm_disable: d,
			current_password: a,
			password: d ? "" : s,
			confirmation: d ? "" : l
		}, "POST", e), (e) => {
			i(e), o(""), c(""), u(""), f(!1), m({}), n?.(e), t(e.mode === "open" ? J("settings:accessPassword.turnedOff") : J("settings:shared.settingsSaved"));
		}, (e) => {
			let t = e instanceof qe ? e.body : null, n = ar(t) || ar(t?.detail);
			n ? m(n) : g.setError(G(e));
		});
	}, v = Gf[r.mode], y = r.mode !== "locked";
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "access",
		title: J("settings:accessPassword.title"),
		onSubmit: _,
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			ref: h,
			children: /* @__PURE__ */ (0, $.jsxs)(H, { children: [
				v ? /* @__PURE__ */ (0, $.jsx)(L, { children: v }) : null,
				r.mode === "open" ? /* @__PURE__ */ (0, $.jsx)(z, {
					tone: "warning",
					title: J("settings:accessPassword.notSet"),
					children: J("settings:accessPassword.openWarning")
				}) : null,
				r.mode === "password" || r.mode === "legacy" ? /* @__PURE__ */ (0, $.jsx)(ot, {
					isSelected: d,
					onChange: f,
					children: J("settings:accessPassword.turnOff")
				}) : null,
				r.mode === "password" ? /* @__PURE__ */ (0, $.jsx)(R, {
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
				y && !d ? /* @__PURE__ */ (0, $.jsx)(Wf, {
					label: r.mode === "password" ? J("settings:accessPassword.new") : J("settings:accessPassword.set"),
					password: s,
					confirmation: l,
					onPassword: c,
					onConfirmation: u,
					passwordError: p.password,
					confirmationError: p.confirmation,
					passwordHint: J("settings:accessPassword.newHelp")
				}) : null,
				d ? /* @__PURE__ */ (0, $.jsx)(z, {
					tone: "warning",
					title: J("settings:accessPassword.scope"),
					children: J("settings:accessPassword.disableWarning")
				}) : null,
				g.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: g.error }) : null
			] })
		}), y ? /* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
			type: "submit",
			...W(g.busy === "save"),
			children: J("settings:shared.saveSettings")
		}) }) : null]
	});
}
// src/react/settings/api-token-settings.tsx
var qf = "/api/configuration/access/token/rotate";
function Jf(e, t) {
	let n = J("settings:accessToken.scriptsInvalidated"), r = J(e === "legacy" ? "settings:accessToken.rotateEffectLegacy" : e === "open" ? "settings:accessToken.rotateEffectOpen" : "settings:accessToken.rotateEffectPassword", { scripts: n });
	return t ? J("settings:accessToken.rotateEffectPaired", { sentence: r }) : r;
}
function Yf({ initial: e, mode: t, receipt: n }) {
	let [r, i] = (0, Z.useState)(e), [a, o] = (0, Z.useState)(null), s = Y(), c = ma();
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:accessToken.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [
			/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:accessToken.help") }),
			a ? /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-end gap-2",
						children: [/* @__PURE__ */ (0, $.jsx)(R, {
							className: "min-w-0 flex-1",
							label: J("settings:accessToken.newToken"),
							value: a.token,
							isReadOnly: !0,
							autoComplete: "off"
						}), /* @__PURE__ */ (0, $.jsx)(N, {
							variant: "secondary",
							"aria-label": J("settings:accessToken.copyNew"),
							onClick: () => void s.run("copy", () => Ta(a.token), () => n(J("settings:accessToken.copied"))),
							children: J("settings:accessToken.copy")
						})]
					}),
					s.error ? /* @__PURE__ */ (0, $.jsx)(L, {
						role: "status",
						children: J("settings:accessToken.copyFailed")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(z, {
						tone: "info",
						title: J("settings:accessToken.shownOnce"),
						children: J("settings:accessToken.shownOnceHelp")
					})
				]
			}) : null,
			a?.relogin ? /* @__PURE__ */ (0, $.jsx)(z, {
				tone: "warning",
				title: J("settings:accessToken.reloginTitle"),
				children: J("settings:accessToken.reloginHelp")
			}) : null,
			r.rotatable ? null : /* @__PURE__ */ (0, $.jsx)(L, { children: r.reason })
		] }), r.rotatable ? /* @__PURE__ */ (0, $.jsx)(I, {
			status: J("settings:accessToken.immediate"),
			children: /* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				onClick: () => void pr({
					title: J("settings:accessToken.rotateTitle"),
					body: Jf(t, r.paired),
					confirmLabel: J("settings:accessToken.rotate"),
					onConfirm: async () => {
						let e = await U(qf, {});
						i(e), o(e), e.mode === "legacy" && c.invalidateQueries({ queryKey: ["access-sessions"] }), n(e.signed_out ? J("settings:accessToken.rotatedSignedOut", { count: e.signed_out }) : J("settings:accessToken.rotated"));
					}
				}),
				children: J("settings:accessToken.rotate")
			})
		}) : null]
	});
}
// src/react/settings/certificate-trust.tsx
function Xf({ rows: e, label: t }) {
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
var Zf = [
	[J("settings:certificateTrust.iosDevices"), J("settings:certificateTrust.iosSteps")],
	["Android", J("settings:certificateTrust.androidSteps")],
	[J("settings:certificateTrust.computer"), J("settings:certificateTrust.computerSteps")]
];
function Qf({ initial: e }) {
	let t = Math.max(60, e.expires_in - 60) * 1e3, n = X({
		queryKey: ["ca-certificate"],
		initialData: e,
		queryFn: ({ signal: e }) => tr("/api/configuration/certificate", e),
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
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:certificateTrust.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(H, { children: [/* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:certificateTrust.help") }), /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-start gap-4",
				children: [i ? /* @__PURE__ */ (0, $.jsx)(z, {
					tone: "error",
					title: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": "settings.certificateTrust.qrRefreshFailed",
						children: J("settings:certificateTrust.qrRefreshFailed")
					}),
					action: /* @__PURE__ */ (0, $.jsx)(N, {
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
				}) : n.isStale ? /* @__PURE__ */ (0, $.jsx)(L, {
					role: "status",
					children: J("settings:certificateTrust.qrRefreshing")
				}) : /* @__PURE__ */ (0, $.jsx)(Xf, {
					rows: r.qr,
					label: J("settings:certificateTrust.qrLabel")
				}), /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex min-w-0 flex-1 basis-64 flex-col gap-2",
					children: [/* @__PURE__ */ (0, $.jsxs)(kt, { children: [/* @__PURE__ */ (0, $.jsx)(F, {
						term: J("settings:certificateTrust.fingerprint"),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							className: "flex max-w-sm flex-wrap justify-end gap-x-2 font-mono text-caption-1-regular",
							children: o.map((e, t) => /* @__PURE__ */ (0, $.jsx)("span", {
								className: "whitespace-nowrap",
								children: e
							}, t))
						})
					}), /* @__PURE__ */ (0, $.jsx)(F, {
						term: J("settings:certificateTrust.validUntil"),
						children: r.not_after
					})] }), !i && !n.isStale ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:certificateTrust.qrHelp") }) : null]
				})]
			})] }),
			/* @__PURE__ */ (0, $.jsx)(mn, { children: Zf.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(V, {
				label: e,
				description: t
			}, e)) }),
			/* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:certificateTrust.verifyHelp") })
			}),
			/* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(Je, {
				href: r.download,
				download: "peach-local-ca.crt",
				leadingIcon: Sa,
				children: J("settings:certificateTrust.download")
			}) })
		]
	});
}
// src/react/settings/device-sessions.tsx
var $f = "/api/configuration/access/sessions", ep = (e) => e.device || J("settings:deviceSessions.unknownBrowser"), tp = {
	glyph: Ft,
	brand: "apple"
}, np = {
	glyph: oi,
	brand: "android"
}, rp = {
	iPhone: {
		platform: tp,
		terminal: Qn
	},
	iPad: {
		platform: tp,
		terminal: Et
	},
	Android: {
		platform: np,
		terminal: Qn
	},
	"Android tablet": {
		platform: np,
		terminal: Et,
		label: () => J("settings:deviceSessions.androidTablet")
	},
	ChromeOS: {
		platform: { browser: "chrome" },
		terminal: Ea
	},
	Windows: {
		platform: {
			glyph: Yn,
			brand: "windows"
		},
		terminal: Ea
	},
	macOS: {
		platform: tp,
		terminal: Ea
	},
	Linux: { terminal: Ea }
}, ip = "inline size-4 -mt-0.5 mr-1 align-middle";
function ap({ platform: e }) {
	if ("browser" in e) return /* @__PURE__ */ (0, $.jsx)(ka, {
		name: e.browser,
		className: ip
	});
	let { glyph: t, brand: n } = e;
	return /* @__PURE__ */ (0, $.jsx)(t, {
		"aria-hidden": !0,
		"data-platform-mark": n,
		className: ip
	});
}
function op({ row: e }) {
	if (!e.device) return ep(e);
	let t = e.device.split(" · "), n = rp[t.at(-1) ?? ""] ? t.pop() : "", r = t.join(" · "), i = n ? rp[n].platform : void 0;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		r ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [ja(r) ? /* @__PURE__ */ (0, $.jsx)(ka, {
			name: r,
			className: ip
		}) : null, r] }) : null,
		r && n ? " · " : null,
		n ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [i ? /* @__PURE__ */ (0, $.jsx)(ap, { platform: i }) : null, rp[n].label?.() ?? n] }) : null
	] });
}
function sp({ row: e }) {
	let t = rp[e.device.split(" · ").at(-1) ?? ""]?.terminal ?? gr;
	return /* @__PURE__ */ (0, $.jsx)(t, {
		"aria-hidden": !0,
		className: "size-5 shrink-0 text-foreground-icon-secondary"
	});
}
function cp({ row: e, children: t }) {
	return /* @__PURE__ */ (0, $.jsx)(pu, {
		icon: /* @__PURE__ */ (0, $.jsx)(sp, { row: e }),
		label: /* @__PURE__ */ (0, $.jsx)(op, { row: e }),
		description: dp(e),
		children: t
	});
}
function lp(e, t = Date.now() / 1e3) {
	let n = Math.max(0, t - e);
	return n < 60 ? J("settings:deviceSessions.justNow") : n < 3600 ? J("settings:deviceSessions.minutesAgo", { count: Math.floor(n / 60) }) : n < 86400 ? J("settings:deviceSessions.hoursAgo", { count: Math.floor(n / 3600) }) : n < 2592e3 ? J("settings:deviceSessions.daysAgo", { count: Math.floor(n / 86400) }) : (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString(Zr);
}
function up(e) {
	return e.network === "loopback" ? J("settings:deviceSessions.loopback") : e.network ? e.remote ? J("settings:deviceSessions.viaRemoteAccess", { network: e.network }) : e.network : "";
}
var dp = (e) => [J("settings:deviceSessions.lastActive", { time: lp(e.last_seen) }), up(e)].filter(Boolean).join(" · ");
function fp({ revision: e, receipt: t }) {
	let n = X({
		queryKey: ["access-sessions", e],
		refetchOnMount: "always",
		queryFn: ({ signal: e }) => tr($f, e)
	});
	return n.error ? /* @__PURE__ */ (0, $.jsx)(B, {
		title: J("settings:signedInDevices.title"),
		children: /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(un, {
			titleKey: "settings:deviceSessions.loadFailed",
			query: n
		}) })
	}) : n.isFetching || !n.data ? /* @__PURE__ */ (0, $.jsx)(Sn, {
		label: J("settings:deviceSessions.loading"),
		html: vr
	}) : /* @__PURE__ */ (0, $.jsx)(pp, {
		initial: n.data,
		receipt: t
	});
}
function pp({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e);
	(0, Z.useEffect)(() => r(e), [e]);
	let i = n.sessions.filter((e) => !e.current);
	(0, Z.useEffect)(() => {
		Ti("devices", {
			rows: Math.min(n.sessions.length, 8),
			manageable: n.manageable && i.length > 0
		});
	}, [n, i.length]);
	let a = (e) => void pr({
		title: J("settings:deviceSessions.revokeTitle"),
		body: J("settings:deviceSessions.revokeBody", {
			device: ep(e),
			details: dp(e)
		}),
		confirmLabel: J("settings:deviceSessions.revokeConfirm"),
		onConfirm: async () => {
			r(await U(`${$f}/revoke`, {
				revision: n.revision,
				id: e.id
			})), t(J("settings:deviceSessions.revoked"));
		}
	});
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:signedInDevices.title"),
		children: [
			n.sessions.length ? /* @__PURE__ */ (0, $.jsx)(mn, { children: n.sessions.map((e) => /* @__PURE__ */ (0, $.jsx)(cp, {
				row: e,
				children: e.current ? /* @__PURE__ */ (0, $.jsx)(st, {
					color: "blue",
					variant: "caption",
					children: J("settings:deviceSessions.thisDevice")
				}) : n.manageable ? /* @__PURE__ */ (0, $.jsx)(N, {
					size: "small",
					variant: "secondary",
					"aria-label": J("settings:deviceSessions.revokeDevice", { device: ep(e) }),
					onClick: () => a(e),
					children: J("settings:deviceSessions.revoke")
				}) : null
			}, e.id)) }) : /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:deviceSessions.empty") }) }),
			!n.manageable && i.length ? /* @__PURE__ */ (0, $.jsx)(H, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:deviceSessions.serverOnly") })
			}) : null,
			n.manageable && i.length ? /* @__PURE__ */ (0, $.jsx)(I, {
				status: J("settings:signedInDevices.passwordChangeNotice"),
				children: /* @__PURE__ */ (0, $.jsx)(N, {
					variant: "secondary",
					onClick: () => void pr({
						title: J("settings:deviceSessions.revokeOthersTitle"),
						body: J("settings:deviceSessions.revokeOthersBody", { count: i.length }),
						confirmLabel: J("settings:deviceSessions.revokeConfirm"),
						onConfirm: async () => {
							let e = await U(`${$f}/revoke`, {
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
var mp = [{
	value: "0.0.0.0",
	label: J("settings:accessAddress.lanDevices")
}, {
	value: "127.0.0.1",
	label: J("settings:accessAddress.thisComputerOnly")
}], hp = (e) => /^\d+$/.test(e.trim()) && Number(e) >= 1 && Number(e) <= 65535 ? "" : q("errors.onboarding.portInvalid", ""), gp = (e) => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(e.trim()) ? "" : q("errors.onboarding.mdnsNameInvalid", "");
function _p({ data: e, receipt: t }) {
	let n = e.network, r = n ? n.editable : e.editable && e.port_editable !== !1, [i, a] = (0, Z.useState)(n?.host ?? "127.0.0.1"), [o, s] = (0, Z.useState)(n?.mdns_name ?? "peach"), [c, l] = (0, Z.useState)(String(e.port)), u = il(), d = u.errors, [f, p] = (0, Z.useState)(null), m = Y();
	return (0, Z.useEffect)(() => {
		if (!f) return;
		let e = setTimeout(() => location.assign(f.url), tf);
		return () => clearTimeout(e);
	}, [f]), f ? /* @__PURE__ */ (0, $.jsx)(B, {
		guide: "port",
		title: J("settings:accessUrls.title"),
		children: /* @__PURE__ */ (0, $.jsx)(H, { children: /* @__PURE__ */ (0, $.jsxs)(z, {
			tone: "success",
			title: J("settings:shared.configSaved"),
			children: [J("settings:accessAddress.restarting"), /* @__PURE__ */ (0, $.jsx)(Ut, {
				href: f.url,
				size: "small",
				children: J("settings:accessAddress.backToNetwork")
			})]
		}) })
	}) : /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "port",
		title: J("settings:accessUrls.title"),
		onSubmit: r ? (r) => {
			r.preventDefault();
			let a = r.currentTarget;
			u.check(a, {
				port: hp(c),
				mdns_name: n?.editable && i === "0.0.0.0" ? gp(o) : ""
			}) && m.run("save", (t) => U(Ze, {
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
				let t = e instanceof qe && e.status === 400 ? ar(e.body) : null;
				t && (t.port || t.host || t.mdns_name) ? u.check(a, t) : m.setError(G(e));
			});
		} : void 0,
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [
			n ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(vp, {
				label: J("settings:accessAddress.localUrl"),
				value: n.local_url,
				receipt: t
			}), n.lan_url || n.ip_url ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(vp, {
					label: J("settings:accessAddress.phoneUrl"),
					value: n.lan_url || n.ip_url,
					receipt: t
				}),
				n.lan_url && n.ip_url ? /* @__PURE__ */ (0, $.jsx)(vp, {
					label: J("settings:accessAddress.alternateIp"),
					value: n.ip_url,
					receipt: t
				}) : null,
				/* @__PURE__ */ (0, $.jsxs)(L, { children: [J("settings:accessAddress.sameWifi"), n.ip_url && n.lan_url ? J("settings:accessAddress.tryIp") : ""] })
			] }) : /* @__PURE__ */ (0, $.jsx)(L, { children: n.scope === "local" ? J("settings:accessAddress.localOnly") : J("settings:accessAddress.lanUnavailable") })] }) : null,
			r ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [n?.editable ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(ft, {
				id: "configHost",
				label: J("settings:accessAddress.whoCanConnect"),
				value: i,
				onChange: a,
				options: mp,
				isDisabled: !!m.busy,
				isInvalid: !!d.host,
				errorMessage: d.host
			}), i === "0.0.0.0" ? /* @__PURE__ */ (0, $.jsx)(pt, {
				id: "configMdnsName",
				"data-settings-field": "mdns_name",
				label: J("settings:accessUrls.lanUrl"),
				value: o,
				onChange: (e) => {
					s(e), u.update("mdns_name");
				},
				onBlur: () => u.update("mdns_name", gp(o)),
				prefix: n.local_url.startsWith("https:") ? "https://" : "http://",
				suffix: ".local",
				autoComplete: "off",
				spellCheck: "false",
				maxLength: 63,
				isDisabled: !!m.busy,
				validationBehavior: "aria",
				isInvalid: !!d.mdns_name,
				hint: d.mdns_name || void 0
			}) : null] }) : null, /* @__PURE__ */ (0, $.jsx)(pt, {
				id: "configPort",
				"data-settings-field": "port",
				label: J("settings:accessUrls.port"),
				prefix: "localhost:",
				inputMode: "numeric",
				value: c,
				onChange: (e) => {
					l(e), u.update("port");
				},
				onBlur: () => u.update("port", hp(c)),
				isDisabled: !!m.busy,
				validationBehavior: "aria",
				isInvalid: !!d.port,
				hint: d.port
			})] }) : /* @__PURE__ */ (0, $.jsx)(L, { children: e.notice || J("settings:accessAddress.managedByStartup") }),
			n?.editable && i === "0.0.0.0" && n.scope === "local" ? /* @__PURE__ */ (0, $.jsx)(L, { children: J("settings:accessAddress.phoneUrlAfterRestart") }) : null,
			m.error ? /* @__PURE__ */ (0, $.jsx)(z, {
				tone: "error",
				title: J("settings:shared.notSaved"),
				children: m.error
			}) : null
		] }), r ? /* @__PURE__ */ (0, $.jsx)(I, {
			status: J("settings:accessUrls.restartNotice"),
			children: /* @__PURE__ */ (0, $.jsx)(N, {
				type: "submit",
				...W(m.busy === "save"),
				children: J("settings:shared.saveSettings")
			})
		}) : null]
	});
}
function vp({ label: e, value: t, receipt: n }) {
	let r = Y();
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-wrap items-end gap-2",
			children: [/* @__PURE__ */ (0, $.jsx)(R, {
				className: "min-w-0 flex-1",
				label: e,
				value: t,
				isReadOnly: !0,
				autoComplete: "off"
			}), /* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				"aria-label": J("settings:accessAddress.copyLabel", { label: e }),
				onClick: () => void r.run("copy", () => Ta(t), () => n(J("settings:accessAddress.copied"))),
				children: J("settings:accessAddress.copyUrl")
			})]
		}), r.error ? /* @__PURE__ */ (0, $.jsx)(L, {
			role: "status",
			children: J("settings:accessAddress.copyFailed")
		}) : null]
	});
}
// src/react/settings/peach-proxy-fields.tsx
var yp = [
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
function bp({ mode: e, onChange: t, labelledBy: n }) {
	return /* @__PURE__ */ (0, $.jsx)(On, {
		"aria-label": n ? void 0 : J("settings:peachProxy.mode"),
		"aria-labelledby": n,
		selectedKey: e,
		onSelectionChange: (e) => {
			e !== null && t(String(e));
		},
		children: yp.map(([e, t, n]) => /* @__PURE__ */ (0, $.jsx)(An, {
			id: e,
			glyph: n,
			children: t
		}, e))
	});
}
function xp({ id: e, value: t, onChange: n, saved: r = !1, required: i, error: a, onBlur: o }) {
	return /* @__PURE__ */ (0, $.jsx)(R, {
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
var Sp = 2e3, Cp = 3e5, wp = [["quick", J("settings:cloudflareTunnel.quick")], ["named", J("settings:cloudflareTunnel.named")]], Tp = {
	quick: J("settings:remoteAccess.quickHelp"),
	named: J("settings:remoteAccess.namedHelp")
};
function Ep(e, t = !1) {
	if (!e.trim() && !t) return "";
	let n = e.trim().replace(/\.+$/, "").replace(/^https?:\/\//i, "").replace(/\/+$/, "").replace(/\.+$/, "");
	return n ? n.length > 253 || !/^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)+$/i.test(n) ? q("errors.tunnel.invalidHostname", "", { value: e }) : "" : q("errors.tunnel.hostnameRequired", "");
}
function Dp({ revision: e, initial: t, receipt: n, blocked: r = !1 }) {
	let [i, a] = (0, Z.useState)(t);
	(0, Z.useEffect)(() => {
		r && a((e) => e.state === "stopped" ? e : {
			...e,
			enabled: !1,
			state: "stopped",
			url: ""
		});
	}, [r]);
	let [o, s] = (0, Z.useState)(e), [c, l] = (0, Z.useState)(t.mode), [u, d] = (0, Z.useState)(t.hostname), [f, p] = (0, Z.useState)(""), m = il(), h = m.errors, g = Y(), _ = i.state === "starting" || i.state === "running", v = i.named_available && c === "named";
	(0, Z.useEffect)(() => {
		if (i.state !== "starting") return;
		let e = new AbortController();
		return yi({
			signal: e.signal,
			everyMs: Sp,
			limitMs: Cp,
			read: (e) => xr(e),
			apply: (e) => {
				e.tunnel && (Si.setQueryData(Ye, e), a(e.tunnel), s(e.revision));
			},
			done: (e) => !!e.tunnel && e.tunnel.state !== "starting"
		}), () => e.abort();
	}, [i.state]);
	let y = (e, t, n, r) => {
		m.check(e, {
			hostname: v && !_ ? Ep(u, n && !i.hostname) : "",
			token: v && n && !_ && !i.token_set && !f.trim() ? q("errors.tunnel.tokenRequired", "") : ""
		}) && g.run(t, (e) => U("/api/configuration/tunnel", {
			revision: o,
			enabled: n,
			mode: c,
			hostname: u,
			token: f
		}, "POST", e), (e) => {
			a(e), s(e.revision), l(e.mode), d(e.hostname), p(""), r(e);
		}, (t) => {
			let n = t instanceof qe ? t.body : null, r = ar(n) || ar(n?.detail);
			r ? m.check(e, r) : g.setError(G(t));
		});
	};
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		id: "tunnel",
		guide: "tunnel",
		title: J("settings:remoteAccess.title"),
		onSubmit: (e) => {
			e.preventDefault(), y(e.currentTarget, "save", _, () => n(J("settings:shared.settingsSaved")));
		},
		aside: /* @__PURE__ */ (0, $.jsx)(Vn, {
			tone: i.error ? "error" : _ ? "progress" : "neutral",
			children: i.error ? J("settings:cloudflareTunnel.connectionFailed") : i.state === "running" ? J("settings:shared.running") : i.state === "starting" ? J("settings:cloudflareTunnel.connectingStatus") : J("settings:shared.stopped")
		}),
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [
			i.named_available ? /* @__PURE__ */ (0, $.jsx)(Dn, {
				"aria-label": J("settings:cloudflareTunnel.modeLabel"),
				value: c,
				isDisabled: _ || r,
				onChange: (e) => {
					l(e), m.clear();
				},
				className: yn,
				children: wp.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(ze, {
					value: e,
					className: vn,
					children: t
				}, e))
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(L, { children: Tp[v ? "named" : "quick"] }),
			v ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(R, {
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
					u.trim() && m.update("hostname", Ep(u));
				},
				isInvalid: !!h.hostname,
				hint: h.hostname || J("settings:remoteAccess.hostnameHelp")
			}), /* @__PURE__ */ (0, $.jsx)(R, {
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
			i.available ? null : /* @__PURE__ */ (0, $.jsx)(z, {
				tone: "warning",
				title: J("settings:cloudflareTunnel.binaryMissing"),
				children: J("settings:cloudflareTunnel.binaryMissingHelp")
			}),
			i.state === "running" && i.url ? /* @__PURE__ */ (0, $.jsx)(z, {
				tone: "info",
				title: J("settings:cloudflareTunnel.publicUrl"),
				children: /* @__PURE__ */ (0, $.jsx)(Ot, {
					href: i.url,
					children: i.url
				})
			}) : null,
			i.state === "starting" ? /* @__PURE__ */ (0, $.jsx)(z, {
				tone: "info",
				title: J("settings:cloudflareTunnel.connectingTitle"),
				children: J("settings:cloudflareTunnel.connectingHelp")
			}) : null,
			i.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: dr(i, "error") }) : null,
			g.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: g.error }) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(I, { children: [/* @__PURE__ */ (0, $.jsx)(N, {
			variant: i.named_available ? "secondary" : "primary",
			onClick: (e) => y(e.currentTarget.form, "toggle", !_, (e) => n(e.enabled ? J("settings:cloudflareTunnel.started") : J("settings:cloudflareTunnel.stopped"))),
			...W(g.busy === "toggle"),
			disabled: r && !_,
			children: J(_ ? "settings:cloudflareTunnel.stop" : "settings:remoteAccess.start")
		}), i.named_available ? /* @__PURE__ */ (0, $.jsx)(N, {
			type: "submit",
			...W(g.busy === "save"),
			children: J("settings:shared.saveSettings")
		}) : null] })]
	});
}
// src/react/settings/network-settings.tsx
function Op({ data: e, receipt: t, issues: n }) {
	let [r, i] = (0, Z.useState)(e.access), a = r?.mode === "open" || r?.mode === "locked";
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [n, /* @__PURE__ */ (0, $.jsx)(jl, { entries: [
		(!!e.network || e.editable && e.port_editable !== !1 && !e.section_errors?.media_sources) && {
			id: "network-addresses",
			label: J("settings:accessUrls.title"),
			content: /* @__PURE__ */ (0, $.jsx)(_p, {
				data: e,
				receipt: t
			})
		},
		e.access && {
			id: "network-access",
			label: J("settings:accessPassword.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Kf, {
				initial: e.access,
				receipt: t,
				onSaved: i
			})
		},
		r && (r.mode === "password" || r.mode === "legacy") && {
			id: "network-devices",
			label: J("settings:signedInDevices.title"),
			content: /* @__PURE__ */ (0, $.jsx)(fp, {
				revision: r.revision,
				receipt: t
			})
		},
		r && e.api_token && {
			id: "network-api-token",
			label: J("settings:accessToken.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Yf, {
				initial: e.api_token,
				mode: r.mode,
				receipt: t
			})
		},
		e.certificate && {
			id: "network-certificate",
			label: J("settings:certificateTrust.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Qf, { initial: e.certificate })
		},
		e.tunnel && {
			id: "network-tunnel",
			label: J("settings:remoteAccess.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Dp, {
				revision: e.revision,
				initial: e.tunnel,
				receipt: t,
				blocked: a
			})
		},
		e.peach_proxy && {
			id: "peachProxy",
			label: J("settings:peachProxy.title"),
			content: /* @__PURE__ */ (0, $.jsx)(kp, {
				initial: e.peach_proxy,
				receipt: t
			})
		}
	] })] });
}
function kp({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e), [i, a] = (0, Z.useState)(e.mode), [o, s] = (0, Z.useState)(""), c = Y(), l = il(), u = () => {
		if (i !== "proxy" || !o && n.proxy_saved) return "";
		let e = o.trim(), t = /^(?:https?|socks5h?):\/\/([^/?#\s]+)\/?$/i.exec(e)?.[1];
		if (t && /:\d+$/.test(t)) try {
			if (new URL(e).hostname && Number(t.split(":").at(-1)) > 0) return "";
		} catch {}
		return q("errors.peachProxy.addressInvalid", "");
	};
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "proxy",
		title: J("settings:peachProxy.title"),
		onSubmit: (e) => {
			e.preventDefault(), l.check(e.currentTarget, { peachProxyAddress: u() }) && c.run("save", (e) => U("/api/configuration/peach-proxy", {
				mode: i,
				proxy: o
			}, "POST", e), (e) => {
				r(e), s(""), t(J("settings:shared.settingsSaved"));
			});
		},
		children: [
			/* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(V, {
				label: J("settings:peachProxy.mode"),
				description: J("settings:peachProxy.modeHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(bp, {
					mode: i,
					onChange: (e) => {
						a(e), l.clear();
					}
				})
			}) }),
			i === "proxy" || n.needs_selection || c.error ? /* @__PURE__ */ (0, $.jsxs)(H, {
				divided: !0,
				children: [
					i === "proxy" ? /* @__PURE__ */ (0, $.jsx)(xp, {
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
					n.needs_selection ? /* @__PURE__ */ (0, $.jsx)(z, {
						tone: "warning",
						title: J("settings:peachProxy.chooseMode"),
						children: J("settings:peachProxy.modeConflict")
					}) : null,
					c.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: c.error }) : null
				]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
				type: "submit",
				...W(c.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	});
}
// src/react/settings/entry-links-settings.tsx
function Ap(e) {
	let t = e.host.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
	if (!t) return "";
	let n = t.length > 100 ? "errors.entryLinks.hostTooLong" : /^[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i.test(t) ? "" : "errors.entryLinks.hostShape";
	return n ? q(n, "", {
		site: e.label,
		limit: 100,
		example: e.default_host
	}) : "";
}
function jp({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e.sites), i = Y(), a = il(), o = (e, t) => r((n) => n.map((n) => n.key === e ? {
		...n,
		host: t
	} : n));
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "entry-links",
		title: J("settings:entryLinks.title"),
		onSubmit: (e) => {
			if (e.preventDefault(), !a.check(e.currentTarget, Object.fromEntries(n.map((e) => [e.key, Ap(e)])))) return;
			let o = { sites: Object.fromEntries(n.map((e) => [e.key, { host: e.host }])) };
			i.run("save", (e) => U("/api/configuration/entry-links", o, "POST", e), (e) => {
				r(e.sites), t(J("settings:shared.settingsSaved"));
			});
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [
			/* @__PURE__ */ (0, $.jsx)(L, { children: wt }),
			n.map((e) => /* @__PURE__ */ (0, $.jsx)(R, {
				id: `entry-link-${e.key}`,
				label: /* @__PURE__ */ (0, $.jsx)(Ln, {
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
				onBlur: () => a.update(e.key, Ap(e)),
				validationBehavior: "aria",
				hint: a.errors[e.key] || Tt
			}, e.key)),
			i.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: i.error }) : null
		] }), /* @__PURE__ */ (0, $.jsx)(I, { children: /* @__PURE__ */ (0, $.jsx)(N, {
			type: "submit",
			...W(i.busy === "save"),
			children: J("settings:shared.saveSettings")
		}) })]
	});
}
// src/react/settings/indexer-settings.tsx
var Mp = "/api/configuration/indexers", Np = [
	"name",
	"url",
	"api_key"
], Pp = (e, t) => `${e.key}-${t}`;
function Fp(e, t) {
	let n = t.trim();
	if (e === "name") return n.length > 80 ? q("errors.resourceSearch.invalidIndexerName", "") : "";
	if (e === "api_key") return n.length > 512 || /\s/.test(n) ? q("errors.resourceSearch.invalidApiKey", "") : "";
	if (n.length <= 2048 && /^https?:\/\/[^/?#@\\\s]+/i.test(n) && !/[?#\\\s]/.test(n)) try {
		let e = new globalThis.URL(n);
		if (e.hostname && e.port !== "0" && !e.username && !e.password) return "";
	} catch {}
	return q("errors.resourceSearch.endpointFormat", "");
}
function Ip({ receipt: e }) {
	let t = X({
		queryKey: ["indexers"],
		queryFn: ({ signal: e }) => tr(Mp, e),
		refetchOnMount: "always"
	});
	return t.error ? /* @__PURE__ */ (0, $.jsx)(un, {
		titleKey: "settings:indexers.loadFailed",
		query: t
	}) : t.isFetching ? /* @__PURE__ */ (0, $.jsx)(Sn, {
		label: J("settings:indexers.loading"),
		html: Yr
	}) : t.data ? /* @__PURE__ */ (0, $.jsx)(zp, {
		initial: t.data,
		receipt: e
	}) : null;
}
function Lp(e) {
	try {
		return new globalThis.URL(e).host;
	} catch {
		return e;
	}
}
function Rp({ row: e, index: t }) {
	let n = [
		e.url ? Lp(e.url) : J("settings:indexers.noUrl"),
		e.enabled ? J("settings:shared.enabled") : J("settings:shared.disabled"),
		e.api_key_set ? J("settings:indexers.apiKeySaved") : e.api_key ? J("settings:indexers.apiKeyUnsaved") : J("settings:indexers.noApiKey")
	];
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 items-baseline gap-3",
		children: [/* @__PURE__ */ (0, $.jsx)("span", {
			className: "shrink-0 text-text-primary",
			children: e.name || Lp(e.url) || J("settings:indexers.defaultName", { index: t + 1 })
		}), /* @__PURE__ */ (0, $.jsx)("span", {
			className: "truncate text-body-2-regular text-text-secondary",
			children: n.join(" · ")
		})]
	});
}
function zp({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e.indexers), [i, a] = (0, Z.useState)({}), o = il(), s = Y();
	(0, Z.useEffect)(() => {
		Ti("indexers", { open: e.indexers.map((e) => !e.url) });
	}, [e]);
	let c = (e, t) => r((n) => n.map((n) => n.key === e ? {
		...n,
		...t
	} : n)), l = (e, t) => {
		let n = Pp(e, t), r = e[t] ?? "";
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
				r && o.update(n, Fp(t, r));
			}
		};
	};
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		guide: "indexers",
		title: J("settings:indexers.title"),
		onSubmit: (e) => {
			e.preventDefault();
			let i = {}, c = {};
			for (let e of n) for (let t of Np) {
				let n = Fp(t, e[t] ?? "");
				n && (i[Pp(e, t)] = n, c[e.key] = !0);
			}
			o.check(e.currentTarget, i) ? s.run("save", (e) => U(Mp, { indexers: n }, "POST", e), (e) => {
				r(e.indexers), t(J("settings:indexers.saved"));
			}) : a((e) => ({
				...e,
				...c
			}));
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(H, { children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(St, {
				summary: J("settings:indexers.connectHelp"),
				children: /* @__PURE__ */ (0, $.jsxs)(L, { children: [
					J("settings:indexers.helpText"),
					" ",
					/* @__PURE__ */ (0, $.jsx)(Ot, {
						href: Ei("guide/RESOURCE_SEARCH.md"),
						children: J("settings:indexers.setupGuide")
					})
				] })
			}), n.map((n, o) => /* @__PURE__ */ (0, $.jsx)("div", {
				className: "min-w-0 border-t border-separator-border pt-2",
				children: /* @__PURE__ */ (0, $.jsx)(St, {
					isOpen: i[n.key] ?? !e.indexers.some((e) => e.key === n.key && e.url),
					onOpenChange: (e) => a((t) => ({
						...t,
						[n.key]: e
					})),
					summary: /* @__PURE__ */ (0, $.jsx)(Rp, {
						row: n,
						index: o
					}),
					children: /* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-col gap-4",
						children: [
							/* @__PURE__ */ (0, $.jsx)(R, {
								label: J("settings:shared.name"),
								"aria-label": J("settings:indexers.nameLabel", { index: o + 1 }),
								maxLength: 80,
								placeholder: n.url ? Lp(n.url) : J("settings:shared.endpointNameHint"),
								isDisabled: !!s.busy,
								...l(n, "name")
							}),
							/* @__PURE__ */ (0, $.jsx)(R, {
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
								children: [/* @__PURE__ */ (0, $.jsx)(R, {
									label: "API key",
									"aria-label": J("settings:indexers.apiKeyLabel", { index: o + 1 }),
									type: "password",
									autoComplete: "new-password",
									placeholder: n.api_key_set ? J("settings:shared.savedLeaveBlank") : void 0,
									isDisabled: !!s.busy,
									...l(n, "api_key")
								}), n.api_key_set ? /* @__PURE__ */ (0, $.jsx)(N, {
									className: "self-start",
									type: "button",
									variant: "secondary",
									size: "small",
									disabled: !!s.busy,
									onClick: () => void s.run("removeKey", (e) => U(Mp, {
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
								children: [/* @__PURE__ */ (0, $.jsx)(Hn, {
									isSelected: n.enabled,
									isDisabled: !!s.busy,
									onChange: (e) => c(n.key, { enabled: e }),
									children: J("settings:shared.enable")
								}), /* @__PURE__ */ (0, $.jsx)(N, {
									variant: "secondary",
									type: "button",
									size: "small",
									leadingIcon: xt,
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
		}), s.error ? /* @__PURE__ */ (0, $.jsx)(P, { children: s.error }) : null] }), /* @__PURE__ */ (0, $.jsxs)(I, { children: [/* @__PURE__ */ (0, $.jsx)(N, {
			variant: "secondary",
			type: "button",
			disabled: !!s.busy || n.length >= e.max_indexers,
			onClick: () => r([...n, {
				key: Ci(),
				name: "",
				url: "",
				enabled: !0,
				api_key_set: !1
			}]),
			children: J("settings:indexers.add")
		}), /* @__PURE__ */ (0, $.jsx)(N, {
			type: "submit",
			...W(s.busy === "save"),
			children: J("settings:shared.saveSettings")
		})] })]
	});
}
// src/react/settings/scraping-browser-settings.tsx
var Bp = ["window", "headless"], Vp = (e) => J(e === "headless" ? "settings:scrapingBrowser.headless" : "settings:scrapingBrowser.window");
function Hp(e) {
	let t = X({
		queryKey: gn,
		queryFn: ({ signal: e }) => Tr(e),
		enabled: e,
		refetchOnMount: "always"
	}), n = t.data?.browser_available;
	return (0, Z.useEffect)(() => {
		n !== void 0 && Ti("scrapingBrowser", { available: n });
	}, [n]), t;
}
function Up({ sources: e, receipt: t }) {
	let n = ua({
		mutationFn: (e) => U(_n, { browser_mode: e }),
		onSuccess: (e) => {
			Si.setQueryData(gn, (t) => t && {
				...t,
				browser_mode: e.browser_mode
			}), t(J("settings:shared.settingsSaved"));
		}
	}, Si), r = n.error || e.error;
	return !e.data?.browser_available && !r ? null : /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:scrapingBrowser.title"),
		children: [e.data?.browser_available ? /* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(V, {
			label: J("settings:scrapingBrowser.mode"),
			description: J("settings:scrapingBrowser.modeHelp"),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: "scrapingBrowserModeSetting",
				className: "shrink-0",
				children: /* @__PURE__ */ (0, $.jsx)(kn, {
					"aria-label": J("settings:scrapingBrowser.mode"),
					selectedKey: e.data?.browser_mode ?? "window",
					isDisabled: n.isPending,
					onSelectionChange: (e) => {
						e !== null && n.mutate(String(e));
					},
					children: Bp.map((e) => /* @__PURE__ */ (0, $.jsx)(jn, {
						id: e,
						children: Vp(e)
					}, e))
				})
			})
		}) }) : null, r ? /* @__PURE__ */ (0, $.jsx)(H, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(P, { children: G(r) })
		}) : null]
	});
}
// src/react/settings/want-search-settings.tsx
var Wp = [
	1,
	3,
	7,
	14,
	30
], Gp = [
	1,
	3,
	5,
	10,
	0
], Kp = (e) => e === 1 ? J("settings:wantSearch.daily") : J("settings:wantSearch.everyDays", { count: e }), qp = (e) => e === 0 ? J("settings:wantSearch.never") : J("settings:wantSearch.attempts", { count: e });
function Jp({ receipt: e }) {
	let t = X({
		queryKey: bn,
		queryFn: ({ signal: e }) => wr(e),
		refetchOnMount: "always"
	}), n = va("want-search"), r = !t.data || n.isPending, i = (t) => n.mutate(t, { onSuccess: () => e(J("settings:shared.settingsSaved")) }), a = n.error || t.error;
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:wantSearch.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(mn, { children: [/* @__PURE__ */ (0, $.jsx)(V, {
			label: J("settings:wantSearch.interval"),
			description: J("settings:wantSearch.intervalHelp"),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: "wantStaleSearchDaysSetting",
				className: "shrink-0",
				children: /* @__PURE__ */ (0, $.jsx)(kn, {
					"aria-label": J("settings:wantSearch.interval"),
					selectedKey: String(t.data?.wantStaleSearchDays ?? 7),
					isDisabled: r,
					onSelectionChange: (e) => {
						e !== null && i({ wantStaleSearchDays: Number(e) });
					},
					children: Wp.map((e) => /* @__PURE__ */ (0, $.jsx)(jn, {
						id: String(e),
						children: Kp(e)
					}, e))
				})
			})
		}), /* @__PURE__ */ (0, $.jsx)(V, {
			label: J("settings:wantSearch.giveUp"),
			description: J("settings:wantSearch.giveUpHelp"),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: "wantStaleAttemptLimitSetting",
				className: "shrink-0",
				children: /* @__PURE__ */ (0, $.jsx)(kn, {
					"aria-label": J("settings:wantSearch.giveUp"),
					selectedKey: String(t.data?.wantStaleAttemptLimit ?? 3),
					isDisabled: r,
					onSelectionChange: (e) => {
						e !== null && i({ wantStaleAttemptLimit: Number(e) });
					},
					children: Gp.map((e) => /* @__PURE__ */ (0, $.jsx)(jn, {
						id: String(e),
						children: qp(e)
					}, e))
				})
			})
		})] }), a ? /* @__PURE__ */ (0, $.jsx)(H, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(P, { children: G(a) })
		}) : null]
	});
}
// src/react/settings/cover-fallback-settings.tsx
function Yp({ receipt: e }) {
	let t = X({
		queryKey: bn,
		queryFn: ({ signal: e }) => wr(e),
		refetchOnMount: "always"
	}), n = va("cover-fallback"), r = n.error || t.error;
	return /* @__PURE__ */ (0, $.jsxs)(B, {
		title: J("settings:coverFallback.title"),
		children: [/* @__PURE__ */ (0, $.jsx)(mn, { children: /* @__PURE__ */ (0, $.jsx)(V, {
			label: J("settings:coverFallback.javdb"),
			description: J("settings:coverFallback.javdbHelp"),
			children: /* @__PURE__ */ (0, $.jsx)(Hn, {
				"aria-label": J("settings:coverFallback.javdb"),
				isSelected: t.data?.javdbCoverFallback === !0,
				isDisabled: !t.data || n.isPending,
				onChange: (t) => n.mutate({ javdbCoverFallback: t }, { onSuccess: () => e(J("settings:shared.settingsSaved")) })
			})
		}) }), r ? /* @__PURE__ */ (0, $.jsx)(H, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(P, { children: G(r) })
		}) : null]
	});
}
// src/react/settings/source-settings.tsx
function Xp({ data: e, receipt: t, active: n, issues: r }) {
	let i = Hp(n);
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [r, /* @__PURE__ */ (0, $.jsx)(jl, { entries: [
		{
			id: "pt-connections",
			label: J("manage:pt.connections"),
			content: /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: n && /* @__PURE__ */ (0, $.jsx)(kl, {}) })
		},
		{
			id: "pt-subscriptions",
			label: J("manage:pt.subscriptions"),
			content: /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: n && /* @__PURE__ */ (0, $.jsx)(ln, {}) })
		},
		{
			id: "sources-credentials",
			label: J("settings:sourceSettings.sourcesLink"),
			content: /* @__PURE__ */ (0, $.jsx)("div", {
				"data-guide-target": "sources",
				children: /* @__PURE__ */ (0, $.jsx)(Je, {
					href: "/sources",
					variant: "secondary",
					children: J("settings:sourceSettings.sourcesLink")
				})
			})
		},
		{
			id: "sources-follow-fetch",
			label: J("settings:followFetch.title"),
			content: /* @__PURE__ */ (0, $.jsx)(lf, {})
		},
		(i.data?.browser_available || i.isError) && {
			id: "sources-scraping-browser",
			label: J("settings:scrapingBrowser.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Up, {
				sources: i,
				receipt: t
			})
		},
		{
			id: "sources-covers",
			label: J("settings:coverFallback.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Yp, { receipt: t })
		},
		e.entry_links && {
			id: "sources-entry-links",
			label: J("settings:entryLinks.title"),
			content: /* @__PURE__ */ (0, $.jsx)(jp, {
				initial: e.entry_links,
				receipt: t
			})
		},
		{
			id: "sources-indexers",
			label: J("settings:indexers.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Ip, { receipt: t })
		},
		{
			id: "sources-want-search",
			label: J("settings:wantSearch.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Jp, { receipt: t })
		}
	] })] });
}
// src/react/settings/configuration-panel.ts
var Zp = "flex flex-col gap-6";
function Qp(e) {
	return {
		className: e.active ? `${Zp} ui-board-group-active` : Zp,
		"data-board-group": String(e.index),
		id: e.id,
		role: "tabpanel",
		"aria-labelledby": e.labelledBy
	};
}
// src/react/settings/configuration-shape.ts
function $p(e) {
	let t = e.downloads;
	return t ? {
		localDownload: !0,
		localFolderPicker: sl(t.qbittorrent?.address ?? "")
	} : null;
}
function em(e) {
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
function tm(e) {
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
function nm({ receipt: e, reopenTutorial: t, section: n = "", diagnostics: r }) {
	let i = X({
		queryKey: Ye,
		queryFn: ({ signal: e }) => xr(e)
	}), a = i.data;
	return a ? /* @__PURE__ */ (0, $.jsx)(om, {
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
		children: /* @__PURE__ */ (0, $.jsx)(z, {
			tone: "error",
			title: J("settings:configurationPage.loadFailedTitle"),
			children: i.error ? G(i.error) : J("settings:configurationPage.loadFailed")
		})
	});
}
function rm({ data: e, sections: t, reload: n, refreshing: r }) {
	return /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: t.map((t) => {
		let i = e.section_errors?.[t];
		return i ? /* @__PURE__ */ (0, $.jsx)(z, {
			tone: "error",
			title: i.title,
			action: /* @__PURE__ */ (0, $.jsx)(N, {
				variant: "secondary",
				size: "small",
				onClick: n,
				...W(r),
				children: J("settings:shared.reload")
			}),
			children: i.message
		}, t) : null;
	}) });
}
var im = "(max-width:1100px)", am = 0;
function om({ data: e, receipt: t, reopenTutorial: n, section: r, diagnostics: i, reload: a, refreshing: o }) {
	let [s] = (0, Z.useState)(() => `board-tabs-${++am}`), [c, l] = (0, Z.useState)(r), u = (0, Z.useRef)(null), d = (0, Z.useRef)(null), f = (0, Z.useRef)(c);
	(0, Z.useEffect)(() => {
		l(r);
	}, [r]), (0, Z.useEffect)(() => {
		let t = $p(e);
		t && Ti("downloads", t), Ti("network", em(e)), Ti("maintenance", tm(e));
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
		let r = matchMedia(im).matches ? e.getBoundingClientRect().bottom + 8 : n;
		window.scrollTo(0, Math.max(0, window.scrollY + t.getBoundingClientRect().top - r));
	}, [c]);
	let p = (e) => {
		l(e), Ui(Hi(e), {
			replace: !0,
			state: gi.navigation.location.state
		});
	}, [m, h] = (0, Z.useState)(() => matchMedia(im).matches);
	(0, Z.useEffect)(() => {
		let e = matchMedia(im), t = () => h(e.matches);
		return e.addEventListener("change", t), () => e.removeEventListener("change", t);
	}, []);
	let g = {
		data: e,
		receipt: t
	}, _ = (t) => /* @__PURE__ */ (0, $.jsx)(rm, {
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
			title: Xe.library,
			body: () => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [_([
				"media_sources",
				"library_count",
				"push_discovery"
			]), /* @__PURE__ */ (0, $.jsx)(Bf, { ...g })] })
		},
		{
			id: "sources",
			title: Xe.subscriptions,
			body: (e) => /* @__PURE__ */ (0, $.jsx)(Xp, {
				...g,
				active: e,
				issues: _(["entry_links"])
			})
		},
		{
			id: "ai",
			title: Xe.ai,
			body: (e) => /* @__PURE__ */ (0, $.jsx)(Ve, {
				active: e,
				receipt: t
			})
		},
		...b || e.section_errors?.downloads ? [{
			id: "downloads",
			title: Xe.downloads,
			body: (e) => /* @__PURE__ */ (0, $.jsx)(Yl, {
				initial: b,
				receipt: t,
				active: e,
				issues: _(["downloads"])
			})
		}] : [],
		...y ? [{
			id: "network",
			title: Xe.network,
			body: () => /* @__PURE__ */ (0, $.jsx)(Op, {
				...g,
				issues: _(v)
			})
		}] : [],
		{
			id: "maintenance",
			title: Xe.maintenance,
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
			]), /* @__PURE__ */ (0, $.jsx)(Xd, {
				...g,
				active: e,
				reopenTutorial: n
			})] })
		},
		{
			id: "diagnostics",
			title: Xe.diagnostics,
			body: (e) => e ? i : void 0
		}
	], S = Math.max(0, x.findIndex((e) => e.title === Pi(c)));
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		ref: u,
		className: "ui-configpage",
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			ref: d,
			className: "ui-board-local-nav",
			"data-section-nav": "",
			children: /* @__PURE__ */ (0, $.jsx)(Rn, {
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
			}, a = fr(e);
			return /* @__PURE__ */ (0, $.jsxs)("div", {
				...Qp(i),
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
export { nm as ConfigurationPage };

//# debugId=038f4814-705a-413f-9287-ab127fa04322