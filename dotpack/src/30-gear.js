/* ==========================================================================
 * 30-gear : 무기 16종 · 방패 6종 · 어깨 6종 · 투구 5종 (손 좌표 기준 레이어)
 *  무기 좌표: a = 손잡이→끝 방향 거리, c = 옆(음수 = 날이 향하는 앞쪽)
 * ========================================================================== */
function W2(h, ang, a, c) { var ca = cos(ang), sa = sin(ang); return [h[0] + ca * a - sa * c, h[1] + sa * a + ca * c]; }
function wcap(r, h, ang, a1, c1, a2, c2, r1, r2, mat, o) { var p = W2(h, ang, a1, c1), q = W2(h, ang, a2, c2); r.cap(p[0], p[1], q[0], q[1], r1, r2, mat, o); }
function wpoly(r, h, ang, pts, mat, o) { var out = []; for (var i = 0; i < pts.length; i += 2) { var p = W2(h, ang, pts[i], pts[i + 1]); out.push(p[0], p[1]); } r.poly(out, mat, o); }
function wline(r, h, ang, a1, c1, a2, c2, mat, sh, o) { var p = W2(h, ang, a1, c1), q = W2(h, ang, a2, c2); r.line(p[0], p[1], q[0], q[1], mat, sh, o); }
function wdot(r, h, ang, a, c, mat, sh) { var p = W2(h, ang, a, c); r.put(round(p[0]), round(p[1]), mat, sh); }

var METAL_O = { spec: .82, hi: .6 };
var WEAPONS = {
  none:   { name: '맨손', style: 'claw', carry: 'claw', len: 4 },
  dagger: { name: '단검', style: 'stab', carry: 'down', len: 8 },
  sword:  { name: '장검', style: 'swing', carry: 'up', len: 12 },
  scimitar: { name: '곡도', style: 'swing', carry: 'up', len: 12 },
  axe:    { name: '도끼', style: 'swing', carry: 'up', len: 12 },
  mace:   { name: '철퇴', style: 'swing', carry: 'up', len: 11 },
  club:   { name: '가시 몽둥이', style: 'swing', carry: 'low', len: 11 },
  spear:  { name: '창', style: 'thrust', carry: 'spear', len: 17 },
  scythe: { name: '대낫', style: 'swing', carry: 'up', len: 14 },
  hammer: { name: '전쟁 망치', style: 'swing', carry: 'low', len: 12 },
  cleaver:{ name: '도살 식칼', style: 'swing', carry: 'up', len: 10 },
  staff:  { name: '해골 지팡이', style: 'cast', carry: 'staff', len: 9 },
  flail:  { name: '도리깨', style: 'swing', carry: 'up', len: 11 },
  greatsword: { name: '대검', style: 'swing', carry: 'shoulder', len: 16 },
  trident:{ name: '삼지창', style: 'thrust', carry: 'spear', len: 16 },
  boneclub: { name: '뼈 몽둥이', style: 'swing', carry: 'low', len: 10 }
};
var WEAPON_KEYS = Object.keys(WEAPONS);

