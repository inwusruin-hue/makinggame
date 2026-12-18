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
  headDX: -2, headDY: 4.6, headR: 3.9, stride: 2.2, lift: 1.3, bob: 4, shadowW: 26, twoHand: 3.2,
  colors: { stone: '#8c8173', skin: '#8c8173', gold: '#b67a38', cloth: '#6a2e24', leather: '#4a3426', dark: '#2a2420', glow: '#86f2ff', aura: '#52c8ea', trim: '#c08848' },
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
    var s = P.sc, x = P.head[0], y = P.head[1], tl = P.headTilt || 0;
    /* 투구 볏 (붉은 갈기) */
    r.part(function () {
      var pts = [], i, N = 9;
      for (i = 0; i <= N; i++) { var a = -2.5 + i / N * 2.3 - tl; pts.push(x + .6 * s + cos(a) * 6 * s, y + 1 * s + sin(a) * 6.4 * s); }
      for (i = N; i >= 0; i--) { a = -2.5 + i / N * 2.3 - tl; pts.push(x + .6 * s + cos(a) * 4.2 * s, y + 1 * s + sin(a) * 4.6 * s); }
      r.poly(pts, M.CLOTH, { n: [-.2, -.6, .78], grad: [0, 1, 1.2], tex: function (u, v, sh, X, Y) { return (X + (Y >> 1)) % 3 === 0 ? sh - 1 : sh; } });
    });
    /* 청동 투구 */
    r.part(function () {
      r.poly([x + 3.6 * s, y + 3.4 * s, x + 4.3 * s, y, x + 3.2 * s, y - 3.4 * s, x, y - 4.5 * s, x - 3 * s, y - 3.8 * s, x - 4.6 * s, y - 1.3 * s, x - 4.9 * s, y + 1.6 * s, x - 4.3 * s, y + 4.6 * s, x - 2.4 * s, y + 5.2 * s, x - 1.5 * s, y + 2.9 * s, x + 1.4 * s, y + 3.2 * s, x + 4.9 * s, y + 4.6 * s], M.GOLD, { n: [-.42, -.55, .72], bevel: 1, grad: [.6, 1, 1.6] });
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
    r.poly([bx - nx * w, by - ny * w, bx + nx * w, by + ny * w, tx + nx * .2, ty + ny * .2], mat, plateOpt({ n: [-.4 - B[i][2] * .3, -.3, .8], bevel: 1, bias: i === 2 ? .04 : -.04 * abs(i - 2) }));
  }
}
bossBody({
  key: 'tyrant', name: '흑철군주', title: '불타는 칼날관의 군주', element: 'magma', weapon: 'b_greatmace', geo: 5.4,
  hipY: 13, thigh: 6.7, shin: 6.8, torsoH: 12, shW: 6.6, headDY: 5.8, headR: 4, stride: 2.4, shadowW: 22,
  colors: { metal: '#3b3a46', gold: '#7c5a36', cloth: '#3a1016', leather: '#2a1c1c', dark: '#16121a', glow: '#ff8a3a', aura: '#ff5a1e', trim: '#8a5a32', gem: '#ff6a2a' },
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
      r.poly([x - 4 * s, y - 2.8 * s, x - 1.2 * s, y - 4.6 * s, x + 3 * s, y - 4.2 * s, x + 4.2 * s, y - 1.2 * s, x + 4 * s, y + 2.6 * s, x + 5.6 * s, y + 5.4 * s, x + 1.8 * s, y + 4.8 * s, x - 1.2 * s, y + 5.4 * s, x - 3.2 * s, y + 7.4 * s, x - 3.6 * s, y + 4.2 * s, x - 4.7 * s, y + .8 * s], M.METAL, plateOpt({ n: [-.4, -.4, .82], bevel: 1, grad: [0, 1, .8] }));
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
