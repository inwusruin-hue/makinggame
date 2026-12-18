/* ==========================================================================
 * 40-compose : 몸 파츠 공통(팔·다리·손·발) + 한 프레임 합성 파이프라인
 * ========================================================================== */
function limbOpt(near, extra) {
  var o = { bias: near ? 0 : -.09 };
  if (extra) for (var k in extra) o[k] = extra[k];
  return o;
}
function drawFoot(r, B, L, s, near, type, mat) {
  var ax = L.ankle[0], ay = L.ankle[1], o = limbOpt(near);
  switch (type) {
    case 'boot':
      r.cap(ax + .4 * s, ay - .2 * s, ax - 2.1 * s, ay + .9 * s, 1.5 * s, 1.15 * s, mat || M.LEATHER, o);
      r.line(round(ax - 2.6 * s), round(ay + 1.6 * s), round(ax + 1.2 * s), round(ay + 1.6 * s), mat || M.LEATHER, 1, { only: 1 });
      break;
    case 'greave':
      r.cap(ax + .4 * s, ay - .4 * s, ax - 2.2 * s, ay + .9 * s, 1.55 * s, 1.15 * s, M.METAL, limbOpt(near, METAL_O));
      break;
    case 'claw':
      r.ell(ax - .9 * s, ay + .9 * s, 2 * s, 1.1 * s, mat || M.SKIN, o);
      r.put(round(ax - 2.9 * s), round(ay + 1.4 * s), M.BONE, 5); r.put(round(ax - 2.2 * s), round(ay + 1.7 * s), M.BONE, 4);
      break;
    case 'hoof':
      r.cap(ax, ay - .4 * s, ax - .6 * s, ay + .9 * s, 1.3 * s, 1.35 * s, M.DARK, o);
      r.put(round(ax - .6 * s), round(ay + 1.6 * s), M.DARK, 4);
      break;
    case 'bone':
      r.cap(ax, ay, ax - 2 * s, ay + 1.2 * s, .8 * s, .6 * s, M.BONE, o);
      r.put(round(ax - 2.4 * s), round(ay + 1.5 * s), M.BONE, 5);
      break;
    case 'none': break;
    default:
      r.ell(ax - .9 * s, ay + .9 * s, 1.9 * s, 1.05 * s, mat || M.SKIN, o);
  }
}
function drawLeg(r, P, C, i) {
  var B = C.B, L = P.legs[i], s = P.sc, near = i === 1, mt = B.legMat || [M.SKIN, M.SKIN, M.SKIN];
  r.part(function () {
    if (B.legDraw) { B.legDraw(r, P, C, i, L, near); return; }
    r.cap(L.hip[0], L.hip[1], L.knee[0], L.knee[1], B.legR[0] * s, B.legR[1] * s, mt[0], limbOpt(near, B.legTex ? { tex: B.legTex } : null));
    r.cap(L.knee[0], L.knee[1], L.ankle[0], L.ankle[1], B.legR[1] * s, B.legR[2] * s, mt[1], limbOpt(near, B.legTex ? { tex: B.legTex } : null));
    drawFoot(r, B, L, s, near, B.foot, mt[2]);
    if (B.kneePad) r.ell(L.knee[0] - .3 * s, L.knee[1], 1.4 * s, 1.2 * s, B.kneePad, limbOpt(near, METAL_O));
  });
}
function drawHand(r, B, x, y, ang, s, near, type, mat) {
  var o = limbOpt(near);
  switch (type) {
    case 'claw':
      r.ell(x, y, 1.3 * s, 1.2 * s, mat || M.SKIN, o);
      for (var i = -1; i <= 1; i++) {
        var a = ang + i * .45, px = x + cos(a) * 1.4 * s, py = y + sin(a) * 1.4 * s;
        r.line(round(px), round(py), round(px + cos(a) * 1.6 * s), round(py + sin(a) * 1.6 * s), M.BONE, i ? 4 : 6);
      }
      break;
    case 'gauntlet': r.ell(x, y, 1.45 * s, 1.35 * s, M.METAL, limbOpt(near, METAL_O)); break;
    case 'bone': r.ell(x, y, 1.05 * s, 1.05 * s, M.BONE, o); break;
    default: r.ell(x, y, 1.3 * s, 1.25 * s, mat || M.SKIN, o);
  }
}
function drawArm(r, P, C, A, near, opt) {
  var B = C.B, s = P.sc, mt = B.armMat || [M.SKIN, M.SKIN, M.SKIN];
  var ang = atan2(A.hand[1] - A.el[1], A.hand[0] - A.el[0]);
  r.part(function () {
    if (B.armDraw) { B.armDraw(r, P, C, A, near, ang); return; }
    r.cap(A.sh[0], A.sh[1], A.el[0], A.el[1], B.armR[0] * s, B.armR[1] * s, mt[0], limbOpt(near, B.armTex ? { tex: B.armTex } : null));
    r.cap(A.el[0], A.el[1], A.hand[0], A.hand[1], B.armR[1] * s, B.armR[2] * s, mt[1], limbOpt(near, B.armTex ? { tex: B.armTex } : null));
    if (B.bracer) r.cap(lerp(A.el[0], A.hand[0], .35), lerp(A.el[1], A.hand[1], .35), lerp(A.el[0], A.hand[0], .8), lerp(A.el[1], A.hand[1], .8), B.armR[1] * s + .35, B.armR[2] * s + .3, B.bracer, limbOpt(near, B.bracer === M.METAL ? METAL_O : null));
    if (!(opt && opt.noHand)) drawHand(r, B, A.hand[0], A.hand[1], ang, s, near, B.hand, mt[2]);
  });
}
function drawWeaponArm(r, P, C) {
  var B = C.B, G = C.G, s = P.sc;
  var key = G.weapon;
  if (key && key !== 'none') {
    var info = drawWeapon(r, key, P.armW.hand, P.wAng, s * (B.wScale || 1), { glow: C.glowGear, variant: C.variant, sag: P.anim === 'walk' ? sin(TAU * P.ph) : P.anim === 'attack' ? [-.5, -.8, 1.4, 2, 1, 0][P.f] : .4 });
    P.tip = info.tip; P.wmid = info.mid;
  } else P.tip = P.armW.hand;
  drawArm(r, P, C, P.armW, false);
  if (G.shoulder && G.shoulder !== 'none' && !B.noShoulder) drawShoulder(r, G.shoulder, P.shW[0] + .4 * s, P.shW[1] - .4 * s, s * (B.padScale || 1) * .78, false, { glow: C.glowGear });
}
function drawShieldArm(r, P, C) {
  var B = C.B, G = C.G, s = P.sc;
  if (G.shield && G.shield !== 'none') {
    drawArm(r, P, C, P.armS, true);
    var hx = P.armS.hand[0] + (P.shieldFront ? -.4 * s : .9 * s), hy = P.armS.hand[1] + (P.shieldFront ? -.6 * s : .2 * s);
    if (P.anim === 'block') hx += P.f * .6;
    drawShield(r, G.shield, hx, hy, s * (B.shieldScale || 1), { glow: C.glowGear });
    P.shieldAt = [hx, hy];
  } else if (B.offhand && P.anim !== 'block') {
    drawArm(r, P, C, P.armS, true);
  } else {
    drawArm(r, P, C, P.armS, true);
  }
}

