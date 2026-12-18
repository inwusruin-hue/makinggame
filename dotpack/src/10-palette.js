/* ==========================================================================
 * 10-palette : 속성 14종 + 팔레트 조립
 * ========================================================================== */
var ELEMENTS = [
  { key: 'fire',   name: '화염', glow: '#ffa040', aura: '#ff6a1f', cloth: '#9a2a1c', trim: '#e08a2e', tint: '#c45a2c', mix: .2,  dark: '#3a1410', fx: 'flame' },
  { key: 'frost',  name: '빙결', glow: '#9ff6ff', aura: '#62d9ff', cloth: '#2c5f98', trim: '#b4e8ff', tint: '#86bfe0', mix: .34, dark: '#13243c', fx: 'snow' },
  { key: 'storm',  name: '뇌전', glow: '#fff27a', aura: '#ffe04a', cloth: '#363c8c', trim: '#ecd35a', tint: '#8c88cc', mix: .18, dark: '#191b3c', fx: 'spark' },
  { key: 'venom',  name: '맹독', glow: '#c2ff45', aura: '#86e52c', cloth: '#3e6a1e', trim: '#a8cc3a', tint: '#73a02c', mix: .3,  dark: '#15250c', fx: 'bubble' },
  { key: 'shadow', name: '암흑', glow: '#cf8cff', aura: '#9255ff', cloth: '#3b2558', trim: '#9472d6', tint: '#54426f', mix: .38, dark: '#140d22', fx: 'smoke' },
  { key: 'holy',   name: '신성', glow: '#fff3b0', aura: '#ffd86b', cloth: '#e2d6bc', trim: '#e4b448', tint: '#e8d6a8', mix: .2,  dark: '#3a3122', fx: 'mote' },
  { key: 'earth',  name: '대지', glow: '#ffc768', aura: '#d0954e', cloth: '#6e4c2c', trim: '#b0905c', tint: '#8f6f47', mix: .24, dark: '#241a10', fx: 'rock' },
  { key: 'blood',  name: '혈기', glow: '#ff4a5c', aura: '#e0243f', cloth: '#73101f', trim: '#c23a50', tint: '#9c3242', mix: .28, dark: '#2a070d', fx: 'drip' },
  { key: 'arcane', name: '비전', glow: '#ff8cf4', aura: '#c860ff', cloth: '#4e2b8c', trim: '#e290ff', tint: '#8c5db2', mix: .25, dark: '#1d1035', fx: 'rune' },
  { key: 'void',   name: '공허', glow: '#5cffe4', aura: '#2fbfcf', cloth: '#171c3e', trim: '#3f7395', tint: '#2f3459', mix: .44, dark: '#080a18', fx: 'star' },
  { key: 'wind',   name: '질풍', glow: '#e0fff0', aura: '#93ecc4', cloth: '#3f826c', trim: '#c4f4dc', tint: '#a0ccb9', mix: .2,  dark: '#13281f', fx: 'gust' },
  { key: 'magma',  name: '용암', glow: '#ffb838', aura: '#ff6d00', cloth: '#2e1e1b', trim: '#e2681e', tint: '#4c2e28', mix: .42, dark: '#160b08', fx: 'ember', veins: 1 },
  { key: 'soul',   name: '영혼', glow: '#a6ffdc', aura: '#58d8b3', cloth: '#2e4b54', trim: '#93dcc8', tint: '#a3cdc4', mix: .44, dark: '#0e1c20', fx: 'wisp', ghost: 1 },
  { key: 'plague', name: '역병', glow: '#e9ff70', aura: '#bac638', cloth: '#5c5524', trim: '#a99d3e', tint: '#928c4c', mix: .3,  dark: '#1d1b0b', fx: 'fly' }
];
var ELEMENT_INDEX = {};
ELEMENTS.forEach(function (e, i) { ELEMENT_INDEX[e.key] = i; });

/* 재질 기본색 (몸 정의가 덮어씀) */
var BASE_COLORS = {
  skin: '#6f9a3c', skin2: '#c9b07a', cloth: '#6a3a2a', trim: '#c49a4a', leather: '#6e4a2e',
  metal: '#8e97aa', gold: '#d8a83e', bone: '#dcd2b4', hair: '#3a2a2a', dark: '#2a2236',
  flesh: '#b8414e', stone: '#7e7c8c', wood: '#7c5634', gem: '#ff4060', white: '#f4f0e8', fur: '#8a6e52', steel: '#6f7889'
};

