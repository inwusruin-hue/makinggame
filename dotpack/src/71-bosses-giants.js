/* ==========================================================================
 * 71-bosses-giants : 인간형 레이드 보스 — 거신 타이탄 · 흑철군주 · 망령왕 · 칠흑의 일곱 왕
 *  (분위기만 참고한 독창 디자인. 실제 작품의 이름·외형을 옮기지 않음)
 * ========================================================================== */

/* ---------------- 공용: 판금 몸통 ---------------- */
function plateTorso(r, P, C, o) {
  o = o || {};
  var T = TF(P), s = P.sc, mt = o.mat || M.METAL, tr = o.trim == null ? M.GOLD : o.trim;
  /* 속옷(사슬) */
  tpoly(r, T, [-4.6, -.12, 4.4, -.12, 4.8, 1.02, -4.8, 1.02], M.DARK, { n: [0, -.1, 1], tex: chainTex, bias: -.1 });
  r.commit();
  /* 목가리개 */
  var g = T(-.4, -.02); r.ell(g[0], g[1], 3.4 * s, 1.8 * s, mt, plateOpt({ bias: -.05 }));
  r.commit();
  /* 흉갑 */
  tpoly(r, T, [-5.2, .02, 5.4, .02, 6.4, .3, 5.6, .6, 4.6, .66, -4.8, .68, -6, .54, -6.6, .28], mt, plateOpt({ n: [-.34, -.42, .84], bevel: 1, grad: [0, 1, 1.1] }));
  tline(r, T, [-1.9, .06, -1.6, .64], mt, 7, { only: 1 });
  tline(r, T, [-1.4, .06, -1.1, .64], mt, 2, { only: 1 });
  tline(r, T, [-6.2, .42, -3.8, .48, -1.7, .42], mt, 1, { only: 1 });
  tline(r, T, [-1.4, .42, 1.6, .48, 5.6, .4], mt, 1, { only: 1 });
  tline(r, T, [-6.2, .36, -3.8, .42, -1.9, .36], mt, 6, { only: 1 });
  if (o.seam) { tline(r, T, [-6.5, .29, -5.3, .05], M.GLOW, 6, { only: 1 }); tline(r, T, [-4.6, .66, 4.6, .64], M.GLOW, 5, { only: 1 }); }
  r.commit();
  /* 복부 겹판 3장 */
  for (var i = 0; i < 3; i++) {
    var t0 = .62 + i * .075;
    tpoly(r, T, [-5.1 + i * .2, t0, 4.7 - i * .2, t0 - .01, 4.8 - i * .2, t0 + .085, -5.2 + i * .2, t0 + .09], mt, plateOpt({ n: [-.3, -.15 + i * .1, .92], bevel: 1, bias: -.03 * i }));
    if (o.seam) tline(r, T, [-5 + i * .2, t0 + .085, 4.6 - i * .2, t0 + .08], M.GLOW, 4, { only: 1 });
    r.commit();
  }
  /* 가슴 문장 */
  var e = T(-1.6, .24);
  if (o.emblem) o.emblem(r, e[0], e[1], s, P);
  else { r.ell(e[0], e[1], 1.5 * s, 1.3 * s, tr, plateOpt()); r.ell(e[0], e[1], .8 * s, .75 * s, M.GEM, { flat: .5, spec: .3 }); r.put(round(e[0] - .4 * s), round(e[1] - .4 * s), M.WHITE, 7); }
  r.commit();
  bossBelt(r, T, P, { mat: o.belt || M.LEATHER, buckle: o.buckle, buckleMat: tr });
  r.commit();
  if (o.tabard != null) tabard(r, T, P, o.tabard, { trim: tr, len: o.tabardLen, sigil: o.sigil });
  r.commit();
  if (o.tassets !== false) tassets(r, T, P, mt, { trim: tr });
  return T;
}