/* 무기 그리기: 손잡이를 쥔 손 위치 h, 끝 방향 ang, 크기 s. o.glow = 속성 빛날 */
function drawWeapon(r, key, h, ang, s, o) {
  o = o || {};
  if (typeof BOSS_WDRAW !== 'undefined' && BOSS_WDRAW[key]) return BOSS_WDRAW[key](r, h, ang, s, o);
  var g = o.glow, k = s;
  function A(v) { return v * k; }
  switch (key) {
    case 'dagger':
      r.part(function () {
        wcap(r, h, ang, A(-1.4), 0, A(.8), 0, A(.8), A(.8), M.LEATHER);
        wcap(r, h, ang, A(1.1), A(-1.9), A(1.1), A(1.9), A(.7), A(.7), M.GOLD, METAL_O);
        wcap(r, h, ang, A(1.6), 0, A(7.2), A(.2), A(1.15), A(.35), M.METAL, METAL_O);
        wline(r, h, ang, A(2.2), A(-.2), A(6.2), 0, M.METAL, 6, { only: 1 });
        if (g) wline(r, h, ang, A(2.4), A(-1), A(6.8), A(-.3), M.GLOW, 5, { only: 1 });
      });
      break;
    case 'sword':
      r.part(function () {
        wcap(r, h, ang, A(-2.3), 0, A(-2.3), 0, A(1), A(1), M.GOLD, METAL_O);
        wcap(r, h, ang, A(-1.9), 0, A(1), 0, A(.8), A(.8), M.LEATHER);
        wcap(r, h, ang, A(1.3), A(-2.8), A(1.3), A(2.8), A(.8), A(.8), M.METAL, METAL_O);
        wcap(r, h, ang, A(1.8), 0, A(12), 0, A(1.35), A(.5), M.METAL, METAL_O);
        wline(r, h, ang, A(2.4), 0, A(10.4), 0, M.METAL, 6, { only: 1 });
        if (g) wline(r, h, ang, A(2.6), A(-1.1), A(11.4), A(-.4), M.GLOW, 5, { only: 1 });
        wdot(r, h, ang, A(1.3), 0, M.GEM, 5);
      });
      break;
    case 'scimitar':
      r.part(function () {
        wcap(r, h, ang, A(-1.9), 0, A(1), 0, A(.8), A(.8), M.LEATHER);
        wcap(r, h, ang, A(1.2), A(-2.3), A(1.4), A(2.2), A(.75), A(.6), M.GOLD, METAL_O);
        var C = [[1.7, 0, 1.25], [4.6, .5, 1.6], [7.6, 1.5, 1.75], [10.2, 2.9, 1.3], [12, 4.4, .35]];
        for (var i = 0; i < C.length - 1; i++) wcap(r, h, ang, A(C[i][0]), A(C[i][1]), A(C[i + 1][0]), A(C[i + 1][1]), A(C[i][2]), A(C[i + 1][2]), M.METAL, METAL_O);
        for (i = 0; i < C.length - 2; i++) wline(r, h, ang, A(C[i][0] + .5), A(C[i][1] + .7), A(C[i + 1][0]), A(C[i + 1][1] + .7), M.METAL, 2, { only: 1 });
        if (g) for (i = 0; i < C.length - 1; i++) wline(r, h, ang, A(C[i][0]), A(C[i][1] - C[i][2] + .4), A(C[i + 1][0]), A(C[i + 1][1] - C[i + 1][2] + .4), M.GLOW, 5, { only: 1 });
      });
      break;
    case 'axe':
      r.part(function () {
        wcap(r, h, ang, A(-2.6), 0, A(11.2), 0, A(.9), A(.85), M.WOOD);
        wline(r, h, ang, A(-1.5), A(.4), A(9), A(.4), M.WOOD, 2, { only: 1 });
        wcap(r, h, ang, A(9.4), 0, A(9.4), 0, A(1.3), A(1.3), M.METAL, METAL_O);
        wpoly(r, h, ang, [A(6.4), A(-.4), A(11.4), A(-.4), A(13), A(-3.4), A(12), A(-6.2), A(9), A(-5), A(6.4), A(-6.6), A(5.2), A(-3.6)], M.METAL, { n: [-.2, -.6, .8], bevel: 1 });
        wline(r, h, ang, A(13.2), A(-3.4), A(12.2), A(-6.2), M.METAL, 7, { only: 1 });
        wline(r, h, ang, A(5.2), A(-3.6), A(6.4), A(-6.6), M.METAL, 6, { only: 1 });
        wpoly(r, h, ang, [A(8.3), A(.6), A(10.5), A(.6), A(9.3), A(3.2)], M.METAL, { n: [.3, .3, .9] });
        if (g) { wline(r, h, ang, A(12.6), A(-3.6), A(11.6), A(-5.8), M.GLOW, 6, { only: 1 }); wline(r, h, ang, A(5.8), A(-4), A(6.6), A(-6.2), M.GLOW, 5, { only: 1 }); }
      });
      break;
    case 'mace':
      r.part(function () {
        wcap(r, h, ang, A(-2.2), 0, A(8), 0, A(.85), A(.85), M.LEATHER);
        wcap(r, h, ang, A(2), 0, A(8), 0, A(.75), A(.75), M.METAL, METAL_O);
        for (var i = 0; i < 4; i++) { var aa = i * PI / 2 + .4; var hc = W2(h, ang, A(9.4), 0); r.cap(hc[0], hc[1], hc[0] + cos(ang + aa) * A(3.2), hc[1] + sin(ang + aa) * A(3.2), A(1.1), A(.3), M.METAL, METAL_O); }
        var c = W2(h, ang, A(9.4), 0); r.ell(c[0], c[1], A(2.3), A(2.3), M.METAL, METAL_O);
        wcap(r, h, ang, A(10.6), 0, A(12.8), 0, A(.9), A(.25), M.METAL, METAL_O);
        if (g) { r.put(round(c[0]), round(c[1]), M.GLOW, 6); r.put(round(c[0]) - 1, round(c[1]), M.GLOW, 4); }
      });
      break;
    case 'club':
      r.part(function () {
        wcap(r, h, ang, A(-2.2), 0, A(10.6), 0, A(.9), A(2.5), M.WOOD, { tex: function (u, v, sh) { return (floor(u) % 4 === 0 && v > 0) ? sh - 1 : sh; } });
        var N = [[5, -1.6], [7, 2], [8.6, -2.4], [10.2, 2.6], [11.4, -1.4], [6.4, -.2], [9.6, .2]];
        for (var i = 0; i < N.length; i++) {
          var side = N[i][1] > 0 ? 1 : -1, len = abs(N[i][1]) > .5 ? 1.2 : 0;
          wline(r, h, ang, A(N[i][0]), A(N[i][1]), A(N[i][0]), A(N[i][1] + side * len), M.METAL, i % 2 ? 6 : 5);
        }
        if (g) wdot(r, h, ang, A(9.4), A(-.4), M.GLOW, 6);
      });
      break;
    case 'spear':
      r.part(function () {
        wcap(r, h, ang, A(-8), 0, A(12.4), 0, A(.72), A(.72), M.WOOD);
        wcap(r, h, ang, A(11.6), 0, A(12.6), 0, A(1), A(1), M.TRIM);
        wpoly(r, h, ang, [A(12.4), 0, A(14.2), A(-1.9), A(18.4), 0, A(14.2), A(1.9)], M.METAL, { n: [-.3, -.5, .8], bevel: 1 });
        wline(r, h, ang, A(13), 0, A(17.6), 0, M.METAL, 7, { only: 1 });
        if (g) wline(r, h, ang, A(13.6), A(-1.2), A(17.6), A(-.2), M.GLOW, 5, { only: 1 });
      });
      r.part(function () { var t = W2(h, ang, A(11.4), A(.8)); r.cap(t[0], t[1], t[0] + 1.6 * k, t[1] + 2.4 * k, .9 * k, .6 * k, M.CLOTH); }, { noLine: 1 });
      break;
    case 'trident':
      r.part(function () {
        wcap(r, h, ang, A(-8), 0, A(11), 0, A(.72), A(.72), M.METAL, METAL_O);
        wcap(r, h, ang, A(11), A(-2.8), A(11), A(2.8), A(.8), A(.8), M.METAL, METAL_O);
        wcap(r, h, ang, A(11), 0, A(17), 0, A(.75), A(.3), M.METAL, METAL_O);
        wcap(r, h, ang, A(11), A(-2.8), A(15.4), A(-2.6), A(.7), A(.3), M.METAL, METAL_O);
        wcap(r, h, ang, A(11), A(2.8), A(15.4), A(2.6), A(.7), A(.3), M.METAL, METAL_O);
        wdot(r, h, ang, A(14.4), A(-1.9), M.METAL, 6); wdot(r, h, ang, A(14.4), A(1.9), M.METAL, 6);
        if (g) { wdot(r, h, ang, A(16.4), 0, M.GLOW, 6); wdot(r, h, ang, A(15), A(-2.6), M.GLOW, 5); wdot(r, h, ang, A(15), A(2.6), M.GLOW, 5); }
      });
      break;
    case 'scythe':
      r.part(function () {
        wcap(r, h, ang, A(-6), 0, A(12.6), 0, A(.78), A(.78), M.WOOD);
        wline(r, h, ang, A(-5), A(.4), A(11), A(.4), M.WOOD, 2, { only: 1 });
        var C = [[12.2, .4, 1.5], [13, -2.6, 1.7], [12.6, -6, 1.5], [11, -9, 1.1], [8.6, -11.2, .3]];
        for (var i = 0; i < C.length - 1; i++) wcap(r, h, ang, A(C[i][0]), A(C[i][1]), A(C[i + 1][0]), A(C[i + 1][1]), A(C[i][2]), A(C[i + 1][2]), M.METAL, METAL_O);
        for (i = 0; i < C.length - 1; i++) wline(r, h, ang, A(C[i][0] - C[i][2] * .7), A(C[i][1]), A(C[i + 1][0] - C[i + 1][2] * .7), A(C[i + 1][1]), M.METAL, g ? 3 : 6, { only: 1 });
        if (g) for (i = 0; i < C.length - 1; i++) wline(r, h, ang, A(C[i][0] - C[i][2] * .8), A(C[i][1]), A(C[i + 1][0] - C[i + 1][2] * .8), A(C[i + 1][1]), M.GLOW, 5, { only: 1 });
        wcap(r, h, ang, A(12.4), A(.6), A(12.4), A(.6), A(1.2), A(1.2), M.METAL, METAL_O);
      });
      break;
    case 'hammer':
      r.part(function () {
        wcap(r, h, ang, A(-2.6), 0, A(9.4), 0, A(.9), A(.9), M.WOOD);
        wpoly(r, h, ang, [A(8.2), A(-4.6), A(12.2), A(-4.6), A(12.2), A(2.4), A(8.2), A(2.4)], M.METAL, { n: [-.4, -.5, .8], bevel: 1 });
        wline(r, h, ang, A(8.6), A(-4.2), A(11.8), A(-4.2), M.METAL, 7, { only: 1 });
        wline(r, h, ang, A(8.4), A(-1.2), A(12), A(-1.2), M.METAL, 2, { only: 1 });
        wpoly(r, h, ang, [A(9.2), A(2.4), A(11.2), A(2.4), A(10.2), A(5.2)], M.METAL, { n: [.3, .4, .8] });
        if (g) { wline(r, h, ang, A(8.6), A(-4.4), A(11.8), A(-4.4), M.GLOW, 5, { only: 1 }); wdot(r, h, ang, A(10.2), A(-1.2), M.GLOW, 6); }
      });
      break;
    case 'cleaver':
      r.part(function () {
        wcap(r, h, ang, A(-2.2), 0, A(1.6), 0, A(.95), A(.95), M.WOOD);
        wpoly(r, h, ang, [A(1.2), A(-.2), A(1.2), A(-4.6), A(10.6), A(-5.2), A(10.6), A(.9), A(3), A(1.2)], M.METAL, { n: [-.2, -.5, .85], bevel: 1 });
        wline(r, h, ang, A(1.6), A(-4.4), A(10.2), A(-5), M.METAL, 7, { only: 1 });
        wdot(r, h, ang, A(8.8), A(-.4), M.OUT, 0);
        wdot(r, h, ang, A(4), A(-3.2), M.FLESH, 2); wdot(r, h, ang, A(5), A(-3.6), M.FLESH, 3); wdot(r, h, ang, A(6.6), A(-2.4), M.FLESH, 2);
        if (g) wline(r, h, ang, A(2), A(-4.6), A(10.2), A(-5.2), M.GLOW, 5, { only: 1 });
      });
      break;
    case 'staff':
      r.part(function () {
        wcap(r, h, ang, A(-12.4), 0, A(6.2), 0, A(.8), A(.95), M.WOOD);
        wline(r, h, ang, A(-11), A(.4), A(5), A(.4), M.WOOD, 2, { only: 1 });
        wcap(r, h, ang, A(5.6), A(-1.6), A(8.6), A(-2.9), A(.7), A(.35), M.BONE);
        wcap(r, h, ang, A(5.6), A(1.6), A(8.6), A(2.9), A(.7), A(.35), M.BONE);
        if (o.variant % 2) {
          var c = W2(h, ang, A(8.4), 0);
          r.ell(c[0], c[1], A(2.4), A(2.1), M.BONE, { rot: ang + PI / 2 });
          var e1 = W2(h, ang, A(8.6), A(-1)), e2 = W2(h, ang, A(8.6), A(1));
          r.put(round(e1[0]), round(e1[1]), M.GLOW, 6); r.put(round(e2[0]), round(e2[1]), M.GLOW, 6);
        } else {
          var cc = W2(h, ang, A(8.2), 0);
          r.ell(cc[0], cc[1], A(1.9), A(1.9), M.GEM, { flat: .9, tex: function (u, v, sh) { return u * u + v * v < 1.2 ? 7 : u < -.4 ? 6 : 4; } });
        }
      });
      break;
    case 'flail':
      r.part(function () {
        wcap(r, h, ang, A(-1.8), 0, A(4.6), 0, A(.85), A(.85), M.WOOD);
        wcap(r, h, ang, A(4.4), 0, A(4.4), 0, A(1.05), A(1.05), M.METAL, METAL_O);
        var sag = o.sag || 0;
        for (var i = 1; i <= 4; i++) wdot(r, h, ang, A(4.6 + i * 1.3), A(sag * i * .5), M.METAL, i % 2 ? 6 : 3);
        var bc = W2(h, ang, A(11), A(sag * 2.6));
        for (var j = 0; j < 6; j++) { var aa = j * TAU / 6 + .3; r.cap(bc[0], bc[1], bc[0] + cos(aa) * A(3.4), bc[1] + sin(aa) * A(3.4), A(.9), A(.25), M.METAL, METAL_O); }
        r.ell(bc[0], bc[1], A(2.4), A(2.4), M.METAL, METAL_O);
        if (g) r.put(round(bc[0]) - 1, round(bc[1]) - 1, M.GLOW, 6);
      });
      break;
    case 'greatsword':
      r.part(function () {
        wcap(r, h, ang, A(-4), 0, A(-4), 0, A(1.25), A(1.25), M.GOLD, METAL_O);
        wcap(r, h, ang, A(-3.6), 0, A(1), 0, A(.95), A(.95), M.LEATHER, { tex: function (u, v, sh) { return floor(u) % 2 ? sh - 1 : sh; } });
        wpoly(r, h, ang, [A(1), A(-4.2), A(2.2), A(-3.6), A(2.2), A(3.6), A(1), A(4.2), A(.4), A(0)], M.METAL, { n: [-.2, -.6, .8], bevel: 1 });
        wpoly(r, h, ang, [A(2), A(-2.1), A(14.4), A(-1.7), A(17.6), A(0), A(14.4), A(1.7), A(2), A(2.1)], M.METAL, { n: [-.3, -.55, .8], bevel: 1, tex: function (u, v, sh) { return sh; } });
        wline(r, h, ang, A(3), 0, A(15.6), 0, M.METAL, 2, { only: 1 });
        wline(r, h, ang, A(3), A(-1), A(14.6), A(-1), M.METAL, 6, { only: 1 });
        wdot(r, h, ang, A(1.4), 0, M.GEM, 6);
        if (g) { wline(r, h, ang, A(3), A(-2), A(14.4), A(-1.6), M.GLOW, 5, { only: 1 }); wline(r, h, ang, A(5), 0, A(14), 0, M.GLOW, 4, { only: 1 }); }
      });
      break;
    case 'boneclub':
      r.part(function () {
        wcap(r, h, ang, A(-2), 0, A(8.6), 0, A(.95), A(1.25), M.BONE);
        var a1 = W2(h, ang, A(9.6), A(-1.3)), a2 = W2(h, ang, A(9.6), A(1.3));
        r.ell(a1[0], a1[1], A(1.7), A(1.7), M.BONE); r.ell(a2[0], a2[1], A(1.7), A(1.7), M.BONE);
        var b1 = W2(h, ang, A(-2.6), A(-.9)), b2 = W2(h, ang, A(-2.6), A(.9));
        r.ell(b1[0], b1[1], A(1.1), A(1.1), M.BONE); r.ell(b2[0], b2[1], A(1.1), A(1.1), M.BONE);
        wline(r, h, ang, A(1), A(.6), A(7), A(.8), M.BONE, 3, { only: 1 });
        if (g) { wdot(r, h, ang, A(4), A(-.4), M.GLOW, 5); wdot(r, h, ang, A(6), A(.2), M.GLOW, 5); }
      });
      break;
  }
  var W = WEAPONS[key] || WEAPONS.none;
  return { tip: W2(h, ang, A(W.len), 0), mid: W2(h, ang, A(W.len * .55), 0) };
}

