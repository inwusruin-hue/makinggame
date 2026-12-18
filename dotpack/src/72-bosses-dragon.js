/* ==========================================================================
 * 72-bosses-dragon : 드래곤 리그 (네 발 · 긴 목 · 날개 · 꼬리) — 홍염룡 · 흑요룡
 *  공격 = 앞발 할퀴기 + 물기(8프레임), 특수 = 브레스(6프레임)
 * ========================================================================== */
var DRAGON_FRAMES = { idle: 4, walk: 8, attack: 8, special: 6, hurt: 2, die: 6 };

/* 비늘 무늬: 6×4 칸 비늘, 아래 가장자리 어둡게 · 위쪽 반짝 */
function scaleTex(u, v, sh, X, Y) {
  var row = (Y >> 2), off = (row & 1) * 3, yy = Y & 3, xx = (X + off) % 6;
  if (yy === 3 && xx !== 0) return sh - 1;
  if (yy === 2 && (xx === 0 || xx === 5)) return sh - 1;
  if (yy === 0 && (xx === 2 || xx === 3)) return sh + 1;
  return sh;
}
function bellyTex(u, v, sh, X, Y) { return (X % 5 === 0) ? sh - 1 : (X % 5 === 1 ? sh + 1 : sh); }
function qbez(a, b, c, t) { var u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; }