/* ---------------- 1. 거신 타이탄 ---------------- */
bossBody({
  key: 'titan', name: '거신 타이탄', title: '고대 룬의 수호 거신', element: 'earth', weapon: 'b_maul', geo: 5.6,
  hipY: 12.4, hipW: 2.8, thigh: 6.4, shin: 6.5, legR: [3.1, 2.65, 2.45], torsoH: 12.4, shW: 6.6, upper: 5.6, fore: 5.6, armR: [2.75, 2.55, 2.45],
  headDX: -2.2, headDY: 4.2, headR: 3.4, stride: 2.2, lift: 1.3, bob: 4, shadowW: 26, twoHand: 3.2,
  colors: { stone: '#7e7468', skin: '#7e7468', gold: '#a8692c', cloth: '#6a2e24', leather: '#4a3426', dark: '#2a2420', glow: '#86f2ff', aura: '#52c8ea', trim: '#c08848' },
  tintScale: 0, auraKind: 'rune',
  keys: bossKeys(K_SLAM, K_ROAR),
  handOpt: { handMat: M.STONE, handScale: 1.2 },
  legDraw: function (r, P, C, i, L, near) {
    plateLeg(r, P, C, i, L, near, { mat: M.STONE, stone: 1, thighTex: stoneTex(41 + i), shinTex: stoneTex(43 + i), kneeMat: M.GOLD, foot: 'stone', footMat: M.STONE, footTex: stoneTex(47) });
  },
  armDraw: function (r, P, C, A, near, ang) {
    plateArm(r, P, C, A, near, ang, { under: M.STONE, underTex: stoneTex(51), skinFore: M.STONE, skinTex: stoneTex(53), bracer: M.GOLD, elbowMat: M.STONE, pad: 'plate', padMat: M.GOLD, padGem: 1 });
  },
  torso: function (r, P, C) {
    var T = TF(P), s = P.sc;
    /* V자 몸통: 넓은 가슴, 좁은 허리, 솟은 승모근 */
    tpoly(r, T, [-2.6, -.08, -6.2, .04, -7.6, .3, -6.8, .66, -5.2, 1.0, 4.4, 1.0, 5.6, .7, 7, .3, 6.4, .02, 3, -.16, 0, -.22], M.STONE, { n: [-.3, -.45, .84], bevel: 1, grad: [0, 1, .8], tex: stoneTex(31) });
    r.commit();
    /* 가슴 덩이 */
    tpoly(r, T, [-7.2, .22, -6, .07, -2.4, .05, -1.6, .22, -1.9, .46, -6.6, .5], M.STONE, { n: [-.5, -.5, .7], bevel: 1, tex: stoneTex(33) });
    tpoly(r, T, [-1.3, .07, 3.8, .05, 5.4, .22, 4.6, .46, -1.1, .47], M.STONE, { n: [-.05, -.5, .86], bevel: 1, bias: -.05, tex: stoneTex(34) });
    r.commit();
    for (var i = 0; i < 3; i++) for (var j = 0; j < 2; j++) {
      var t0 = .52 + i * .13, u0 = -5.4 + j * 3.1 + i * .3;
      tpoly(r, T, [u0, t0, u0 + 2.8, t0, u0 + 2.7, t0 + .11, u0 + .1, t0 + .12], M.STONE, { n: [-.35 + j * .25, -.35, .87], bevel: 1, bias: -.03 * i, tex: stoneTex(35 + i * 2 + j) });
    }
    r.commit();
    /* 룬 (빛) */
    tline(r, T, [-6.2, .18, -4.4, .28, -5.4, .36, -3.4, .42], M.GLOW, 6); tline(r, T, [.6, .16, 2.4, .26, 1.2, .34, 3.2, .4], M.GLOW, 5);
    var c = T(-1.7, .3);
    for (var a = 0; a < TAU; a += .12) r.put(round(c[0] + cos(a) * 1.5 * s), round(c[1] + sin(a) * 1.5 * s), M.GLOW, 6);
    r.put(round(c[0]), round(c[1]), M.WHITE, 7); r.put(round(c[0]) - 1, round(c[1]), M.GLOW, 6); r.put(round(c[0]) + 1, round(c[1]), M.GLOW, 6); r.put(round(c[0]), round(c[1]) - 1, M.GLOW, 6); r.put(round(c[0]), round(c[1]) + 1, M.GLOW, 6);
    r.commit();
    /* 청동 가슴띠 (대각) */
    tpoly(r, T, [-6.8, .04, -5, -.02, 5.2, .8, 4.2, .92], M.GOLD, plateOpt({ n: [-.2, -.4, .88], bevel: 1 }));
    [.18, .45, .72].forEach(function (q) { var p = T(lerp(-5.9, 4.7, q), lerp(.01, .86, q)); rivet(r, p[0], p[1], M.GOLD); });
    r.commit();
    bossBelt(r, T, P, { mat: M.GOLD, buckleMat: M.GOLD });
    r.commit();
    tabard(r, T, P, M.CLOTH, { trim: M.GOLD, len: 8 });
  },
  head: function (r, P, C) {
    var s = P.sc * .84, x = P.head[0], y = P.head[1] + .6 * P.sc, tl = P.headTilt || 0;
    /* 투구 볏 (붉은 갈기) */
    r.part(function () {
      var pts = [], i, N = 9;
      for (i = 0; i <= N; i++) { var a = -2.5 + i / N * 2.3 - tl; pts.push(x + .6 * s + cos(a) * 6 * s, y + 1 * s + sin(a) * 6.4 * s); }
      for (i = N; i >= 0; i--) { a = -2.5 + i / N * 2.3 - tl; pts.push(x + .6 * s + cos(a) * 4.2 * s, y + 1 * s + sin(a) * 4.6 * s); }
      r.poly(pts, M.CLOTH, { n: [-.2, -.6, .78], grad: [0, 1, 1.2], tex: function (u, v, sh, X, Y) { return (X + (Y >> 1)) % 3 === 0 ? sh - 1 : sh; } });
    });
    /* 청동 투구 */
    r.part(function () {
      r.poly([x + 3.6 * s, y + 3.4 * s, x + 4.3 * s, y, x + 3.2 * s, y - 3.4 * s, x, y - 4.5 * s, x - 3 * s, y - 3.8 * s, x - 4.6 * s, y - 1.3 * s, x - 4.9 * s, y + 1.6 * s, x - 4.3 * s, y + 4.6 * s, x - 2.4 * s, y + 5.2 * s, x - 1.5 * s, y + 2.9 * s, x + 1.4 * s, y + 3.2 * s, x + 4.9 * s, y + 4.6 * s], M.GOLD, { n: [-.42, -.55, .72], bevel: 1, grad: [.6, 1, .9], bias: -.06 });
      for (var a = PI * 1.1; a < PI * 1.45; a += .025) r.put(round(x + cos(a) * 3.6 * s), round(y - .4 * s + sin(a) * 3.4 * s), M.GOLD, 7);
      r.line(round(x - 4.6 * s), round(y - 1.4 * s), round(x - .2 * s), round(y - 1.9 * s), M.GOLD, 6, { only: 1 });
    });
    /* T자 얼굴 틈 (어둠 속 빛나는 눈) */
    r.part(function () {
      r.poly([x - 5 * s, y - 1 * s, x - .6 * s, y - 1.3 * s, x - .6 * s, y + .2 * s, x - 3 * s, y + .4 * s, x - 3 * s, y + 3.4 * s, x - 4.2 * s, y + 3.6 * s, x - 4.2 * s, y + .4 * s, x - 5 * s, y + .3 * s], M.DARK, { shade: 1 });
      if (P.eyes !== 'shut') {
        var g = P.eyes === 'glare' ? 7 : 6;
        r.line(round(x - 4.4 * s), round(y - .4 * s), round(x - 3.3 * s), round(y - .45 * s), M.GLOW, g); r.line(round(x - 4.4 * s), round(y - .4 * s) + 1, round(x - 3.3 * s), round(y - .45 * s) + 1, M.GLOW, 4);
        r.line(round(x - 2.4 * s), round(y - .5 * s), round(x - 1.2 * s), round(y - .55 * s), M.GLOW, g - 1); r.line(round(x - 2.4 * s), round(y - .5 * s) + 1, round(x - 1.2 * s), round(y - .55 * s) + 1, M.GLOW, 3);
      }
    }, { noLine: 1 });
    r.part(function () {
      rivet(r, x - 3.6 * s, y + 4.2 * s, M.GOLD); rivet(r, x + 2.6 * s, y + 3.4 * s, M.GOLD);
      r.ell(x + 1.6 * s, y - 3 * s, .9 * s, .8 * s, M.GLOW, { flat: .4 }); r.put(round(x + 1.3 * s), round(y - 3.3 * s), M.WHITE, 7);
    }, { noLine: 1 });
  }
});