/* ---------------- 방패 ---------------- */
var SHIELDS = {
  none: { name: '없음' }, round: { name: '원형 나무 방패' }, kite: { name: '연 방패' }, tower: { name: '탑 방패' },
  buckler: { name: '가시 버클러' }, skull: { name: '해골 방패' }, spiked: { name: '흑철 가시 방패' }
};
var SHIELD_KEYS = Object.keys(SHIELDS);
function drawShield(r, key, cx, cy, s, o) {
  o = o || {};
  var g = o.glow;
  function A(v) { return v * s; }
  switch (key) {
    case 'round':
      r.part(function () {
        r.ell(cx, cy, A(4.8), A(5), M.METAL, METAL_O);
        r.ell(cx, cy, A(3.8), A(4), M.WOOD, { tex: function (u, v, sh) { return (floor(u + 20) % 3 === 0) ? sh - 1 : sh; } });
        r.ell(cx - A(.2), cy - A(.2), A(1.4), A(1.4), M.METAL, METAL_O);
        r.put(round(cx - A(3.6)), round(cy), M.METAL, 6); r.put(round(cx + A(3.4)), round(cy), M.METAL, 6);
        r.put(round(cx), round(cy - A(3.8)), M.METAL, 6); r.put(round(cx), round(cy + A(3.6)), M.METAL, 4);
        if (g) r.put(round(cx - A(.6)), round(cy - A(.6)), M.GLOW, 6);
      });
      break;
    case 'kite':
      r.part(function () {
        var P = [cx - A(4.4), cy - A(5.6), cx + A(4.4), cy - A(5.6), cx + A(4.4), cy + A(.6), cx, cy + A(6.6), cx - A(4.4), cy + A(.6)];
        r.poly(P, M.TRIM, { n: [-.3, -.5, .8], bevel: 1 });
        var I = [cx - A(3.3), cy - A(4.5), cx + A(3.3), cy - A(4.5), cx + A(3.3), cy + A(.2), cx, cy + A(5.1), cx - A(3.3), cy + A(.2)];
        r.poly(I, M.CLOTH, { n: [-.2, -.3, .9], grad: [0, 1, 1] });
        r.poly([cx, cy - A(3.3), cx + A(1.8), cy - A(.2), cx, cy + A(3), cx - A(1.8), cy - A(.2)], g ? M.GLOW : M.TRIM, { shade: g ? 5 : 5 });
        r.put(round(cx), round(cy - A(.2)), g ? M.GLOW : M.GOLD, 7);
      });
      break;
    case 'tower':
      r.part(function () {
        var P = [cx - A(4.6), cy - A(7.2), cx + A(4.6), cy - A(7.2), cx + A(4.2), cy + A(7), cx - A(4.2), cy + A(7)];
        r.poly(P, M.WOOD, { n: [-.2, -.3, .9], bevel: 1, tex: function (u, v, sh, x) { return (x % 3 === 0) ? sh - 1 : sh; } });
        r.poly([cx - A(4.6), cy - A(7.2), cx + A(4.6), cy - A(7.2), cx + A(4.6), cy - A(5.4), cx - A(4.6), cy - A(5.4)], M.METAL, { n: [-.3, -.6, .7] });
        r.poly([cx - A(4.3), cy + A(5.2), cx + A(4.3), cy + A(5.2), cx + A(4.2), cy + A(7), cx - A(4.2), cy + A(7)], M.METAL, { n: [-.3, .2, .9] });
        r.poly([cx - A(1.8), cy - A(3), cx + A(1.8), cy - A(3), cx + A(1.8), cy + A(1.6), cx, cy + A(3.2), cx - A(1.8), cy + A(1.6)], M.CLOTH, { n: [0, -.2, 1] });
        r.put(round(cx), round(cy), g ? M.GLOW : M.TRIM, 6);
        for (var i = -1; i <= 1; i += 2) { r.put(round(cx + A(3.4) * i), round(cy - A(6.3)), M.METAL, 7); r.put(round(cx + A(3.3) * i), round(cy + A(6.1)), M.METAL, 6); }
      });
      break;
    case 'buckler':
      r.part(function () {
        r.ell(cx, cy, A(3.4), A(3.6), M.METAL, METAL_O);
        r.ell(cx, cy, A(2.2), A(2.4), M.LEATHER);
        r.ell(cx - A(.2), cy - A(.2), A(1), A(1), M.METAL, METAL_O);
        r.cap(cx - A(.2), cy - A(.2), cx - A(2.4), cy - A(1.4), A(.7), A(.2), M.METAL, METAL_O);
        if (g) r.put(round(cx - A(.5)), round(cy - A(.5)), M.GLOW, 6);
      });
      break;
    case 'skull':
      r.part(function () {
        r.ell(cx, cy, A(4.8), A(5), M.BONE);
        r.ell(cx - A(1.6), cy - A(.6), A(1.2), A(1.4), M.DARK, { shade: 1 });
        r.ell(cx + A(1.6), cy - A(.6), A(1.2), A(1.4), M.DARK, { shade: 1 });
        r.put(round(cx - A(1.6)), round(cy - A(.6)), M.GLOW, 6); r.put(round(cx + A(1.6)), round(cy - A(.6)), M.GLOW, 6);
        r.put(round(cx), round(cy + A(1.2)), M.DARK, 1);
        for (var i = -2; i <= 2; i++) r.put(round(cx + i * A(1)), round(cy + A(3)), M.BONE, i % 2 ? 3 : 6);
        r.line(round(cx - A(2.6)), round(cy + A(2.4)), round(cx + A(2.6)), round(cy + A(2.4)), M.BONE, 2, { only: 1 });
      });
      break;
    case 'spiked':
      r.part(function () {
        for (var j = 0; j < 8; j++) { var aa = j * TAU / 8 + .2; r.cap(cx, cy, cx + cos(aa) * A(6.6), cy + sin(aa) * A(6.6), A(1), A(.25), M.METAL, METAL_O); }
        r.ell(cx, cy, A(4.8), A(5), M.METAL, { spec: .9, bias: -.12 });
        r.ell(cx, cy, A(3.6), A(3.8), M.DARK);
        r.ell(cx, cy, A(1.5), A(1.5), M.GEM, { flat: .8, tex: function (u, v, sh) { return u + v < -.6 ? 7 : 5; } });
      });
      break;
  }
}