/* 프레임별 자세 */
function poseDragon(B, anim, f) {
  var n = DRAGON_FRAMES[anim] || 1, ph = f / n, s = B.sc;
  var P = { anim: anim, f: f, n: n, ph: ph, sc: s, eyes: 'open', alpha: 255, fx: null, fxT: 0 };
  var bx = 0, by = 0, pitch = 0, jaw = .08, flap = 0, tailSw = 0, sink = 0;
  var head = [-15.5, -24.5], neckMid = [-11.5, -16], hA = PI - .22;
  var feet = [[-5.6, 0], [-4, 0], [6.4, 0], [8, 0]]; /* 0 가까운 앞, 1 먼 앞, 2 가까운 뒤, 3 먼 뒤 */
  var lift = [0, 0, 0, 0], clawRaise = 0, clawFwd = 0;
  if (anim === 'idle') {
    var b = sin(TAU * ph);
    by = b > 0 ? 0 : .3; head[1] += b * .5; neckMid[1] += b * .3; flap = -.15 + b * .12; tailSw = b * .2; jaw = .08 + (f === 2 ? .1 : 0);
  } else if (anim === 'walk') {
    for (var i = 0; i < 4; i++) {
      var q = (ph + [0, .5, .5, 0][i]) % 1;
      if (q < .5) feet[i][0] += lerp(-2.4, 2.4, q / .5);
      else { var u = (q - .5) / .5; feet[i][0] += lerp(2.4, -2.4, u); lift[i] = sin(PI * u) * 1.6; }
    }
    by = -abs(sin(TAU * ph)) * .5; head[1] += sin(TAU * ph * 2) * .5; head[0] += sin(TAU * ph) * .4; flap = -.2 + sin(TAU * ph) * .1; tailSw = sin(TAU * ph) * .35;
  } else if (anim === 'attack') {
    var K = [
      { by: .8, pitch: -.04, head: [-13.4, -21.4], nm: [-10.4, -15.4], hA: PI - .1, jaw: .1, cr: 0, cf: 0, flap: -.3 },
      { by: -.6, pitch: .1, head: [-13.2, -28.4], nm: [-10.6, -19], hA: PI - .55, jaw: .3, cr: 4.2, cf: 1.6, flap: .5, eyes: 'glare' },
      { by: -1, pitch: .14, head: [-12.6, -29.4], nm: [-10.2, -19.6], hA: PI - .6, jaw: .55, cr: 5.4, cf: 2.2, flap: .7, eyes: 'glare' },
      { by: -.2, pitch: .02, head: [-19.4, -22.6], nm: [-13.6, -17.6], hA: PI - .05, jaw: .85, cr: 2.4, cf: -3.4, flap: .2, eyes: 'glare', fx: 'claw', fxT: 0 },
      { by: .6, pitch: -.06, head: [-22.4, -17.6], nm: [-15, -15.6], hA: PI + .18, jaw: .2, cr: .4, cf: -5.6, flap: -.3, eyes: 'glare', fx: 'bite', fxT: 0 },
      { by: .6, pitch: -.06, head: [-22, -17.2], nm: [-14.8, -15.4], hA: PI + .2, jaw: .05, cr: 0, cf: -5, flap: -.5, fx: 'bite', fxT: .6 },
      { by: .3, pitch: -.03, head: [-18.6, -21], nm: [-13, -16], hA: PI, jaw: .1, cr: 0, cf: -2, flap: -.3 },
      { by: 0, pitch: 0, head: [-16, -24], nm: [-11.6, -16], hA: PI - .18, jaw: .08, cr: 0, cf: 0, flap: -.15 }
    ][f];
    by = K.by; pitch = K.pitch; head = K.head; neckMid = K.nm; hA = K.hA; jaw = K.jaw; clawRaise = K.cr; clawFwd = K.cf; flap = K.flap; if (K.eyes) P.eyes = K.eyes; P.fx = K.fx || null; P.fxT = K.fxT || 0;
    feet[0][0] += clawFwd * .5; lift[0] = clawRaise; feet[2][0] -= f >= 3 && f <= 5 ? 1.2 : 0;
    tailSw = [0, .3, .4, -.3, -.5, -.4, -.2, 0][f];
  } else if (anim === 'special') {
    var S = [
      { by: .2, pitch: .06, head: [-13.6, -27.6], nm: [-10.4, -18.6], hA: PI - .7, jaw: .3, flap: .6, fx: 'inhale', fxT: 0 },
      { by: -.4, pitch: .12, head: [-12, -30], nm: [-9.6, -20], hA: PI - .85, jaw: .5, flap: .8, fx: 'inhale', fxT: .6 },
      { by: .4, pitch: -.04, head: [-19.6, -22], nm: [-13.4, -17], hA: PI + .12, jaw: 1, flap: -.2, fx: 'breath', fxT: 0 },
      { by: .4, pitch: -.04, head: [-20, -21.6], nm: [-13.6, -16.8], hA: PI + .14, jaw: 1, flap: -.3, fx: 'breath', fxT: .5 },
      { by: .4, pitch: -.04, head: [-20.2, -21.2], nm: [-13.6, -16.6], hA: PI + .16, jaw: .95, flap: -.3, fx: 'breath', fxT: .9 },
      { by: .1, pitch: 0, head: [-16.4, -23.6], nm: [-11.6, -16.2], hA: PI - .15, jaw: .3, flap: -.1 }
    ][f];
    by = S.by; pitch = S.pitch; head = S.head; neckMid = S.nm; hA = S.hA; jaw = S.jaw; flap = S.flap; P.fx = S.fx || null; P.fxT = S.fxT || 0; P.eyes = 'glare';
    tailSw = [.2, .3, -.3, -.4, -.4, 0][f];
  } else if (anim === 'hurt') {
    bx = f ? .8 : 1.6; head = [-13.4, -26.6 + f]; neckMid = [-10.6, -17.6]; hA = PI - .6; jaw = .6; P.eyes = 'shut'; flap = .3; pitch = .04;
  } else if (anim === 'die') {
    var t = f / (n - 1);
    sink = t * 6; by = 0; pitch = -t * .06; head = [lerp(-15.5, -20, t), lerp(-24.5, -4.2, t)]; neckMid = [lerp(-11.5, -14, t), lerp(-16, -8, t)]; hA = PI + t * .5; jaw = .3 * (1 - t) + .4 * t; P.eyes = 'shut'; flap = -.4 - t * .5; tailSw = -t * .3;
    P.alpha = f >= 4 ? [200, 120][f - 4] : 255; if (f >= 4) { P.fx = 'dissolve'; P.fxT = f === 4 ? .3 : .8; }
  }
  function S2(p) { return [(p[0] + bx) * s, (p[1] + by + sink * .5) * s]; }
  /* 몸통 */
  P.body = S2([.6, -12.6 + sink * .6]); P.pitch = pitch; P.bodyR = [9.8 * s, 5.4 * s];
  var cp = cos(pitch), sp = sin(pitch);
  function onBody(dx, dy) { return [P.body[0] + (dx * cp + dy * sp) * s, P.body[1] + (-dx * sp + dy * cp) * s]; }
  P.onBody = onBody;
  P.neck0 = onBody(-7.8, -2.6); P.neckMid = S2(neckMid); P.head = S2(head); P.hA = hA; P.jaw = jaw;
  P.tail0 = onBody(8.6, -1.4);
  P.tailSw = tailSw; P.flap = flap;
  P.wingRoot = [onBody(-3.4, -4.2), onBody(-1.4, -4.6)];
  /* 다리: 엉덩이/어깨 관절 → IK */
  var roots = [onBody(-5.6, 1.6), onBody(-4.2, .8), onBody(5.4, 1.2), onBody(6.8, .4)];
  P.legs = [];
  for (var j = 0; j < 4; j++) {
    var hind = j >= 2, ft = [(feet[j][0] + bx * .3) * s, (-lift[j] - 1.3) * s];
    if (j === 0 && clawRaise) ft = [(feet[0][0] - 2 + clawFwd) * s, (-clawRaise * 1.6 - 2) * s];
    if (anim === 'die') ft[1] = -1.3 * s;
    var l1 = (hind ? 6.4 : 5.6) * s, l2 = (hind ? 6.6 : 6) * s;
    var ik = legIK(roots[j][0], roots[j][1], ft[0], ft[1], l1, l2, !hind);
    P.legs.push({ hip: roots[j], knee: [ik.jx, ik.jy], ankle: [ik.ex, ik.ey], hind: hind, near: j === 0 || j === 2 });
  }
  P.claw = P.legs[0].ankle;
  return P;
}