/* ---------------- 2. 흑철군주 ---------------- */
function bladeCrown(r, x, y, s, tilt, mat) {
  var B = [[-2.8, 5.2, -.42], [-1.4, 7.6, -.2], [0, 10.4, 0], [1.4, 8.4, .2], [2.6, 6.2, .42], [3.6, 4.4, .66]];
  for (var i = 0; i < B.length; i++) {
    var bx = x + B[i][0] * s, by = y - 3.4 * s, a = -PI / 2 + B[i][2] - tilt * .6, L = B[i][1] * s, w = (.95 - i * .04) * s;
    var tx = bx + cos(a) * L, ty = by + sin(a) * L, nx = -sin(a), ny = cos(a);
    r.poly([bx - nx * w, by - ny * w, bx + nx * w, by + ny * w, tx + nx * .2, ty + ny * .2], mat, plateOpt({ n: [-.4 - B[i][2] * .3, -.3, .8], bevel: 1, bias: -.08 - .04 * abs(i - 2) }));
  }
}
bossBody({
  key: 'tyrant', name: '흑철군주', title: '불타는 칼날관의 군주', element: 'magma', weapon: 'b_greatmace', geo: 5.4,
  hipY: 13, thigh: 6.7, shin: 6.8, torsoH: 12, shW: 6.6, headDY: 5.8, headR: 4, stride: 2.4, shadowW: 22,
  colors: { metal: '#3b3a46', gold: '#7c5a36', cloth: '#3a1016', leather: '#2a1c1c', dark: '#16121a', glow: '#ff8a3a', aura: '#ff5a1e', trim: '#8a5a32', gem: '#ff6a2a', steel: '#4a4a56' },
  metalMix: 0, clothMix: 0, darkMix: 0, auraKind: 'smoke',
  keys: bossKeys(K_SWEEP, K_ROAR),
  back: function (r, P, C) { bossCape(r, P, C, { ragged: 1, mat: M.CLOTH, lining: M.DARK }); },
  legDraw: function (r, P, C, i, L, near) { plateLeg(r, P, C, i, L, near, { kneeSpike: M.METAL }); },
  armDraw: function (r, P, C, A, near, ang) { plateArm(r, P, C, A, near, ang, { elbowSpike: M.METAL, pad: 'blade', padTrim: M.GOLD }); },
  handOpt: { claws: M.METAL },
  torso: function (r, P, C) {
    plateTorso(r, P, C, { seam: 1, buckle: 'skull', belt: M.DARK, tabard: M.CLOTH, tabardLen: 8.6, sigil: function (r, x, y, s) {
      r.poly([x - 1.4 * s, y - 1.6 * s, x + 1.4 * s, y - 1.6 * s, x, y + 2 * s], M.GLOW, { flat: .3 });
      r.poly([x - .7 * s, y - 1.2 * s, x + .7 * s, y - 1.2 * s, x, y + .8 * s], M.CLOTH, { flat: -.4 });
    }, emblem: function (r, x, y, s) {
      r.poly([x - 1.8 * s, y - 1.4 * s, x + 1.6 * s, y - 1.4 * s, x + 1.2 * s, y + .6 * s, x - .1 * s, y + 2.2 * s, x - 1.4 * s, y + .6 * s], M.GOLD, plateOpt({ bevel: 1 }));
      r.ell(x - .1 * s, y - .2 * s, .7 * s, .7 * s, M.GLOW, { flat: .5 });
    } });
  },
  head: function (r, P, C) {
    var s = P.sc, x = P.head[0], y = P.head[1], tilt = P.headTilt || 0;
    r.part(function () { bladeCrown(r, x + .3 * s, y, s, tilt, M.METAL); });
    r.part(function () {
      r.poly([x - 4 * s, y - 2.8 * s, x - 1.2 * s, y - 4.6 * s, x + 3 * s, y - 4.2 * s, x + 4.2 * s, y - 1.2 * s, x + 4 * s, y + 2.6 * s, x + 5.6 * s, y + 5.4 * s, x + 1.8 * s, y + 4.8 * s, x - 1.2 * s, y + 5.4 * s, x - 3.2 * s, y + 7.4 * s, x - 3.6 * s, y + 4.2 * s, x - 4.7 * s, y + .8 * s], M.METAL, plateOpt({ n: [-.4, -.4, .82], bevel: 1, grad: [0, 1, .5], bias: -.06 }));
      r.line(round(x - 3.4 * s), round(y - 3.2 * s), round(x - 4.2 * s), round(y + 3.6 * s), M.METAL, 7, { only: 1 });
      r.line(round(x - 2.6 * s), round(y - 3.6 * s), round(x - 3.2 * s), round(y + 4.4 * s), M.METAL, 2, { only: 1 });
      for (var i = 0; i < 3; i++) r.put(round(x - 2.4 * s + i * 1.1 * s), round(y + 3 * s), M.OUT, 0);
    });
    r.part(function () {
      /* 뺨 덮개 */
      r.poly([x - .6 * s, y + .8 * s, x + 2.8 * s, y + .4 * s, x + 2.4 * s, y + 4.4 * s, x + .2 * s, y + 5 * s], M.METAL, plateOpt({ n: [-.1, -.3, .95], bevel: 1, bias: -.05 }));
      rivet(r, x + 1.6 * s, y + 1.4 * s, M.GOLD);
    });
    r.part(function () {
      /* 눈 틈: 불씨 */
      var y0 = round(y - .4 * s), x0 = round(x - 4.7 * s), x1 = round(x - .4 * s);
      r.line(x0, y0 - 1, x1, y0 - 2, M.OUT, 0); r.line(x0, y0 + 2, x1, y0 + 1, M.OUT, 0);
      if (P.eyes !== 'shut') { r.line(x0, y0, x1, y0 - 1, M.GLOW, P.eyes === 'glare' ? 7 : 6); r.line(x0, y0 + 1, x1, y0, M.GLOW, 4); r.put(round(x - 3.4 * s), y0, M.WHITE, 7); }
      else { r.line(x0, y0, x1, y0 - 1, M.OUT, 0); r.line(x0, y0 + 1, x1, y0, M.OUT, 0); }
    }, { noLine: 1 });
  }
});