/* 공통 얼굴 조각 */
function eyePair(r, x1, y1, x2, y2, P, o) {
  o = o || {};
  var mat = o.mat == null ? M.EYE : o.mat;
  if (P.eyes === 'shut') {
    r.put(round(x1), round(y1), M.OUT, 0); r.put(round(x1) + 1, round(y1), M.OUT, 0);
    if (x2 != null) { r.put(round(x2), round(y2), M.OUT, 0); r.put(round(x2) + 1, round(y2), M.OUT, 0); }
    return;
  }
  var w = o.w || 1;
  r.put(round(x1), round(y1), mat, 6); if (w > 1) r.put(round(x1) + 1, round(y1), mat, 4);
  if (x2 != null) { r.put(round(x2), round(y2), mat, 7); if (w > 1) r.put(round(x2) + 1, round(y2), mat, 5); }
  if (o.brow) {
    var bm = o.browMat == null ? M.SKIN : o.browMat, d = P.eyes === 'glare' ? 1 : 0;
    r.put(round(x1) - 1, round(y1) - 1 - d, bm, 1); r.put(round(x1), round(y1) - 1, bm, 1);
    if (x2 != null) { r.put(round(x2), round(y2) - 1, bm, 1); r.put(round(x2) + 1, round(y2) - 1 - d, bm, 1); }
  }
}

