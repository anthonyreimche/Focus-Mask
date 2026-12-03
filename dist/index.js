//#region src/ids.ts
var e = "focus-mask", t = `${e}.stage`, n = `${e}.toggle`, r = `${e}.toolbar`, i = "fmShow", a = "fmSharpRatio2", o = "fmEdgeGate", s = (e) => `${t}.${e}`;
function c(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = (t << 5) - t + e.charCodeAt(n) | 0;
	return `u_${(t >>> 0).toString(36).slice(0, 4)}_stageResult`;
}
//#endregion
//#region src/measure.ts
var l = 3072, u = .5, ee = .5, d = [.03, .15], f = .06, te = 1.15, ne = 1.3, re = .001, p = [.5, 3];
function m(e) {
	let t = 1 / (1 + .3275911 * Math.abs(e)), n = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-e * e);
	return e < 0 ? -n : n;
}
var h = (e) => .5 * (1 + m(e / Math.SQRT2));
function g(e) {
	let t = Math.hypot(1, e), n = Math.hypot(2, e);
	return (h(1 / t) - .5) / (h(1 / n) - .5);
}
function _(e) {
	let t = Math.min(Math.max(e, 0), 100) / 100;
	return p[0] + t * (p[1] - p[0]);
}
var v = (e) => g(_(e)) ** 2, y = (te * g(0)) ** 2;
function b(e) {
	return re * Math.sqrt((e !== void 0 && Number.isFinite(e) && e > 100 ? e : 100) / 100);
}
function x(e, t, n) {
	let r = Array.from({ length: 2 * n + 1 }, (r, i) => Math.exp(-(((i - n) * t) ** 2) / (2 * e * e))), i = r.reduce((e, t) => e + t, 0);
	return r.map((e) => e / i);
}
//#endregion
//#region src/prefs.ts
var S = {
	green: {
		label: "Green",
		rgb: [
			.2,
			1,
			.2
		]
	},
	red: {
		label: "Red",
		rgb: [
			1,
			.15,
			.15
		]
	},
	yellow: {
		label: "Yellow",
		rgb: [
			1,
			.9,
			.1
		]
	},
	cyan: {
		label: "Cyan",
		rgb: [
			.1,
			.85,
			1
		]
	},
	white: {
		label: "White",
		rgb: [
			1,
			1,
			1
		]
	}
}, C = {
	sensitivity: "sensitivity",
	style: "style",
	colour: "colour"
}, w = {
	sensitivity: 40,
	style: "tint",
	colour: "green"
}, T = {
	tint: "Tint",
	edges: "Edges"
}, E = (e) => e === "tint" || e === "edges", D = (e) => typeof e == "string" && Object.hasOwn(S, e), O = (e) => Math.round(Math.min(Math.max(e, 0), 100));
function k(e) {
	let t = e.get(C.sensitivity, w.sensitivity), n = e.get(C.style, w.style), r = e.get(C.colour, w.colour);
	return {
		sensitivity: typeof t == "number" && Number.isFinite(t) ? O(t) : w.sensitivity,
		style: E(n) ? n : w.style,
		colour: D(r) ? r : w.colour
	};
}
var ie = [
	{
		key: C.sensitivity,
		label: "Sensitivity",
		hint: "Higher lets slightly soft detail count as in focus.",
		type: "number",
		default: w.sensitivity,
		min: 0,
		max: 100,
		step: 1
	},
	{
		key: C.style,
		label: "Style",
		type: "select",
		default: w.style,
		options: Object.keys(T).map((e) => ({
			value: e,
			label: T[e]
		}))
	},
	{
		key: C.colour,
		label: "Colour",
		type: "select",
		default: w.colour,
		options: Object.keys(S).map((e) => ({
			value: e,
			label: S[e].label
		}))
	}
], A, j;
function M(e) {
	j = e, A = e.react;
}
//#endregion
//#region src/glsl.ts
function N(e) {
	let t = e.toPrecision(10);
	if (/e/i.test(t)) {
		let [e, n] = t.split(/e/i);
		return `${e.includes(".") ? e : `${e}.0`}e${Number(n)}`;
	}
	return t.includes(".") ? t.replace(/0+$/, "").replace(/\.$/, ".0") : `${t}.0`;
}
var P = N;
function ae(e) {
	return `float fmTexelsPerRef() { return max(max(1.0 / uTexel.x, 1.0 / uTexel.y) / ${P(e)}, 1.0); }`;
}
var oe = "vec3 fmLin = sign(c) * srgbToLinear(abs(c));\nc = vec3(sqrt(max(luma(fmLin), 0.0)), 0.0, 0.0);", F = (e, t) => P(e - t);
function I(e, t) {
	let n = x(1, u, 12), r = x(2, u, 12), i = [
		`vec2 fmStep = ${e === "x" ? "vec2(uTexel.x, 0.0)" : "vec2(0.0, uTexel.y)"} * (fmTexelsPerRef() * ${P(u)});`,
		"float fmFine = 0.0;",
		"float fmCoarse = 0.0;",
		"vec2 fmTap;"
	];
	for (let e = 0; e < n.length; e++) {
		let a = `readPrev(vUv + ${F(e, 12)} * fmStep)`;
		i.push(t ? `fmTap = vec2(${a}.r);` : `fmTap = ${a}.rg;`), i.push(`fmFine += ${P(n[e])} * fmTap.x;`, `fmCoarse += ${P(r[e])} * fmTap.y;`);
	}
	return i.push("c = vec3(fmFine, fmCoarse, 0.0);"), i.join("\n");
}
function se() {
	return `vec2 fmDx = vec2(uTexel.x, 0.0) * (fmTexelsPerRef() * ${P(1)});
vec2 fmDy = vec2(0.0, uTexel.y) * (fmTexelsPerRef() * ${P(1)});
vec2 fmGx = 0.5 * (readPrev(vUv + fmDx).rg - readPrev(vUv - fmDx).rg);
vec2 fmGy = 0.5 * (readPrev(vUv + fmDy).rg - readPrev(vUv - fmDy).rg);
float fmFine2 = fmGx.x * fmGx.x + fmGy.x * fmGy.x;
float fmCoarse2 = fmGx.y * fmGx.y + fmGy.y * fmGy.y;
float fmR2 = fmFine2 / max(fmCoarse2, 1e-20);
float fmWeight = smoothstep(${o}, 2.0 * ${o}, sqrt(fmCoarse2))
  * smoothstep(${a} * ${P(1 - f)}, ${a} * ${P(1 + f)}, fmR2)
  * (1.0 - smoothstep(${P(y)}, ${P(y * ne)}, fmR2));
c = vec3(fmWeight, fmWeight, 0.0);`;
}
function L(e) {
	let t = x(4, 1, 12), n = [`vec2 fmStep = ${e === "x" ? "vec2(uTexel.x, 0.0)" : "vec2(0.0, uTexel.y)"} * (fmTexelsPerRef() * ${P(1)});`, "float fmSpread = 0.0;"];
	for (let e = 0; e < t.length; e++) n.push(`fmSpread += ${P(t[e])} * readPrev(vUv + ${F(e, 12)} * fmStep).g;`);
	return n.push("c = vec3(c.r, fmSpread, 0.0);"), n.join("\n");
}
var R = [
	-1,
	0,
	1
].flatMap((e) => [
	-1,
	0,
	1
].map((t) => [t, e]));
function z(e = t) {
	let n = c(e), r = R.map(([e, t]) => `  fmEdge = max(fmEdge, textureLod(${n}, srcUv + fmFoot * vec2(${P(e)}, ${P(t)}), 0.0).r);`);
	return [
		`if (${i}.a > ${P(.5)}) {`,
		"  vec2 fmFoot = fwidth(srcUv) * (1.0 / 3.0);",
		"  float fmEdge = 0.0;",
		...r,
		`  float fmAlpha = ${i}.a > ${P(1.5)}`,
		"    ? clamp(fmEdge, 0.0, 1.0)",
		`    : ${P(ee)} * smoothstep(${P(d[0])}, ${P(d[1])}, textureLod(${n}, srcUv, 0.0).g);`,
		`  if (fmAlpha > 0.0) c = mix(c, ${i}.rgb, fmAlpha);`,
		"}"
	].join("\n");
}
//#endregion
//#region src/stage.ts
var B = 1e3;
function V(e = l, n = t) {
	let r = ae(e), s = (e, t = {}) => ({
		glsl: e,
		helpers: r,
		...t
	});
	return {
		id: n,
		name: "Focus Mask",
		phase: "output-encode",
		priority: B,
		space: { encoding: "perceptual" },
		viewOnly: !0,
		presetScope: "per-image",
		glsl: z(n),
		uniforms: [{
			key: i,
			glslType: "vec4",
			default: [
				0,
				0,
				0,
				0
			]
		}],
		passes: [
			s(oe),
			s(I("x", !0)),
			s(I("y", !1)),
			s(se(), { uniforms: [{
				key: a,
				glslType: "float",
				default: v(40)
			}, {
				key: o,
				glslType: "float",
				default: b(void 0)
			}] }),
			s(L("x")),
			s(L("y"))
		]
	};
}
//#endregion
//#region src/view.ts
function H(e, t) {
	return {
		[s(i)]: [...S[e.colour].rgb, e.style === "edges" ? 2 : 1],
		[s(a)]: v(e.sensitivity),
		[s(o)]: b(t)
	};
}
var U = null, W = [];
function G() {
	if (!U) throw Error("[focus-mask] viewStore() called before activate()");
	return U;
}
function ce() {
	let e = j.stores.useDevelopStore.getState().photoId;
	return e ? j.stores.useCatalogStore.getState().photos.find((t) => t.id === e) : void 0;
}
var K = "null";
function q() {
	let { on: e, prefs: t } = G().getState(), n = e ? H(t, ce()?.exif.iso) : null, r = JSON.stringify(n);
	r !== K && (K = r, j.develop.setViewValues(n));
}
var J = 2e3, Y = null, X = null;
function le(e) {
	if (typeof requestIdleCallback == "function") {
		let t = requestIdleCallback(e, { timeout: J });
		return () => cancelIdleCallback(t);
	}
	let t = setTimeout(e, J);
	return () => clearTimeout(t);
}
function Z() {
	let e = j.stores.useDevelopStore.getState().photoId;
	!X && e && e !== Y && Q() && (X = le(() => {
		X = null;
		let e = j.stores.useDevelopStore.getState().photoId;
		e && Q() && (Y = e, G().getState().on || j.develop.prewarmStages());
	}));
}
function ue() {
	K = "null", U = j.stores.create((e, t) => ({
		on: !1,
		prefs: k(j.settings),
		toggle: () => e({ on: !t().on })
	}));
	let e = U;
	W = [
		e.subscribe(q),
		j.settings.onChange(() => e.setState({ prefs: k(j.settings) })),
		j.stores.useDevelopStore.subscribe((t, n) => {
			t.photoId !== n.photoId && (e.getState().on && q(), Z());
		}),
		j.stores.useUIStore.subscribe((e, t) => {
			e.activeModule !== t.activeModule && Z();
		}),
		j.stores.useCatalogStore.subscribe((t, n) => {
			t.photos !== n.photos && e.getState().on && q();
		})
	], Z();
}
function de() {
	for (let e of W) e();
	W = [], X?.(), X = null, Y = null, U?.getState().on && j.develop.setViewValues(null), U = null, K = "null";
}
function Q() {
	return j.navigation.current() === "develop" && !!j.stores.useDevelopStore.getState().photoId;
}
//#endregion
//#region src/Toolbar.tsx
var fe = 8;
function pe() {
	let { Field: e, SegmentedControl: t, Select: n, Stack: r } = j.ui, { Slider: i } = j.components, a = G()((e) => e.prefs);
	return /* @__PURE__ */ A.createElement(r, { gap: 8 }, /* @__PURE__ */ A.createElement(i, {
		label: "Sensitivity",
		value: a.sensitivity,
		min: 0,
		max: 100,
		step: 1,
		defaultValue: 40,
		onChange: (e) => j.settings.set(C.sensitivity, O(e))
	}), /* @__PURE__ */ A.createElement(e, { label: "Style" }, /* @__PURE__ */ A.createElement(t, {
		value: a.style,
		onChange: (e) => j.settings.set(C.style, e),
		options: Object.keys(T).map((e) => ({
			value: e,
			label: T[e]
		}))
	})), /* @__PURE__ */ A.createElement(e, { label: "Colour" }, /* @__PURE__ */ A.createElement(n, {
		value: a.colour,
		ariaLabel: "Highlight colour",
		onChange: (e) => j.settings.set(C.colour, e),
		options: Object.keys(S).map((e) => ({
			value: e,
			label: S[e].label
		}))
	})));
}
function me() {
	let e = G(), t = e((e) => e.on), r = e((e) => e.toggle), [i, a] = A.useState(!1), o = A.useCallback(() => a(!1), []), s = A.useRef(null), { StatusButton: c } = j.ui, { Popover: l } = j.components, u = j.keybindings.getBinding(n);
	return /* @__PURE__ */ A.createElement("span", {
		ref: s,
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: fe
		}
	}, /* @__PURE__ */ A.createElement(c, {
		pressed: t,
		onClick: r,
		"aria-label": "Toggle focus mask",
		title: `Focus mask${u ? ` (${u})` : ""}: highlight what is in sharp focus`
	}, "Focus"), /* @__PURE__ */ A.createElement(c, {
		expanded: i,
		onClick: () => a(!i),
		"aria-label": "Focus mask options",
		title: "Focus mask options"
	}, "▾"), /* @__PURE__ */ A.createElement(l, {
		open: i,
		onClose: o,
		ariaLabel: "Focus mask options",
		anchor: s,
		placement: "top-end",
		width: 232
	}, /* @__PURE__ */ A.createElement(pe, null)));
}
//#endregion
//#region src/index.tsx
var $ = null;
function he(e) {
	M(e), ue(), $ = e, e.registerProcessingStage(V()), e.registerSlot({
		id: r,
		slot: "develop-toolbar",
		component: me
	}), e.registerKeybinding({
		id: n,
		label: "Focus mask",
		category: "Develop",
		defaultCombo: "Shift+F",
		handler: () => {
			Q() && G().getState().toggle();
		}
	}), e.registerSettings({
		title: "Focus Mask",
		fields: ie,
		keywords: [
			"focus",
			"peaking",
			"sharpness"
		]
	});
}
function ge() {
	let e = $;
	if (e) {
		$ = null;
		try {
			de(), e.unregisterProcessingStage(t);
		} catch (e) {
			console.warn("[focus-mask] deactivate failed:", e);
		}
	}
}
//#endregion
export { e as EXTENSION_ID, he as activate, ge as deactivate };

//# sourceMappingURL=index.js.map