/* ---------------- 공용 얼굴·투구·왕관 조각 ---------------- */
/* 둥근 대투구: 가로 눈 틈 + 숨구멍 */
function greatHelm(r, P, x, y, s, o) {
  o = o || {};
  var mt = o.mat || M.METAL;
  r.part(function () {
    r.poly([x + 3.6 * s, y + 2.8 * s, x + 3.9 * s, y - .6 * s, x + 2.8 * s, y - 3.4 * s, x + .4 * s, y - 4.4 * s, x - 2.4 * s, y - 4 * s, x - 3.9 * s, y - 2.2 * s, x - 4.3 * s, y + .4 * s, x - 4.1 * s, y + 3.4 * s, x - 2.6 * s, y + 4.4 * s, x + .8 * s, y + 4.4 * s], mt, { n: [-.4, -.45, .8], bevel: 1, grad: [.5, 1, .6], bias: -.04 });
    r.line(round(x - 3.3 * s), round(y - 3.1 * s), round(x - 3.9 * s), round(y + 3.6 * s), mt, 6, { only: 1 });
    r.line(round(x - 2.8 * s), round(y - 3.4 * s), round(x - 3.3 * s), round(y + 4 * s), mt, 2, { only: 1 });
    r.line(round(x - 2.2 * s), round(y - 4 * s), round(x + 2.6 * s), round(y - 3.5 * s), mt, 6, { only: 1 });
    if (!o.noHoles) for (var i = 0; i < 3; i++) for (var j = 0; j < 2; j++) r.put(round(x - 3.6 * s + i * .9 * s), round(y + 1.6 * s + j * 1 * s), M.OUT, 0);
    rivet(r, x + 2.2 * s, y + 1.4 * s, o.trim || M.GOLD);
  });
  eyeSlit(r, P, x - 4.4 * s, x - .6 * s, y - .9 * s, s);
}
function eyeSlit(r, P, x0, x1, y0, s) {
  r.part(function () {
    var a = round(x0), b = round(x1), y = round(y0);
    r.line(a, y - 1, b, y - 1, M.OUT, 0); r.line(a, y + 2, b, y + 2, M.OUT, 0);
    if (P.eyes !== 'shut') {
      r.line(a, y, b, y, M.DARK, 0); r.line(a, y + 1, b, y + 1, M.DARK, 0);
      var g = P.eyes === 'glare' ? 7 : 6, e1 = round(lerp(x0, x1, .18)), e2 = round(lerp(x0, x1, .72));
      r.put(e1, y, M.GLOW, g); r.put(e1 + 1, y, M.GLOW, g - 1); r.put(e1, y + 1, M.GLOW, 4); r.put(e1 + 1, y + 1, M.GLOW, 3);
      r.put(e2, y, M.GLOW, g - 1); r.put(e2 + 1, y, M.GLOW, g - 2); r.put(e2, y + 1, M.GLOW, 3);
    } else { r.line(a, y, b, y, M.OUT, 0); r.line(a, y + 1, b, y + 1, M.OUT, 0); }
  }, { noLine: 1 });
}
function crownBand(r, x, y, s, w, mat) {
  r.poly([x - w * s, y - .5 * s, x + w * .9 * s, y - 1 * s, x + w * .92 * s, y + .7 * s, x - w * 1.02 * s, y + 1.1 * s], mat || M.GOLD, { n: [-.3, -.5, .8], bevel: 1 });
  for (var i = 0; i < 3; i++) r.put(round(x - w * .7 * s + i * w * .7 * s), round(y + .1 * s - i * .2 * s), M.GEM, 6);
}
function flameCrown(r, P, x, y, s) {
  r.part(function () {
    var f = P.f;
    for (var i = 0; i < 5; i++) {
      var bx = x - 3.4 * s + i * 1.7 * s, hh = [3.6, 5.2, 6.4, 5, 3.4][i] * s * (1 + ((f + i) % 3) * .08), sw = ((f + i) % 2 ? 1 : -1) * .5 * s;
      r.poly([bx - 1 * s, y, bx + 1 * s, y - .2 * s, bx + .5 * s + sw, y - hh * .55, bx + sw * 1.6, y - hh, bx - .6 * s + sw, y - hh * .5], M.GLOW, { flat: .1, tex: function (u, v, sh, X, Y) { return Y > y - hh * .3 ? 5 : Y > y - hh * .65 ? 4 : 3; } });
    }
  }, { noLine: 1 });
  r.part(function () { crownBand(r, x, y, s, 4.2); });
}
function iceCrown(r, P, x, y, s) {
  r.part(function () {
    var C = [[-3.4, 3.6, -.25], [-1.8, 5.6, -.1], [0, 7.4, 0], [1.8, 5.4, .12], [3.2, 3.4, .3]];
    for (var i = 0; i < C.length; i++) {
      var bx = x + C[i][0] * s, a = -PI / 2 + C[i][2], L = C[i][1] * s, tx = bx + cos(a) * L, ty = y + sin(a) * L, w = .95 * s;
      r.poly([bx - w, y, bx - w * .6, y - L * .55, tx, ty, bx + w * .7, y - L * .5, bx + w, y], M.GLOW, { flat: 0, tex: function (u, v, sh, X, Y) { return (X - Y) % 5 === 0 ? 6 : X < bx ? 5 : 3; } });
      r.line(round(bx - w * .5), round(y - L * .4), round(tx), round(ty), M.WHITE, 7);
    }
  });
  r.part(function () { crownBand(r, x, y, s, 4.4, M.METAL); });
}
function boltHorns(r, P, x, y, s) {
  r.part(function () {
    [[-1, 0], [1, -.1]].forEach(function (d, j) {
      var bx = x + (j ? 2.6 : -2.2) * s, by = y - 1.6 * s, z = [0, 0, -1.6, -2.2, -.6, -3, -2.8, -5.6, -1.2, -5, -3, -8.4];
      var pts = [];
      for (var i = 0; i < z.length; i += 2) pts.push(bx + (z[i] * (j ? .8 : 1) - j * .4) * s, by + z[i + 1] * s);
      for (i = z.length - 2; i >= 0; i -= 2) pts.push(bx + (z[i] * (j ? .8 : 1) - j * .4 + 1.1) * s, by + z[i + 1] * s + .5 * s);
      r.poly(pts, M.GOLD, { n: [-.3, -.5, .8], bevel: 1, bias: j ? -.1 : 0 });
    });
  });
}
function thornCrown(r, P, x, y, s) {
  r.part(function () {
    r.ell(x, y, 4.6 * s, 1.3 * s, M.WOOD, { tex: function (u, v, sh, X) { return X % 3 === 0 ? sh - 1 : sh; } });
    for (var i = 0; i < 7; i++) {
      var a = -PI + i / 6 * PI, bx = x + cos(a) * 4.4 * s, by = y + sin(a) * 1.1 * s - .4 * s, L = (2.4 + (i % 2) * 1.6) * s, d = -PI / 2 + (i - 3) * .28;
      r.cap(bx, by, bx + cos(d) * L, by + sin(d) * L, .6 * s, .12 * s, M.BONE, { hi: .7 });
    }
  });
}
function boneCrown(r, P, x, y, s) {
  r.part(function () {
    for (var i = 0; i < 5; i++) {
      var bx = x - 3.2 * s + i * 1.6 * s, L = [3, 4.8, 6.2, 4.6, 2.8][i] * s;
      r.cap(bx, y, bx + (i - 2) * .3 * s, y - L, .8 * s, .4 * s, M.BONE, { hi: .7 });
      r.ell(bx + (i - 2) * .3 * s, y - L, .7 * s, .7 * s, M.BONE, { hi: .7 });
    }
  });
  r.part(function () { crownBand(r, x, y, s, 4.2, M.BONE); });
}
function skullFace(r, P, x, y, s) {
  r.part(function () {
    r.ell(x + .2 * s, y - .6 * s, 3.9 * s, 3.8 * s, M.BONE, { hi: .8 });
    r.ell(x - 2.2 * s, y + .9 * s, 2.2 * s, 2.2 * s, M.BONE, { bias: .03 });
    /* 눈구멍 */
    r.ell(x - 3 * s, y - .2 * s, 1.1 * s, 1 * s, M.DARK, { shade: 0 });
    r.ell(x - .6 * s, y - .3 * s, 1 * s, 1 * s, M.DARK, { shade: 0 });
    r.poly([x - 2 * s, y + 1 * s, x - 1.4 * s, y + 1 * s, x - 1.7 * s, y + 2 * s], M.DARK, { shade: 0 });
  });
  r.part(function () {
    if (P.eyes !== 'shut') { var g = P.eyes === 'glare' ? 7 : 6; r.put(round(x - 3 * s), round(y - .2 * s), M.GLOW, g); r.put(round(x - 3 * s) + 1, round(y - .2 * s), M.GLOW, 5); r.put(round(x - .6 * s), round(y - .3 * s), M.GLOW, g - 1); }
  }, { noLine: 1 });
  r.part(function () {
    var jo = P.anim === 'special' && P.fx === 'roar' ? 1.2 * s : 0;
    r.poly([x - 3.8 * s, y + 2.4 * s + jo, x + .6 * s, y + 2.2 * s + jo, x + .4 * s, y + 4 * s + jo, x - 3.4 * s, y + 4.2 * s + jo], M.BONE, { n: [-.2, -.2, .95], bevel: 1, bias: -.04 });
    for (var i = 0; i < 5; i++) r.put(round(x - 3.4 * s + i * .8 * s), round(y + 2.6 * s + jo), M.OUT, 0);
    for (i = 0; i < 5; i++) r.put(round(x - 3.4 * s + i * .8 * s), round(y + 2.1 * s), M.OUT, 0);
  });
}
function beardFace(r, P, x, y, s) {
  r.part(function () {
    r.ell(x + .4 * s, y - .4 * s, 3.7 * s, 4 * s, M.SKIN, { hi: .85 });
    r.ell(x - 2.2 * s, y + .5 * s, 2.2 * s, 2.4 * s, M.SKIN, { bias: .02 });
  });
  r.part(function () {
    /* 서리 수염: 길게 갈라짐 */
    var pts = [x - 4.4 * s, y + 1 * s, x + 1.8 * s, y + 1.2 * s, x + 2 * s, y + 4 * s, x + .6 * s, y + 8.4 * s, x - .4 * s, y + 6.6 * s, x - 1.4 * s, y + 9.6 * s, x - 2.4 * s, y + 6.8 * s, x - 3.6 * s, y + 8 * s, x - 4.2 * s, y + 4.4 * s];
    r.poly(pts, M.HAIR, { n: [-.3, -.3, .9], grad: [0, 1, 1.2], tex: function (u, v, sh, X) { return X % 3 === 0 ? sh - 1 : X % 3 === 1 ? sh + 1 : sh; } });
    r.poly([x - 4.6 * s, y + 1.2 * s, x - 2.4 * s, y + .6 * s, x - .2 * s, y + 1 * s, x - 2.2 * s, y + 2 * s], M.HAIR, { n: [-.3, -.6, .7], bevel: 1 });
  });
  r.part(function () {
    r.poly([x - 4.6 * s, y - 1.8 * s, x + .6 * s, y - 2.2 * s, x + .4 * s, y - 1.2 * s, x - 4.6 * s, y - .9 * s], M.HAIR, { n: [-.3, -.7, .6], bevel: 1 });
    if (P.eyes !== 'shut') { var g = P.eyes === 'glare' ? 7 : 6; r.line(round(x - 3.8 * s), round(y - .4 * s), round(x - 2.8 * s), round(y - .4 * s), M.GLOW, g); r.line(round(x - 1.6 * s), round(y - .5 * s), round(x - .7 * s), round(y - .5 * s), M.GLOW, g - 1); }
    else r.line(round(x - 3.8 * s), round(y - .3 * s), round(x - .7 * s), round(y - .4 * s), M.OUT, 0);
    r.cap(x - 3.6 * s, y + .1 * s, x - 4.7 * s, y + 1 * s, .7 * s, .55 * s, M.SKIN, { hi: .8 });
  });
}
function hoodMask(r, P, x, y, s, mask) {
  r.part(function () {
    r.poly([x + 4.6 * s, y + 4.6 * s, x + 4.4 * s, y - 1 * s, x + 2.6 * s, y - 4.4 * s, x - .6 * s, y - 5.4 * s, x - 3.6 * s, y - 4 * s, x - 5 * s, y - .6 * s, x - 4.8 * s, y + 3.4 * s, x - 2.6 * s, y + 5.6 * s, x + 1 * s, y + 6 * s], M.CLOTH, { n: [-.3, -.45, .84], grad: [.4, 1, 1], tex: function (u, v, sh, X) { return (X % 5 === 0) ? sh - 1 : sh; } });
  });
  r.part(function () {
    r.poly([x - 4.4 * s, y - 2.8 * s, x - 1 * s, y - 3.4 * s, x + .4 * s, y - 1 * s, x + .2 * s, y + 3.8 * s, x - 2 * s, y + 4.8 * s, x - 4.2 * s, y + 3.2 * s], M.DARK, { shade: 0 });
  });
  if (mask) r.part(function () {
    r.poly([x - 4.2 * s, y - 1.6 * s, x - .6 * s, y - 2 * s, x - .4 * s, y + 2.4 * s, x - 2.2 * s, y + 4 * s, x - 4 * s, y + 2.6 * s], M.METAL, { n: [-.4, -.3, .85], bevel: 1 });
    for (var i = 0; i < 4; i++) r.line(round(x - 3.6 * s + i * .8 * s), round(y + 1.4 * s), round(x - 3.5 * s + i * .8 * s), round(y + 3 * s), M.OUT, 0);
  });
  eyesGlow(r, P, x - 3.2 * s, y - .6 * s, x - 1.3 * s, y - .7 * s);
}
function eyesGlow(r, P, x1, y1, x2, y2) {
  r.part(function () {
    if (P.eyes === 'shut') return;
    var g = P.eyes === 'glare' ? 7 : 6;
    [[x1, y1, g], [x2, y2, g - 1]].forEach(function (e) { var X = round(e[0]), Y = round(e[1]); r.put(X, Y, M.GLOW, e[2]); r.put(X + 1, Y, M.GLOW, e[2] - 1); r.put(X, Y + 1, M.GLOW, 4); r.put(X + 1, Y + 1, M.GLOW, 3); });
  }, { noLine: 1 });
}
function demonHelm(r, P, x, y, s) {
  r.part(function () { horn(r, x + 1.6 * s, y - 3.4 * s, -1.1, 9 * s, -2.2, 1.9 * s, M.BONE, { hi: .7, tex: function (u, v, sh) { return floor(u / 3) % 2 ? sh - 1 : sh; } }); });
  greatHelm(r, P, x, y, s, { noHoles: 1 });
  r.part(function () {
    for (var i = 0; i < 5; i++) { var tx = x - 3.8 * s + i * .85 * s; r.poly([tx, y + 2 * s, tx + .7 * s, y + 2 * s, tx + .35 * s, y + 3.4 * s], M.BONE, { flat: .3 }); }
  });
  r.part(function () { horn(r, x - 1.6 * s, y - 3.6 * s, -1.9, 9.6 * s, 2.3, 2 * s, M.BONE, { hi: .7, tex: function (u, v, sh) { return floor(u / 3) % 2 ? sh - 1 : sh; } }); });
}
function voidHood(r, P, x, y, s) {
  r.part(function () {
    r.poly([x + 4.6 * s, y + 4.6 * s, x + 4.4 * s, y - 1 * s, x + 2.6 * s, y - 4.4 * s, x - .6 * s, y - 5.4 * s, x - 3.6 * s, y - 4 * s, x - 5 * s, y - .6 * s, x - 4.8 * s, y + 3.4 * s, x - 2.6 * s, y + 5.6 * s, x + 1 * s, y + 6 * s], M.CLOTH, { n: [-.3, -.45, .84], grad: [.4, 1, 1], tex: function (u, v, sh, X) { return (X % 5 === 0) ? sh - 1 : sh; } });
  });
  r.part(function () {
    r.poly([x - 4.4 * s, y - 2.8 * s, x - 1 * s, y - 3.4 * s, x + .4 * s, y - 1 * s, x + .2 * s, y + 3.8 * s, x - 2 * s, y + 4.8 * s, x - 4.2 * s, y + 3.2 * s], M.DARK, { shade: 0 });
    for (var i = 0; i < 7; i++) { var sx = round(x + lerp(-3.8, -.4, hash2(i, 1, 17)) * s), sy = round(y + lerp(-2.4, 3.6, hash2(i, 2, 17)) * s); r.put(sx, sy, (i + P.f) % 3 ? M.GLOW : M.WHITE, (i + P.f) % 3 ? 4 : 7); }
  }, { noLine: 1 });
  eyesGlow(r, P, x - 3 * s, y - .4 * s, x - 1.2 * s, y - .5 * s);
}
function haloCrown(r, P, x, y, s) {
  r.part(function () {
    var rot = P.f * .35;
    for (var a = 0; a < TAU; a += .02) {
      var seg = ((a + rot) % (TAU / 6)) < .75; if (!seg) continue;
      var X = round(x + cos(a) * 5.4 * s), Y = round(y + sin(a) * 1.4 * s), front = sin(a) > 0;
      r.put(X, Y, M.GLOW, front ? 7 : 5); r.put(X, Y + 1, M.GLOW, front ? 5 : 3);
    }
  }, { noLine: 1 });
}