/* ---------------- 어깨 보호대 ---------------- */
var SHOULDERS = {
  none: { name: '없음' }, leather: { name: '가죽 어깨' }, iron: { name: '철 어깨' }, spiked: { name: '가시 어깨' },
  bone: { name: '해골 어깨' }, fur: { name: '털 망토' }
};
var SHOULDER_KEYS = Object.keys(SHOULDERS);
function drawShoulder(r, key, x, y, s, near, o) {
  o = o || {};
  var k = near ? 1 : .8;
  function A(v) { return v * s * k; }
  switch (key) {
    case 'leather':
      r.part(function () {
        r.ell(x, y, A(2.3), A(1.8), M.LEATHER);
        r.ell(x + A(.2), y + A(1.1), A(2.1), A(1.1), M.LEATHER, { bias: -.12 });
        r.line(round(x - A(1.6)), round(y + A(.4)), round(x + A(1.8)), round(y + A(.6)), M.LEATHER, 1, { only: 1 });
        r.put(round(x - A(.8)), round(y - A(.6)), M.LEATHER, 6);
      });
      break;
    case 'iron':
      r.part(function () {
        r.ell(x, y - A(.4), A(3.2), A(2.4), M.METAL, METAL_O);
        r.ell(x + A(.3), y + A(1.4), A(2.9), A(1.5), M.METAL, { spec: .9, bias: -.06 });
        r.put(round(x - A(1.2)), round(y - A(1)), M.METAL, 7);
        if (o.glow) r.put(round(x + A(.4)), round(y - A(.3)), M.GLOW, 5);
      });
      break;
    case 'spiked':
      r.part(function () {
        r.cap(x - A(.6), y - A(1), x - A(2.2), y - A(5.4), A(1.1), A(.25), M.METAL, METAL_O);
        r.cap(x + A(1.4), y - A(.8), x + A(2.6), y - A(4.6), A(1), A(.25), M.METAL, METAL_O);
        r.ell(x, y - A(.2), A(3.3), A(2.5), M.METAL, { spec: .88, bias: -.1 });
        r.ell(x + A(.2), y + A(1.4), A(2.9), A(1.4), M.DARK);
        if (o.glow) r.put(round(x), round(y), M.GLOW, 6);
      });
      break;
    case 'bone':
      r.part(function () {
        r.cap(x + A(.6), y - A(.6), x + A(3), y - A(4.4), A(.9), A(.3), M.BONE);
        r.ell(x, y, A(3), A(2.6), M.BONE);
        r.put(round(x - A(1.2)), round(y - A(.2)), M.DARK, 1); r.put(round(x + A(.4)), round(y - A(.2)), M.DARK, 1);
        r.put(round(x - A(.4)), round(y + A(1.3)), M.DARK, 2);
        if (o.glow) { r.put(round(x - A(1.2)), round(y - A(.2)), M.GLOW, 6); r.put(round(x + A(.4)), round(y - A(.2)), M.GLOW, 6); }
      });
      break;
    case 'fur':
      r.part(function () {
        for (var i = 0; i < 5; i++) { var a = -PI * .9 + i * PI * .45; r.ell(x + cos(a) * A(2.2), y + sin(a) * A(1.4) + A(.6), A(1.8), A(1.6), 19, { tex: function (u, v, sh, X, Y) { return hash2(X, Y, 7) < .25 ? sh - 1 : sh; } }); }
        r.ell(x, y, A(2.7), A(2), 19, { tex: function (u, v, sh, X, Y) { return hash2(X, Y, 9) < .2 ? sh + 1 : sh; } });
      });
      break;
  }
}

