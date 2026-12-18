/* ==========================================================================
 * 55-parts : 체형 공용 조각 (뿔·날개·꼬리·로브·근육·이빨·갈기)
 * ========================================================================== */
M.FUR = 19; M.STEEL = 20; NMAT = 21;
/* 휘어진 뿔: 뿌리(x,y)에서 방향 ang 으로 len, curl 만큼 말림 */
function horn(r, x, y, ang, len, curl, w0, mat, o) {
  var pts = [x, y], a = ang, px = x, py = y, seg = 4;
  for (var i = 1; i <= seg; i++) { a += curl / seg; px += cos(a) * len / seg; py += sin(a) * len / seg; pts.push(px, py); }
  r.chain(pts, w0, .35, mat || M.BONE, o || { hi: .7, tex: function (u, v, sh) { return (floor(u * 1.3) % 3 === 0) ? sh - 1 : sh; } });
  return [px, py];
}
/* 박쥐 날개: 뿌리 (x,y), 펼침 각 ang(위·뒤쪽), span 길이, flap -1(내림)~1(올림), back=먼 날개 */
function batWing(r, x, y, span, ang, flap, mat, bone, back, s) {
  var a1 = ang - flap * .55, a2 = a1 + .9 - flap * .25;
  var el = [x + cos(a1) * span * .42, y + sin(a1) * span * .42];
  var wr = [el[0] + cos(a2) * span * .38, el[1] + sin(a2) * span * .38];
  var fingers = [], k;
  for (k = 0; k < 3; k++) {
    var fa = a2 + .55 + k * .62 + flap * .12, fl = span * (.62 - k * .1);
    fingers.push([wr[0] + cos(fa) * fl, wr[1] + sin(fa) * fl]);
  }
  var base = [x + cos(a1 + 1.9) * span * .18, y + sin(a1 + 1.9) * span * .18];
  var o = { n: [back ? .2 : -.15, -.2, .9], tex: function (u, v, sh, X, Y) { return (X + Y) % 5 === 0 ? sh - 1 : sh; } };
  var sh = back ? -.12 : 0;
  r.poly([x, y, el[0], el[1], wr[0], wr[1], fingers[0][0], fingers[0][1], lerp(wr[0], fingers[1][0], .55), lerp(wr[1], fingers[1][1], .55) + span * .05, fingers[1][0], fingers[1][1], lerp(wr[0], fingers[2][0], .5), lerp(wr[1], fingers[2][1], .5) + span * .05, fingers[2][0], fingers[2][1], base[0], base[1]], mat, { n: o.n, tex: o.tex, bias: sh });
  r.cap(x, y, el[0], el[1], 1.1 * s, .9 * s, bone, { bias: sh });
  r.cap(el[0], el[1], wr[0], wr[1], .9 * s, .7 * s, bone, { bias: sh });
  for (k = 0; k < 3; k++) r.cap(wr[0], wr[1], fingers[k][0], fingers[k][1], .6 * s, .35 * s, bone, { bias: sh });
  r.put(round(el[0] + cos(a1 - 1.2) * 1.6 * s), round(el[1] + sin(a1 - 1.2) * 1.6 * s), M.BONE, 6);
}
/* 깃털 날개 (하피·천사형) */
function featherWing(r, x, y, span, ang, flap, mat, back, s) {
  var a = ang - flap * .6, sh = back ? -.12 : 0, dn = a + (ang < -PI / 2 ? -1.55 : 1.55);
  var wr = [x + cos(a) * span * .5, y + sin(a) * span * .5], tip = [x + cos(a + .12) * span, y + sin(a + .12) * span];
  var ft = function (u, v, shd, X, Y) { return (X * 2 + Y) % 5 === 0 ? shd - 1 : shd; };
  r.poly([x, y, wr[0], wr[1], tip[0], tip[1], tip[0] + cos(dn) * span * .22, tip[1] + sin(dn) * span * .22, wr[0] + cos(dn) * span * .3, wr[1] + sin(dn) * span * .3, x + cos(dn) * span * .22, y + sin(dn) * span * .22], mat, { n: [back ? .2 : -.15, -.25, .9], bias: sh, tex: ft });
  for (var i = 0; i < 6; i++) {
    var t = i / 5, bx = lerp(wr[0], tip[0], t) + cos(dn) * span * .12, by = lerp(wr[1], tip[1], t) + sin(dn) * span * .12;
    var fa = dn + (ang < -PI / 2 ? 1 : -1) * (.5 - t * .55), fl = span * (.34 - t * .1);
    r.cap(bx, by, bx + cos(fa) * fl, by + sin(fa) * fl, 1.5 * s, .3 * s, mat, { bias: sh + (i % 2 ? -.08 : .05) });
  }
  r.cap(x, y, wr[0], wr[1], 1.3 * s, 1 * s, mat, { bias: sh + .08 });
}
/* 꼬리: 엉덩이 뒤에서 시작, 걷기 위상으로 흔들림 */
function tail(r, P, x, y, len, curl, w0, w1, mat, tip, s) {
  var sway = P.anim === 'walk' ? sin(TAU * P.ph) * .25 : P.anim === 'attack' ? .2 : 0;
  var pts = [x, y], a = -.35 + sway, px = x, py = y, seg = 5;
  for (var i = 1; i <= seg; i++) { a += curl / seg + sway * .3; px += cos(a) * len / seg; py += sin(a) * len / seg; pts.push(px, py); }
  r.chain(pts, w0, w1, mat, { bias: -.05 });
  if (tip === 'spade') r.poly([px - 1.6 * s, py + .4 * s, px + 1.2 * s, py - 2.6 * s, px + 3.2 * s, py + .6 * s, px + .6 * s, py + 1.6 * s], mat, { n: [-.2, -.4, .8], bevel: 1 });
  if (tip === 'flame') r.ell(px + .5 * s, py - 1 * s, 1.6 * s, 2.2 * s, M.GLOW, { flat: .6 });
  if (tip === 'spike') r.cap(px, py, px + cos(a) * 2.6 * s, py + sin(a) * 2.6 * s, 1 * s, .3 * s, M.BONE);
  return [px, py];
}
/* 로브(다리를 덮는 옷자락) — 밑단 너덜너덜, 걸음마다 흔들림 */
function robe(r, P, wTop, wBot, mat, ragged, o) {
  o = o || {};
  var s = P.sc, hp = P.hip, sway = P.anim === 'walk' ? sin(TAU * P.ph) * 1.2 * s : P.anim === 'attack' ? (P.f >= 2 && P.f <= 4 ? -1.4 * s : .6 * s) : 0;
  var yb = -1 * s + (o.lift || 0), top = hp[1] - 2 * s, L = hp[0] - wTop * s, R = hp[0] + wTop * s;
  var BL = -wBot * s + sway + hp[0] * .4, BR = wBot * s + sway * .5 + hp[0] * .4;
  var pts = [L, top, R, top, BR + 1 * s, yb - 2 * s], n = ragged ? 6 : 1, i;
  for (i = 0; i <= n; i++) {
    var t = i / n, x = lerp(BR, BL, t), y = yb + (ragged && i % 2 ? -2.2 * s * (.6 + hash2(i, P.f, 5) * .6) : 0);
    pts.push(x, y);
  }
  pts.push(BL - 1 * s, yb - 2 * s);
  r.poly(pts, mat, { n: [-.25, -.2, .9], grad: [1, 0, 1.2], tex: function (u, v, sh, X, Y) { return ((X - round(sway)) % 4 === 0 && Y > top + 3) ? sh - 1 : sh; } });
  return { bl: BL, br: BR, y: yb };
}
/* 가슴·복근 근육 선 */
function muscles(r, P, w, mat) {
  var s = P.sc, nk = P.neck, hp = P.hip, cx = nk[0] - .6 * s, cy = nk[1] + 3.2 * s;
  r.ell(cx - w * .45 * s, cy, w * .5 * s, 2.2 * s, mat, { hi: .86 });
  r.ell(cx + w * .45 * s, cy + .2 * s, w * .5 * s, 2.2 * s, mat, { hi: .86 });
  var ay = cy + 3.2 * s;
  for (var k = 0; k < 2; k++) {
    var yy = round(ay + k * 2.2 * s);
    if (yy > hp[1] - 2.5 * s) break;
    r.line(round(cx - 1.6 * s), yy, round(cx + 1.4 * s), yy, mat, 2, { only: 1 });
  }
  r.line(round(cx), round(ay - 1), round(lerp(cx, hp[0], .9)), round(hp[1] - 2.4 * s), mat, 2, { only: 1 });
}
/* 송곳니 한 쌍 */
function fangs(r, x, y, gap, len) {
  r.line(round(x), round(y), round(x), round(y + len), M.BONE, 7);
  r.line(round(x + gap), round(y), round(x + gap), round(y + len), M.BONE, 6);
}
/* 털/갈기 덩어리 */
function furClump(r, x, y, rx, ry, mat, seed, o) {
  r.ell(x, y, rx, ry, mat, Object.assign({ tex: function (u, v, sh, X, Y) { var hsh = hash2(X, Y >> 1, seed || 3); return hsh < .22 ? sh - 1 : hsh > .86 ? sh + 1 : sh; } }, o || {}));
}
/* 가시 줄 (등·어깨) */
function spikesAlong(r, pts, len, w, mat, ang) {
  for (var i = 0; i < pts.length; i += 2) { var a = ang == null ? -PI / 2 : ang; r.cap(pts[i], pts[i + 1], pts[i] + cos(a) * len, pts[i + 1] + sin(a) * len, w, .25, mat, { hi: .7 }); }
}