/* ---------------- 칠흑의 일곱 왕 (공용 판금 왕 틀) ---------------- */
function kingBoss(o) {
  var def = {
    key: o.key, name: o.name, title: o.title, element: o.element, weapon: o.weapon, geo: o.geo || 5.2,
    colors: o.colors, keys: bossKeys(o.attack || K_SWEEP, o.special || K_ROAR), auraKind: o.auraKind, handOpt: { claws: o.claws },
    back: function (r, P, C) { if (o.cape !== false) bossCape(r, P, C, { ragged: o.ragged, mat: M.CLOTH, lining: o.lining == null ? M.DARK : o.lining }); },
    legDraw: function (r, P, C, i, L, near) { plateLeg(r, P, C, i, L, near, { kneeSpike: o.kneeSpike }); },
    armDraw: function (r, P, C, A, near, ang) { plateArm(r, P, C, A, near, ang, { elbowSpike: o.elbowSpike, pad: o.pad || 'plate', padTrim: M.GOLD, spikeMat: o.spikeMat, padGem: o.padGem }); },
    torso: function (r, P, C) {
      if (o.fur) { var T = TF(P), a = T(-4.6, .02), b = T(5.4, .04); furClump(r, lerp(a[0], b[0], .5), lerp(a[1], b[1], .5) - .4 * P.sc, 6.4 * P.sc, 1.9 * P.sc, M.FUR, 9, {}); r.commit(); }
      plateTorso(r, P, C, { seam: o.seam, buckle: o.buckle, belt: o.belt || M.LEATHER, tabard: M.CLOTH, tabardLen: 8.2, sigil: o.sigil, emblem: o.emblem });
    },
    head: function (r, P, C) { var s = P.sc * (o.headScale || .9), x = P.head[0], y = P.head[1] + .4 * P.sc; o.face(r, P, x, y, s); }
  };
  if (o.extra) for (var k in o.extra) def[k] = o.extra[k];
  return bossBody(def);
}
kingBoss({ key: 'king_flame', name: '염왕', title: '칠흑의 일곱 왕 · 첫째', element: 'fire', weapon: 'b_flameblade', auraKind: 'ember', pad: 'spiked',
  colors: { metal: '#5c2a24', gold: '#d9a441', cloth: '#8a1c12', leather: '#3a1a12', dark: '#1c0c0a', glow: '#ffb23a', aura: '#ff6a1f', steel: '#8a8f9c' }, seam: 1,
  face: function (r, P, x, y, s) { greatHelm(r, P, x, y, s); flameCrown(r, P, x + .2 * s, y - 3.6 * s, s); } });