/* 머리: 위턱 · 아래턱(벌림) · 뿔 · 눈 · 이빨 */
function dragonHead(r, P, C) {
  var B = C.B, s = P.sc, h = P.head, a = P.hA, jawA = P.jaw * .75;
  function H(aa, cc) { return W2(h, a, aa * s, cc * s); }
  function HP(list) { var o = []; for (var i = 0; i < list.length; i += 2) { var p = H(list[i], list[i + 1]); o.push(p[0], p[1]); } return o; }
  var hinge = [.4, -.6];
  function J(aa, cc) { var dx = aa - hinge[0], dy = cc - hinge[1], ca = cos(-jawA), sa = sin(-jawA); return H(hinge[0] + dx * ca - dy * sa, hinge[1] + dx * sa + dy * ca); }
  function JP(list) { var o = []; for (var i = 0; i < list.length; i += 2) { var p = J(list[i], list[i + 1]); o.push(p[0], p[1]); } return o; }
  /* 먼 뿔 */
  r.part(function () { var p = H(-1.8, 1.8); horn(r, p[0], p[1], a + PI - .3, 7.6 * s, -.7, 1.1 * s, M.BONE, { bias: -.14, hi: .75 }); });
  /* 입 안 */
  if (P.jaw > .15) r.part(function () { r.poly(HP([.8, -.5, 6.4, -.9]).concat(JP([6, -1.1, .9, -.9])), M.DARK, { shade: 1 }); r.poly(HP([1.4, -.7, 5.2, -.95]).concat(JP([4.8, -1.2, 1.6, -1.1])), M.FLESH, { shade: 3 }); }, { noLine: 1 });
  /* 아래턱 */
  r.part(function () {
    r.poly(JP([.2, -.5, 6, -1.1, 5.8, -2, 3, -2.6, .8, -2.5, -.6, -1.6]), M.SKIN, { n: [-.2, .2, .95], bias: -.08, bevel: 1, tex: scaleTex });
    for (var i = 0; i < 4; i++) { var t1 = J(1.6 + i * 1.1, -1.1), t2 = J(2 + i * 1.1, -1.1), t3 = J(1.8 + i * 1.1, -.3); r.poly([t1[0], t1[1], t2[0], t2[1], t3[0], t3[1]], M.BONE, { flat: .4 }); }
    var ch = J(-.2, -2.2); r.cap(ch[0], ch[1], ch[0] + cos(a + .9) * 2.4 * s, ch[1] + sin(a + .9) * 2.4 * s, .6 * s, .15 * s, M.BONE, { hi: .7 });
  });
  /* 머리뼈 + 위턱 */
  r.part(function () {
    var c = H(-.4, .6); r.ell(c[0], c[1], 3.3 * s, 2.7 * s, M.SKIN, { rot: a, tex: scaleTex });
    r.poly(HP([.6, 2.1, 4.6, 1.5, 6.8, .9, 7.5, 0, 7.2, -.8, .8, -.7, -.6, .4]), M.SKIN, { n: [-.3, -.5, .8], bevel: 1, tex: scaleTex });
    r.poly(HP([.2, 2.3, 3.4, 2.2, 1.4, 1.4]), M.SKIN, { n: [-.2, -.8, .6], bevel: 1 });
    for (var i = 0; i < 4; i++) { var t1 = H(1.8 + i * 1.2, -.75), t2 = H(2.3 + i * 1.2, -.75), t3 = H(2 + i * 1.2, -1.6 + P.jaw * .1); r.poly([t1[0], t1[1], t2[0], t2[1], t3[0], t3[1]], M.BONE, { flat: .5 }); }
    var no = H(6.6, .5); r.put(round(no[0]), round(no[1]), M.OUT, 0); r.put(round(no[0]) + 1, round(no[1]), M.OUT, 0);
    /* 눈썹 가시 */
    var bp = H(1.4, 2); r.cap(bp[0], bp[1], bp[0] + cos(a + PI - .25) * 2.2 * s, bp[1] + sin(a + PI - .25) * 2.2 * s - 1.2 * s, .55 * s, .12 * s, M.BONE, { hi: .7 });
    /* 볼 가시 */
    for (i = 0; i < 3; i++) { var cp = H(-2 - i * .4, -.3 - i * .7); r.cap(cp[0], cp[1], cp[0] + cos(a + PI - .2 + i * .25) * (2.4 - i * .4) * s, cp[1] + sin(a + PI - .2 + i * .25) * (2.4 - i * .4) * s, .55 * s, .12 * s, M.BONE, { bias: -.06, hi: .7 }); }
  });
  /* 눈 */
  r.part(function () {
    var e = H(1.7, .9), ex = round(e[0]), ey = round(e[1]);
    if (P.eyes === 'shut') { r.line(ex - 2, ey, ex + 2, ey + 1, M.OUT, 0); return; }
    var g = P.eyes === 'glare' ? 7 : 6;
    r.line(ex - 2, ey, ex + 2, ey + 1, M.EYE, g); r.line(ex - 1, ey + 1, ex + 1, ey + 1, M.EYE, 4); r.put(ex - 1, ey - 1, M.OUT, 0); r.put(ex, ey - 1, M.OUT, 0); r.put(ex + 1, ey - 1, M.OUT, 0);
  }, { noLine: 1 });
  /* 가까운 뿔 */
  r.part(function () { var p = H(-1.2, 2); horn(r, p[0], p[1], a + PI - .15, 8.8 * s, -.75, 1.3 * s, M.BONE, { hi: .75, tex: function (u, v, sh) { return floor(u / 3) % 2 ? sh - 1 : sh; } }); });
}
function dragonLeg(r, P, C, L) {
  var s = P.sc, bias = L.near ? 0 : -.16, B = C.B, th = L.hind ? 2.9 : 2.2;
  limb(r, L.hip, L.knee, th * s, th * .74 * s, M.SKIN, { bias: bias, tex: scaleTex });
  r.commit();
  limb(r, L.knee, L.ankle, th * .7 * s, th * .5 * s, M.SKIN, { bias: bias, tex: scaleTex });
  r.commit();
  var ax = L.ankle[0], ay = L.ankle[1];
  r.ell(ax - .6 * s, ay + .5 * s, 2.2 * s, 1.1 * s, M.SKIN, { bias: bias });
  for (var k = 0; k < 3; k++) r.cap(ax - (1.6 + k * .2) * s, ay + (.2 + k * .5) * s, ax - (3.6 + k * .1) * s, ay + (.9 + k * .45) * s, .5 * s, .14 * s, M.BONE, { bias: bias, hi: .7 });
}
function dragonWing(r, P, C, near) {
  var s = P.sc, root = P.wingRoot[near ? 1 : 0], fl = P.flap, span = (near ? 26 : 22) * s, bias = near ? 0 : -.2;
  var a1 = (near ? -1.75 : -2.0) - fl * .5, el = [root[0] + cos(a1) * span * .36, root[1] + sin(a1) * span * .36];
  var a2 = a1 + .55 - fl * .2, wr = [el[0] + cos(a2) * span * .34, el[1] + sin(a2) * span * .34];
  var tips = [], k;
  for (k = 0; k < 4; k++) { var fa = a2 + .5 + k * .44 + fl * .12, fln = span * (.66 - k * .1); tips.push([wr[0] + cos(fa) * fln, wr[1] + sin(fa) * fln]); }
  var attach = [root[0] + span * .36, root[1] + span * .06];
  var pts = [root[0], root[1], el[0], el[1], wr[0], wr[1], tips[0][0], tips[0][1]];
  for (k = 0; k < 4; k++) {
    var nx = k < 3 ? tips[k + 1] : attach, m = [lerp(tips[k][0], nx[0], .5), lerp(tips[k][1], nx[1], .5)];
    m = [lerp(m[0], wr[0], .2), lerp(m[1], wr[1], .2)];
    pts.push(m[0], m[1], nx[0], nx[1]);
  }
  r.poly(pts, M.CLOTH, { n: [.15, -.25, .9], bias: bias - .16, grad: [.4, 1, 1.2], tex: function (u, v, sh, X, Y) { return hash2(X >> 2, Y >> 2, 5) < .08 ? sh - 1 : sh; } });
  r.commit();
  var bw = .75 * s;
  limb(r, root, el, bw * 1.3, bw, M.SKIN, { bias: bias });
  limb(r, el, wr, bw, bw * .8, M.SKIN, { bias: bias });
  for (k = 0; k < 4; k++) r.cap(wr[0], wr[1], tips[k][0], tips[k][1], bw * .62, bw * .22, M.SKIN, { bias: bias - .04 });
  r.cap(el[0], el[1], el[0] + cos(a1 - 1.6) * 2.4 * s, el[1] + sin(a1 - 1.6) * 2.4 * s, .5 * s, .12 * s, M.BONE, { bias: bias, hi: .7 });
}
function renderDragon(B, G, el, elite, anim, f, variant) {
  var ws = workSize(B), r = new Raster(ws[0], ws[1], { big: 1 });
  r.ox = ws[2] + round(B.cx || 0); r.oy = ws[3];
  var P = poseDragon(B, anim, f), s = P.sc;
  var C = { B: B, G: G, el: el, elite: elite, P: P, anim: anim, f: f, variant: variant | 0, glowGear: 1 };
  r.part(function () { dragonWing(r, P, C, false); });
  dragonLeg(r, P, C, P.legs[3]); r.commit();
  dragonLeg(r, P, C, P.legs[1]); r.commit();
  /* 꼬리 */
  r.part(function () {
    var t0 = P.tail0, pts = [t0[0], t0[1]], a = -.15 + P.tailSw * .4, px = t0[0], py = t0[1], seg = 7, i;
    for (i = 1; i <= seg; i++) { a += .19 + P.tailSw * .06; var L = (3.2 - i * .12) * s; px += cos(a) * L; py += sin(a) * L; pts.push(px, py); }
    r.chain(pts, 3.1 * s, .7 * s, M.SKIN, { bias: -.06, tex: scaleTex });
    r.poly([px - .6 * s, py - 1.4 * s, px + 3 * s, py - .2 * s, px + .4 * s, py + 1.8 * s], M.BONE, { n: [-.2, -.5, .8], bevel: 1 });
    for (i = 1; i < seg; i++) { var q = i * 2; r.cap(pts[q], pts[q + 1] - (3 - i * .3) * s, pts[q] + .6 * s, pts[q + 1] - (4.6 - i * .35) * s, .55 * s, .12 * s, M.BONE, { bias: -.08 }); }
  });
  /* 몸통 */
  r.part(function () {
    var b = P.body;
    r.ell(b[0], b[1], P.bodyR[0], P.bodyR[1], M.SKIN, { rot: -P.pitch, tex: scaleTex });
    var lb = P.onBody(-.6, 2.6);
    r.ell(lb[0], lb[1], 8.4 * s, 2.6 * s, M.SKIN2, { rot: -P.pitch, cut: [0, -1, 0], tex: bellyTex });
    for (var i = 0; i < 6; i++) { var p = P.onBody(-5 + i * 2.4, -5 - (i < 3 ? 0 : .2)); r.cap(p[0], p[1] + .6 * s, p[0] + .8 * s, p[1] - (2.6 - abs(i - 2) * .3) * s, .8 * s, .15 * s, M.BONE, { bias: -.04, hi: .7 }); }
  });
  /* 목: 매끈한 사슬 + 목 아래 판 */
  r.part(function () {
    var N = 8, i, pts = [];
    for (i = 0; i <= N; i++) { var p = qbez(P.neck0, P.neckMid, P.head, i / N); pts.push(p[0], p[1]); }
    r.chain(pts, 3.5 * s, 1.9 * s, M.SKIN, { tex: scaleTex });
    for (i = 1; i < N - 1; i++) { var t2 = i / N, q = qbez(P.neck0, P.neckMid, P.head, t2), q2 = qbez(P.neck0, P.neckMid, P.head, t2 + .02), ang = atan2(q2[1] - q[1], q2[0] - q[0]), rr = lerp(3.4, 2, t2) * s; r.cap(q[0] + cos(ang + PI / 2) * rr * .7, q[1] + sin(ang + PI / 2) * rr * .7, q[0] + cos(ang + PI / 2 + .35) * (rr + 1.8 * s), q[1] + sin(ang + PI / 2 + .35) * (rr + 1.8 * s), .55 * s, .12 * s, M.BONE, { bias: -.06, hi: .7 }); }
  });
  r.part(function () {
    var pts = [], i;
    for (i = 1; i <= 7; i++) { var t = i / 8, p = qbez(P.neck0, P.neckMid, P.head, t), p2 = qbez(P.neck0, P.neckMid, P.head, t + .01), ang = atan2(p2[1] - p[1], p2[0] - p[0]), off = lerp(2.2, 1.1, t) * s; pts.push(p[0] + cos(ang - PI / 2) * off, p[1] + sin(ang - PI / 2) * off); }
    r.chain(pts, 1.5 * s, .9 * s, M.SKIN2, { tex: function (u, v, sh, X, Y) { return (Y % 4 === 0) ? sh - 1 : sh; } });
  });
  dragonHead(r, P, C);
  dragonLeg(r, P, C, P.legs[2]); r.commit();
  dragonLeg(r, P, C, P.legs[0]); r.commit();
  r.part(function () { dragonWing(r, P, C, true); });
  P.tip = W2(P.head, P.hA, 7.4 * s, 0);
  finishSprite(r, P, C);
  return { r: r, P: P };
}
/* 드래곤 전용 이펙트: 브레스 · 들이쉼 · 물기 · 할퀴기 */
function dragonPost(r, P, C) {
  var s = P.sc, t = P.fxT, i, gm = M.GLOW;
  if (P.fx === 'breath') {
    var o = W2(P.head, P.hA, 7.2 * s, -.8 * s), a = P.hA, L = (22 + t * 26) * s, NB = 20, blobs = [];
    for (i = 0; i < NB; i++) {
      var q = i / (NB - 1), d = q * L, w = (1.4 + q * 6) * s * (1 + .18 * sin(i * 1.7 + P.f * 2.3));
      blobs.push([o[0] + cos(a) * d, o[1] + sin(a) * d + sin(i * 2.1 + P.f * 1.3) * q * 2.2 * s, w, q]);
    }
    /* 먼 쪽부터: 바깥 붉은 불 → 주황 → 노란 속 → 흰 심 */
    for (i = NB - 1; i >= 0; i--) { var bl = blobs[i]; fxEll(r, bl[0], bl[1], bl[2], bl[2] * .82, M.AURA, bl[3] > .75 ? 2 : 3, round(240 - bl[3] * 50), false); }
    for (i = NB - 1; i >= 0; i--) { bl = blobs[i]; fxEll(r, bl[0], bl[1] - bl[2] * .08, bl[2] * .72, bl[2] * .58, gm, 3, 245, false); }
    for (i = NB - 1; i >= 0; i--) { bl = blobs[i]; if (bl[3] < .8) fxEll(r, bl[0], bl[1] - bl[2] * .1, bl[2] * .44, bl[2] * .32, gm, 5, 250, false); }
    for (i = NB - 1; i >= 0; i--) { bl = blobs[i]; if (bl[3] < .45) fxEll(r, bl[0], bl[1] - bl[2] * .1, bl[2] * .22, bl[2] * .16, M.WHITE, 7, 255, false); }
    for (i = 0; i < 18; i++) { var qq = hash2(i, P.f, 3), dd = qq * L * 1.08; r.fx(round(o[0] + cos(a) * dd + (hash2(i, 2, 4) - .5) * 16 * s * qq), round(o[1] + sin(a) * dd + (hash2(i, 5, 4) - .7) * 12 * s * qq), gm, i % 3 ? 6 : 7, 255, false); }
  } else if (P.fx === 'inhale') {
    var m = W2(P.head, P.hA, 6 * s, -.6 * s), rad = (1.4 + t * 1.6) * s;
    fxEll(r, m[0], m[1], rad * 1.8, rad * 1.8, gm, 4, 120, false); fxEll(r, m[0], m[1], rad, rad, gm, 6, 230, false);
    for (i = 0; i < 10; i++) { var aa = TAU * i / 10 + P.f; var d1 = (10 - t * 6) * s; r.fxLine(m[0] + cos(aa) * d1, m[1] + sin(aa) * d1, m[0] + cos(aa) * (d1 - 2.4 * s), m[1] + sin(aa) * (d1 - 2.4 * s), gm, 6, 220, false); }
    var nb = qbez(P.neck0, P.neckMid, P.head, .5); fxEll(r, nb[0], nb[1], 2.2 * s, 2.2 * s, gm, 5, round(120 + t * 100), false);
  } else if (P.fx === 'bite') {
    var b = W2(P.head, P.hA, 7 * s, -.8 * s);
    for (i = 0; i < 2; i++) for (var a2 = -1.2; a2 <= 1.2; a2 += .05) { var rr = (4 + i * 2.4 + t * 3) * s; r.fx(round(b[0] + cos(PI + a2) * rr * .6), round(b[1] + sin(PI + a2) * rr), i ? gm : M.WHITE, i ? 6 : 7, round(230 * (1 - t * .6)), false); }
  } else if (P.fx === 'claw') {
    var c = P.claw;
    for (i = 0; i < 3; i++) { var x0 = c[0] - 2 * s + i * 1.6 * s, y0 = c[1] - 7 * s; r.fxLine(x0, y0, x0 - 6 * s, y0 + 12 * s, i === 1 ? M.WHITE : gm, i === 1 ? 7 : 6, 240, false); r.fxLine(x0 + 1, y0, x0 - 6 * s + 1, y0 + 12 * s, gm, 4, 160, false); }
  } else bossPost(r, P, C);
}
function dragonBoss(def) {
  var d = {
    rig: 'dragon', boss: 1, big: 1, box: [150, 60], sc: 1, frames: DRAGON_FRAMES, anims: BOSS_ORDER, render: renderDragon, post: dragonPost,
    hipY: 13, torsoH: 10, headDY: 12, headR: 4, upper: 6, fore: 6, armReach: 8, shadowW: 34, rimSh: 3, rimFoot: .4, goldMetal: 1,
    clothMix: 0, trimMix: .2, darkMix: .2, tintScale: 0, noShoulder: 1, noWeapon: 1, noClothFix: 1
  };
  for (var k in def) d[k] = def[k];
  var g = def.geo || 5.2;
  d.sc = g; d.box = [round(d.box[0] * g), round(d.box[1] * g)]; d.shadowW *= g;
  ['hipY', 'torsoH', 'headDY', 'headR', 'upper', 'fore', 'armReach'].forEach(function (p) { d[p] *= g; });
  d.index = BOSSES.length; d.seed = 101 + BOSSES.length * 7; d.aura = d.aura || bossAura;
  BOSSES.push(d);
  return d;
}
dragonBoss({ key: 'firedragon', name: '홍염룡', title: '용암 둥지의 붉은 재앙', element: 'fire', auraKind: 'ember',
  colors: { skin: '#a82c1c', skin2: '#e0a24a', cloth: '#e3772c', bone: '#efe2c4', dark: '#2a0c08', flesh: '#7a1a1a', glow: '#ffb23a', aura: '#ff6a1f', eye: '#ffe35a' } });
dragonBoss({ key: 'darkdragon', name: '흑요룡', title: '별을 삼킨 흑요석 용', element: 'shadow', auraKind: 'smoke',
  colors: { skin: '#2c2638', skin2: '#5a4a6e', cloth: '#4a2a6e', bone: '#cfc6e0', dark: '#0a0810', flesh: '#5a1a4a', glow: '#cf8cff', aura: '#9255ff', eye: '#e8b0ff' } });