/* ---------------- 투구 ---------------- */
var HELMS = { none: { name: '없음' }, cap: { name: '철모' }, horned: { name: '뿔 투구' }, hood: { name: '두건' }, crown: { name: '왕관' } };
var HELM_KEYS = Object.keys(HELMS);
function drawHelm(r, key, hx, hy, hr, s, o) {
  o = o || {};
  switch (key) {
    case 'cap':
    case 'horned':
      r.part(function () {
        if (key === 'horned') {
          r.chain([hx - hr * .7, hy - hr * .5, hx - hr * 1.4, hy - hr * .9, hx - hr * 1.7, hy - hr * 1.7], 1.2 * s, .3 * s, M.BONE);
          r.chain([hx + hr * .7, hy - hr * .5, hx + hr * 1.5, hy - hr * .8, hx + hr * 1.8, hy - hr * 1.6], 1.2 * s, .3 * s, M.BONE);
        }
        r.ell(hx, hy - hr * .25, hr * 1.06, hr * .86, M.METAL, { cut: [0, 1, hr * .05], spec: .86, hi: .55 });
        r.rect(round(hx - hr * 1.05), round(hy - hr * .25), round(hr * 2.1), 1, M.METAL, 2);
        r.cap(hx - hr * .45, hy - hr * .3, hx - hr * .45, hy + hr * .35, .6 * s, .5 * s, M.METAL, METAL_O);
        if (o.glow) r.put(round(hx), round(hy - hr * .7), M.GLOW, 6);
      });
      break;
    case 'hood':
      if (o.pass === 'back') r.part(function () {
        r.ell(hx + hr * .25, hy + hr * .05, hr * 1.22, hr * 1.18, M.CLOTH, { bias: -.15 });
        r.poly([hx + hr * .2, hy + hr * .4, hx + hr * 1.5, hy + hr * .1, hx + hr * 1.7, hy + hr * 1.5, hx + hr * .1, hy + hr * 1.3], M.CLOTH, { n: [.2, -.1, .9], bevel: 1 });
      });
      else r.part(function () {
        r.ell(hx + hr * .2, hy - hr * .15, hr * 1.18, hr * 1.02, M.CLOTH, { hi: .8, tex: function (u, v, sh) { return (v > -hr * .42 && u < hr * .38) ? -1 : sh; } });
        r.cap(hx + hr * .9, hy - hr * .95, hx + hr * 1.9, hy - hr * .2, hr * .42, hr * .25, M.CLOTH);
      });
      break;
    case 'crown':
      r.part(function () {
        var y0 = hy - hr * .78, w = hr * .95;
        r.poly([hx - w, y0 + 1.5 * s, hx + w, y0 + 1.5 * s, hx + w, y0 - .8 * s, hx - w, y0 - .8 * s], M.GOLD, { n: [-.2, -.5, .8] });
        for (var i = -2; i <= 2; i++) { var px = hx + i * w * .48; r.poly([px - 1 * s, y0, px + 1 * s, y0, px, y0 - (i % 2 ? 2.4 : 3.6) * s], M.GOLD, { n: [-.3, -.4, .8] }); }
        r.put(round(hx), round(y0), M.GEM, 6);
      });
      break;
  }
}