kingBoss({ key: 'king_frost', name: '빙왕', title: '칠흑의 일곱 왕 · 둘째', element: 'frost', weapon: 'b_iceglaive', attack: K_THRUST, auraKind: 'snow', fur: 1, pad: 'crystal',
  colors: { metal: '#56688a', gold: '#b8c8e0', cloth: '#1a3060', leather: '#2a3448', dark: '#141c2c', skin: '#9cb8cc', hair: '#dceeff', fur: '#d4e0ec', glow: '#9ff6ff', aura: '#62d9ff', steel: '#a8b8cc' },
  face: function (r, P, x, y, s) { beardFace(r, P, x, y, s); iceCrown(r, P, x + .2 * s, y - 3.4 * s, s); } });
kingBoss({ key: 'king_storm', name: '뇌왕', title: '칠흑의 일곱 왕 · 셋째', element: 'storm', weapon: 'b_stormhammer', attack: K_SLAM, auraKind: 'spark', pad: 'plate', padGem: 1,
  colors: { metal: '#3c4258', gold: '#e0b84a', cloth: '#2a2f6e', leather: '#2a2a3a', dark: '#12141f', glow: '#fff27a', aura: '#ffe04a', steel: '#5c6478' },
  face: function (r, P, x, y, s) { boltHorns(r, P, x, y, s); greatHelm(r, P, x, y, s); r.part(function () { crownBand(r, x + .2 * s, y - 3.4 * s, s, 4); }); } });