/* ---------------- 한 프레임 합성 ---------------- */
/* 넉넉한 작업판 크기 (나중에 모든 프레임 합집합으로 잘라 냄) */
function workSize(B) {
  if (!B._ws) {
    var tall = B.hipY + B.torsoH + B.headDY + B.headR * 2, reach = (B.upper + B.fore) + 18 * B.sc * (B.wScale || 1);
    var W = round(max(B.box[0], tall * 1.2 + reach * 2) + 8), H = round(max(B.box[1], tall + reach) + 10);
    var bot = B.boss ? max(30, round(B.sc * 5.8)) : 6;
    B._ws = [W + (W & 1), H + bot - 6, round(W / 2), H - 6];
  }
  return B._ws;
}
function renderBiped(B, G, el, elite, anim, f, variant) {
  var ws = workSize(B), r = new Raster(ws[0], ws[1], { big: B.big });
  r.ox = ws[2] + round(B.cx || 0); r.oy = ws[3];
  var P = poseBiped(B, G, anim, f);
  var C = { B: B, G: G, el: el, elite: elite, P: P, anim: anim, f: f, variant: variant | 0, glowGear: elite || (el && B.glowGear) };
  if (B.back) r.part(function () { B.back(r, P, C); }, B.backOpt);
  if (B.legsFirst) { drawLeg(r, P, C, 0); drawLeg(r, P, C, 1); }
  if (!P.wFront) drawWeaponArm(r, P, C);
  if (!B.legsFirst && B.rig !== 'float') { drawLeg(r, P, C, 0); drawLeg(r, P, C, 1); }
  if (B.rig === 'float' && B.legs !== false) { drawLeg(r, P, C, 0); drawLeg(r, P, C, 1); }
  r.part(function () { B.torso(r, P, C); }, B.torsoOpt);
  if (B.mid) B.mid(r, P, C);
  var ha = G.helm && G.helm !== 'none' && B.helmAt ? B.helmAt(P) : null;
  if (ha && G.helm === 'hood') drawHelm(r, 'hood', ha[0], ha[1], ha[2], P.sc, { pass: 'back' });
  B.head(r, P, C);
  if (ha) drawHelm(r, G.helm, ha[0], ha[1], ha[2], P.sc, { glow: C.glowGear, pass: 'front' });
  if (elite && B.crownAt && (!G.helm || G.helm === 'none')) { var ca = B.crownAt(P); drawHelm(r, 'crown', ca[0], ca[1], ca[2], P.sc, {}); }
  drawShieldArm(r, P, C);
  if (G.shoulder && G.shoulder !== 'none' && !B.noShoulder) drawShoulder(r, G.shoulder, P.shS[0] + .3 * P.sc, P.shS[1] - .5 * P.sc, P.sc * (B.padScale || 1), true, { glow: C.glowGear });
  if (P.wFront) {
    drawWeaponArm(r, P, C);
    /* 두 손 잡기: 앞으로 휘두를 때 보조 손을 자루 위에 다시 */
    if (P.grip2) r.part(function () { var A = P.armS; drawHand(r, B, A.hand[0], A.hand[1], atan2(A.hand[1] - A.el[1], A.hand[0] - A.el[0]), P.sc, true, B.hand, (B.armMat || [])[2]); });
  }
  if (B.front) r.part(function () { B.front(r, P, C); }, B.frontOpt);
  finishSprite(r, P, C);
  return { r: r, P: P };
}
function finishSprite(r, P, C) {
  var B = C.B;
  r.despeckle();
  if (C.el && C.el.veins) veinPass(r, C);
  var bb = opaqueBounds(r);
  P.bb = bb;
  if (C.el) r.rim(B.rimSh || (C.elite ? 3 : 2), bb[1] + 1, bb[3] - (B.rimFoot || 3) * P.sc);
  r.outline();
  P.bb = opaqueBounds(r);
  (B.aura || drawAura)(r, P, C);
  drawSmear(r, P, C);
  if (B.post) B.post(r, P, C);
  if (P.anim === 'block' && P.spark && P.shieldAt) blockSpark(r, P, C);
}
function opaqueBounds(r) {
  var w = r.w, h = r.h, x0 = w, y0 = h, x1 = -1, y1 = -1, px = r.px;
  for (var y = max(0, r.dy0); y <= min(h - 1, r.dy1); y++) for (var x = max(0, r.dx0); x <= min(w - 1, r.dx1); x++) if (px[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
}
/* 용암 속성: 피부에 빛나는 균열 */
function veinPass(r, C) {
  var w = r.w, h = r.h, px = r.px, seed = 31;
  for (var y = max(1, r.dy0); y < min(h - 1, r.dy1 + 1); y++) for (var x = max(1, r.dx0); x < min(w - 1, r.dx1 + 1); x++) {
    var i = y * w + x, c = px[i];
    if (!c) continue;
    var m = matOf(c);
    if (m !== M.SKIN && m !== M.STONE && m !== M.SKIN2) continue;
    var v = hash2(x >> 1, y >> 1, seed), u = hash2(x, y, seed + 3);
    if (v < .14 && u < .65) px[i] = CI(M.GLOW, shOf(c) >= 4 ? 5 : 3);
  }
}