/* 팔레트 조립: body = 몸 색 정의, el = 속성, opt.elite */
function buildPalette(body, el, opt) {
  opt = opt || {};
  var C = {}, k;
  for (k in BASE_COLORS) C[k] = BASE_COLORS[k];
  if (body && body.colors) for (k in body.colors) C[k] = body.colors[k];
  var pal = new Array(NMAT * NS + 1);
  pal[0] = [0, 0, 0, 0];
  var tintAmt = el ? el.mix * (body && body.tintScale != null ? body.tintScale : 1) : 0;
  function tinted(hex, amt) { return el ? mixc(hex2rgb(hex), hex2rgb(el.tint), amt) : hex2rgb(hex); }
  var skin = tinted(C.skin, tintAmt), skin2 = tinted(C.skin2, tintAmt * .6);
  var cloth = el ? mixc(hex2rgb(C.cloth), hex2rgb(el.cloth), body && body.clothMix != null ? body.clothMix : body && body.keepCloth ? .35 : .8) : hex2rgb(C.cloth);
  /* 천이 피부와 너무 비슷하면 천을 어둡게 (실루엣 구분) */
  var hs = rgb2hsl(skin), hc = rgb2hsl(cloth), dh = abs(((hs[0] - hc[0] + 540) % 360) - 180);
  if (!(body && body.noClothFix) && dh < 50 && abs(hs[2] - hc[2]) < .24) cloth = hsl2rgb(hc[0] + (hc[0] > hs[0] ? 26 : -26), min(1, hc[1] + .05), min(hc[2], hs[2]) * .58);
  var bm = function (k, d) { return body && body[k] != null ? body[k] : d; };
  var trim = el ? mixc(hex2rgb(C.trim), hex2rgb(el.trim), bm('trimMix', .55)) : hex2rgb(C.trim);
  var dark = el ? mixc(hex2rgb(C.dark), hex2rgb(el.dark), bm('darkMix', .55)) : hex2rgb(C.dark);
  var hair = el && body && body.hairTint ? mixc(hex2rgb(C.hair), hex2rgb(el.aura), body.hairTint) : hex2rgb(C.hair);
  var stone = tinted(C.stone, tintAmt * .7), metal = tinted(C.metal, el ? bm('metalMix', .12) : 0);
  var glow = C.glow || (el ? el.glow : '#ff5040'), aura = C.aura || (el ? el.aura : '#ff5040');
  if (opt.elite) { trim = mixc(trim, hex2rgb('#ffd56a'), .35); }
  var R = {};
  R[M.SKIN] = rampOf(skin); R[M.SKIN2] = rampOf(skin2); R[M.CLOTH] = rampOf(cloth); R[M.TRIM] = rampOf(trim);
  R[M.LEATHER] = rampOf(C.leather); R[M.METAL] = rampOf(metal, 'metal'); R[M.GOLD] = rampOf(C.gold, body && body.goldMetal ? 'gold' : null);
  R[M.BONE] = rampOf(C.bone); R[M.HAIR] = rampOf(hair); R[M.GLOW] = rampOf(glow, 'glow'); R[M.DARK] = rampOf(dark);
  R[M.FLESH] = rampOf(C.flesh); R[M.STONE] = rampOf(stone); R[M.WOOD] = rampOf(C.wood); R[M.AURA] = rampOf(aura, 'glow');
  R[M.GEM] = rampOf(C.gemGlow || (el ? el.glow : C.gem), 'glow'); R[M.EYE] = rampOf(C.eye || glow, 'glow'); R[M.WHITE] = rampOf(C.white);
  R[M.FUR] = rampOf(tinted(C.fur, tintAmt * .5));
  R[M.STEEL] = rampOf(C.steel, 'metal');
  var out = mixc([13, 9, 21], el ? hex2rgb(el.dark) : [13, 9, 21], .25);
  if (C.out) out = hex2rgb(C.out);
  R[M.OUT] = [out, out, out, out, out, out, out, out];
  for (var m = 0; m < NMAT; m++) for (var s = 0; s < NS; s++) pal[CI(m, s)] = R[m][s].slice(0, 3);
  /* 망령 속성: 천·어둠 재질 반투명 */
  if (el && el.ghost && body && body.ghostly) {
    [M.CLOTH, M.DARK].forEach(function (mm) { for (var s = 1; s < NS; s++) { var c = pal[CI(mm, s)]; pal[CI(mm, s)] = [c[0], c[1], c[2], 214]; } });
  }
  return pal;
}