kingBoss({ key: 'king_venom', name: '독왕', title: '칠흑의 일곱 왕 · 넷째', element: 'venom', weapon: 'b_venomscythe', auraKind: 'bubble', pad: 'spiked', spikeMat: M.BONE,
  colors: { metal: '#34422a', gold: '#a8a040', cloth: '#2c3c1c', leather: '#2a2a18', dark: '#121a0c', wood: '#3a2a1a', glow: '#c2ff45', aura: '#86e52c', steel: '#55703f' },
  face: function (r, P, x, y, s) { hoodMask(r, P, x, y, s, 1); thornCrown(r, P, x - .2 * s, y - 4.2 * s, s); } });
kingBoss({ key: 'king_bone', name: '골왕', title: '칠흑의 일곱 왕 · 다섯째', element: 'shadow', weapon: 'b_boneaxe', attack: K_SLAM, auraKind: 'smoke', pad: 'bone', ragged: 1, buckle: 'skull',
  colors: { metal: '#6a5646', gold: '#b08a50', cloth: '#3a2a4a', leather: '#3a2a20', dark: '#16101c', bone: '#e2d8bc', glow: '#cf8cff', aura: '#9255ff', steel: '#6e6458' },
  face: function (r, P, x, y, s) { skullFace(r, P, x, y, s); boneCrown(r, P, x + .2 * s, y - 3.6 * s, s); } });
kingBoss({ key: 'king_blood', name: '혈왕', title: '칠흑의 일곱 왕 · 여섯째', element: 'blood', weapon: 'b_bloodsaw', auraKind: 'drip', pad: 'horn', elbowSpike: M.METAL, kneeSpike: M.METAL, claws: M.METAL,
  colors: { metal: '#3a1c22', gold: '#b8863a', cloth: '#7a0c18', leather: '#2a1014', dark: '#16080a', bone: '#d8c8b0', glow: '#ff4a5c', aura: '#e0243f', steel: '#6a4a50' }, seam: 1,
  face: function (r, P, x, y, s) { demonHelm(r, P, x, y, s); } });
kingBoss({ key: 'king_void', name: '공허왕', title: '칠흑의 일곱 왕 · 막내', element: 'void', weapon: 'b_voidscepter', attack: K_CAST, special: K_CAST_SPECIAL, auraKind: 'star', pad: 'plate', padGem: 1,
  colors: { metal: '#1c2034', gold: '#c8a860', cloth: '#10142a', leather: '#141826', dark: '#06070f', glow: '#5cffe4', aura: '#2fbfcf' },
  extra: { twoHand: 0 },
  face: function (r, P, x, y, s) { voidHood(r, P, x, y, s); haloCrown(r, P, x + .4 * s, y - 6.4 * s, s); } });

/* ---------------- 망령왕 (떠다니는 망령 군주) ---------------- */
bossBody({
  key: 'wraithlord', name: '망령왕', title: '아홉 망령을 거느린 왕', element: 'soul', weapon: 'b_grimblade', ghostly: 1, legs: false,
  hipY: 12, torsoH: 12, shW: 6.2, headDY: 5.6, headR: 4.2, bob: 3, stride: 0, lift: 0, shadowW: 20,
  colors: { metal: '#3a3e48', gold: '#8a8f9a', cloth: '#1a2228', leather: '#1c1c22', dark: '#0a0e12', glow: '#a6ffdc', aura: '#58d8b3', steel: '#56606c' },
  clothMix: .1, darkMix: .1, auraKind: 'wisp', keys: bossKeys(K_SWEEP, K_ROAR), handOpt: { claws: M.METAL },
  back: function (r, P, C) { bossCape(r, P, C, { ragged: 1, mat: M.CLOTH, lining: M.DARK, len: 16 }); },
  armDraw: function (r, P, C, A, near, ang) { plateArm(r, P, C, A, near, ang, { under: M.CLOTH, pad: 'spiked', padTrim: M.GOLD }); },
  torso: function (r, P, C) {
    var T = TF(P), s = P.sc, sw = P.anim === 'walk' ? sin(TAU * P.ph) * 1.4 : P.anim === 'attack' ? [0, .6, 1.2, 1.4, -.6, -1.6, -1.4, -.4][P.f] || 0 : 0;
    /* 너덜너덜한 긴 로브 (다리 대신) */
    var hp = P.hip, pts = tpts(T, [-5.4, .1, 5.2, .1, 5.8, .9]);
    var yb = -.4 * s, N = 9, i, L = hp[0] - 6.4 * s + sw * s, R = hp[0] + 6.2 * s + sw * s * .5;
    pts.push(R, yb - 3 * s);
    for (i = 0; i <= N; i++) { var t = i / N, xx = lerp(R, L, t), yy = yb - (i % 2 ? (1.6 + hash2(i, P.f, 7) * 2.2) * s : 0); pts.push(xx, yy); }
    pts.push(L - .6 * s, yb - 3 * s);
    pts = pts.concat(tpts(T, [-6.2, .9]));
    r.poly(pts, M.CLOTH, { n: [-.25, -.2, .92], grad: [0, 1, 1.4], tex: function (u, v, sh, X, Y) { var w = (X - round(sw * 2)) % 7; return w === 0 ? sh - 1 : w === 3 ? sh + 1 : sh; } });
    r.commit();
    plateTorso(r, P, C, { buckle: 'skull', belt: M.DARK, tassets: false });
    /* 늘어진 사슬 */
    var c0 = T(-4.6, .96), c1 = T(2, .98);
    for (i = 0; i <= 12; i++) { var q = i / 12, X = lerp(c0[0], c1[0], q), Y = lerp(c0[1], c1[1], q) + sin(q * PI) * 3 * s; r.put(round(X), round(Y), M.METAL, i % 2 ? 6 : 3); r.put(round(X), round(Y) + 1, M.OUT, 0); }
  },
  head: function (r, P, C) {
    var s = P.sc * .92, x = P.head[0], y = P.head[1] + .4 * P.sc;
    voidHoodWraith(r, P, x, y, s);
  }
});
function voidHoodWraith(r, P, x, y, s) {
  /* 두건 + 가시 철관 + 얼굴 없는 어둠 + 두 눈 */
  r.part(function () {
    for (var i = 0; i < 7; i++) { var bx = x - 3.6 * s + i * 1.25 * s, L = [2.6, 4.2, 5.6, 6.6, 5.4, 4, 2.6][i] * s; r.poly([bx - .55 * s, y - 3.8 * s, bx + .55 * s, y - 3.9 * s, bx + .1 * s, y - 3.8 * s - L], M.METAL, { n: [-.4, -.4, .8], bevel: 1, bias: -.06 }); }
  });
  r.part(function () {
    r.poly([x + 4.6 * s, y + 4.8 * s, x + 4.6 * s, y - .8 * s, x + 2.8 * s, y - 4.4 * s, x - .6 * s, y - 5.2 * s, x - 3.8 * s, y - 4 * s, x - 5.2 * s, y - .4 * s, x - 5 * s, y + 3.6 * s, x - 3 * s, y + 6 * s, x + 1 * s, y + 6.4 * s], M.CLOTH, { n: [-.3, -.45, .84], grad: [.4, 1, 1], tex: function (u, v, sh, X) { return (X % 5 === 0) ? sh - 1 : sh; } });
  });
  r.part(function () { crownBand(r, x - .2 * s, y - 3.6 * s, s, 4.6, M.METAL); });
  r.part(function () { r.poly([x - 4.6 * s, y - 2.6 * s, x - 1 * s, y - 3.2 * s, x + .4 * s, y - .8 * s, x + .2 * s, y + 4 * s, x - 2 * s, y + 5 * s, x - 4.4 * s, y + 3.4 * s], M.DARK, { shade: 0 }); }, { noLine: 1 });
  eyesGlow(r, P, x - 3.4 * s, y - .2 * s, x - 1.4 * s, y - .3 * s);
}
