/* ==========================================================================
 * 50-fx : 속성 오라 14종 · 휘두르기 잔상 · 막기 불꽃 · 그림자 (모두 도트)
 * ========================================================================== */
function fxEll(r, cx, cy, rx, ry, mat, sh, a, back, ring) {
  var xa = floor(cx - rx - 1), xb = floor(cx + rx + 1), ya = floor(cy - ry - 1), yb = floor(cy + ry + 1);
  for (var y = ya; y <= yb; y++) for (var x = xa; x <= xb; x++) {
    var dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry, e = dx * dx + dy * dy;
    if (e > 1) continue;
    if (ring) { var e2 = ((x + .5 - cx) / (rx - 1)) * ((x + .5 - cx) / (rx - 1)) + ((y + .5 - cy) / max(.5, ry - 1)) * ((y + .5 - cy) / max(.5, ry - 1)); if (e2 <= 1) continue; if (ring === 'front' && y + .5 < cy) continue; if (ring === 'back' && y + .5 >= cy) continue; }
    r.fx(x, y, mat, sh, a, back);
  }
}
function fxPlus(r, x, y, mat, big, a, back) {
  r.fx(x, y, mat, 7, a, back);
  if (big) { r.fx(x - 1, y, mat, 5, a, back); r.fx(x + 1, y, mat, 5, a, back); r.fx(x, y - 1, mat, 5, a, back); r.fx(x, y + 1, mat, 5, a, back); }
}
/* 실루엣 윗선 찾기 (원점 좌표) */
function topAt(r, x) {
  var X = x + r.ox;
  if (X < 0 || X >= r.w) return null;
  for (var y = 0; y < r.h; y++) if (r.px[y * r.w + X]) return y - r.oy;
  return null;
}
function drawAura(r, P, C) {
  var el = C.el, bb = P.bb, B = C.B;
  if (bb[2] < 0) return;
  var x0 = bb[0] - r.ox, y0 = bb[1] - r.oy, x1 = bb[2] - r.ox, y1 = bb[3] - r.oy;
  var W = x1 - x0, H = y1 - y0, cx = (x0 + x1) * .5, ph = P.f / P.n, f = P.f, n = P.n;
  var bodyW = B.shadowW || min(W, 22);
  /* 바닥 그림자 */
  if (!B.flying) fxEll(r, (B.shadowX || 0) + (P.bx || 0) * .5, -.2, bodyW * .5 + 1, 1.7, M.OUT, 0, 120, true);
  if (C.elite && el) {
    fxEll(r, (P.bx || 0) * .5, -.2, bodyW * .5 + 3, 2.6, M.AURA, f % 2 ? 4 : 5, 210, true, 'back');
    fxEll(r, (P.bx || 0) * .5, -.2, bodyW * .5 + 3, 2.6, M.AURA, f % 2 ? 5 : 6, 230, false, 'front');
  }
  if (!el) return;
  var dens = C.elite ? 1.6 : 1, seed = (B.seed || 7) * 13 + ELEMENT_INDEX[el.key] * 7, i, k, x, y, q;
  var HH = B.auraH || H;
  switch (el.fx) {
    case 'flame':
    case 'wisp': {
      var ghost = el.fx === 'wisp', a = ghost ? 170 : 235, N = round(5 * dens);
      for (i = 0; i < N; i++) {
        x = round(lerp(x0 + 2, x1 - 2, (i + .5) / N + (hash2(i, 3, seed) - .5) * .12));
        var t = topAt(r, x); if (t == null) continue;
        var hgt = 2 + ((i * 3 + f) % 3) + (hash2(i, 9, seed) < .4 ? 1 : 0) + (C.elite ? 1 : 0);
        for (k = 0; k <= hgt; k++) {
          var sh = k === 0 ? 3 : k === hgt ? 6 : k === hgt - 1 ? 5 : 4;
          var wob = (k > 1 && ((f + i + k) % 4 === 0)) ? (i % 2 ? 1 : -1) : 0;
          r.fx(x + wob, t - k + 1, M.GLOW, sh, a, true);
          if (k < 2 && hgt > 3) r.fx(x + 1, t - k + 1, M.GLOW, 3, a, true);
        }
      }
      for (i = 0; i < round(3 * dens); i++) {
        q = ((ph + hash2(i, 1, seed)) % 1);
        x = round(lerp(x0, x1, hash2(i, 2, seed)) + sin(TAU * (q + i * .3)) * 1.5);
        y = round(y0 + 2 - q * 12);
        r.fx(x, y, M.GLOW, q < .5 ? 6 : 4, ghost ? 160 : 255, false);
      }
      break;
    }
    case 'snow': {
      for (i = 0; i < round(4 * dens); i++) {
        var bl = (f + i * 2) % 4;
        x = round(lerp(x0 - 2, x1 + 2, hash2(i, 5, seed)));
        y = round(lerp(y0, y1 - 3, hash2(i, 6, seed)) + ((f + i) % n) * .6);
        if (bl === 0) fxPlus(r, x, y, M.GLOW, 1, 255, false);
        else if (bl === 1) r.fx(x, y, M.GLOW, 6, 255, false);
      }
      for (x = round(-bodyW * .5) - 1; x <= round(bodyW * .5) + 1; x++) {
        if (hash2(x, f, seed) < .55) r.fx(x, -1, M.GLOW, 4, 120, false);
        if (hash2(x, f + 9, seed) < .3) r.fx(x, -2, M.GLOW, 5, 90, false);
      }
      break;
    }
    case 'spark': {
      var bolts = (f % 2 === 0 ? 1 : 0) + (C.elite ? 1 : 0) + (hash2(f, 1, seed) < .35 ? 1 : 0);
      for (i = 0; i < bolts; i++) {
        var side = (i + f) % 2 ? 1 : -1;
        x = round(side > 0 ? x1 - 1 : x0 + 1); y = round(lerp(y0 + 3, y1 - 4, hash2(i, f, seed)));
        var px_ = x, py_ = y;
        for (k = 0; k < 5; k++) {
          var nx = px_ + side * (1 + (hash2(k, f + i, seed) < .5 ? 1 : 0)), ny = py_ + (k % 2 ? 2 : -2) + (hash2(k, i, seed) < .5 ? 1 : 0);
          r.fxLine(px_, py_, nx, ny, M.GLOW, k < 2 ? 7 : 5, 255, false);
          px_ = nx; py_ = ny;
        }
      }
      for (i = 0; i < 3; i++) if ((f + i) % 3 === 0) r.fx(round(lerp(x0, x1, hash2(i, f, seed + 1))), round(lerp(y0, y1, hash2(i, f, seed + 2))), M.GLOW, 6, 255, false);
      break;
    }
    case 'bubble': {
      for (i = 0; i < round(3 * dens); i++) {
        q = (ph + i / 3) % 1;
        x = round(lerp(x0 + 1, x1 - 1, hash2(i, 4, seed)) + sin(TAU * q + i) * 1);
        y = round(y1 - 6 - q * (H * .8));
        if (i % 2) { r.fx(x, y, M.GLOW, 5, 230, false); r.fx(x + 1, y, M.GLOW, 4, 230, false); r.fx(x, y + 1, M.GLOW, 4, 230, false); r.fx(x + 1, y + 1, M.GLOW, 3, 230, false); r.fx(x, y, M.GLOW, 7, 255, false); }
        else { r.fx(x, y, M.GLOW, 6, 230, false); }
      }
      fxEll(r, 0, -.4, bodyW * .5 + 1, 1.8, M.AURA, 2, 130, true);
      q = ph; r.fx(round(lerp(x0, x1, .3)), round(-H * .35 + q * H * .3), M.GLOW, 5, 255, false);
      break;
    }
    case 'smoke': {
      for (i = 0; i < round(4 * dens); i++) {
        q = (ph + i / 4) % 1;
        x = lerp(x0 + 1, x1 - 1, hash2(i, 7, seed)) + sin(TAU * q + i) * 1.5;
        y = y0 + 3 - q * 9;
        var rad = 1.2 + q * 2.2;
        fxEll(r, x, y, rad, rad * .9, M.AURA, q < .5 ? 1 : 0, round(200 * (1 - q * .6)), true);
        if (q < .45) r.fx(round(x - .5), round(y - rad * .5), M.AURA, 3, 200, true);
      }
      fxEll(r, 0, -.3, bodyW * .5 + 2.5, 2, M.AURA, 0, 150, true);
      break;
    }
    case 'mote': {
      if (P.head && B.halo !== false) {
        var hx = P.head[0], hy = P.head[1] - (B.headR || 5) * P.sc - 2.5 - (f % 4 < 2 ? 0 : 1);
        for (k = -5; k <= 5; k++) { if (abs(k) === 1 && k > 0) continue; var yy = hy + (abs(k) >= 4 ? 0 : -1) * (abs(k) < 4 ? 1 : 0); r.fx(round(hx + k), round(yy + (abs(k) <= 3 ? -0 : 0)), M.GLOW, abs(k) <= 2 ? 6 : 5, 240, abs(k) <= 3 && false); }
      }
      for (i = 0; i < round(3 * dens); i++) {
        q = (ph + i / 3) % 1;
        x = round(lerp(x0 - 1, x1 + 1, hash2(i, 8, seed)));
        y = round(y1 - 4 - q * H);
        fxPlus(r, x, y, M.GLOW, q > .3 && q < .6, 230, false);
      }
      break;
    }
    case 'rock': {
      for (i = 0; i < round(3 * dens); i++) {
        var ang = TAU * (ph + i / 3), rx = bodyW * .5 + 3, ry = 2.2;
        x = round(cos(ang) * rx); y = round(-H * .22 + sin(ang) * ry - 1);
        var back = sin(ang) < 0;
        r.fx(x, y, M.STONE, 5, 255, back); r.fx(x + 1, y, M.STONE, 4, 255, back); r.fx(x, y + 1, M.STONE, 3, 255, back); r.fx(x + 1, y + 1, M.STONE, 2, 255, back);
        r.fx(x - 1, y, M.OUT, 0, 255, back); r.fx(x + 2, y + 1, M.OUT, 0, 255, back); r.fx(x, y - 1, M.OUT, 0, 200, back); r.fx(x + 1, y + 2, M.OUT, 0, 200, back);
      }
      for (x = round(-bodyW * .5) - 2; x <= round(bodyW * .5) + 2; x += 2) if (hash2(x, f, seed) < .4) r.fx(x, -1, M.AURA, 2, 140, false);
      break;
    }
    case 'drip': {
      var src = [P.tip, P.armW && P.armW.hand, P.armS && P.armS.hand];
      for (i = 0; i < src.length; i++) {
        if (!src[i]) continue;
        q = (ph * 2 + i * .37) % 1;
        x = round(src[i][0]); y = round(src[i][1] + 1 + q * 7);
        if (y < -1) { r.fx(x, y, M.AURA, 4, 255, false); r.fx(x, y - 1, M.AURA, 3, 200, false); }
      }
      fxEll(r, 0, -.4, bodyW * .5 + 1.5, 1.8, M.AURA, 1, 140, true);
      for (i = 0; i < 2; i++) { q = (ph + i * .5) % 1; r.fx(round(lerp(x0, x1, hash2(i, 3, seed))), round(y0 + 4 + sin(TAU * q) * 2), M.AURA, 5, 230, false); }
      break;
    }
    case 'rune': {
      var R1 = bodyW * .5 + 3, glyphs = [[0, -1, -1, 0, 1, 0, 0, 1], [-1, -1, 1, -1, 0, 0, 0, 1], [-1, 1, 1, 1, 0, -1, 0, 0]];
      for (i = 0; i < 3; i++) {
        var an = TAU * (ph + i / 3);
        x = round(cos(an) * R1); y = round(-H * .5 + sin(an) * 2.4);
        var bk = sin(an) < -.2, g = glyphs[i];
        for (k = 0; k < g.length; k += 2) r.fx(x + g[k], y + g[k + 1], M.GLOW, 6, bk ? 160 : 255, bk);
        r.fx(x, y, M.GLOW, 7, bk ? 160 : 255, bk);
      }
      break;
    }
    case 'star': {
      for (i = 0; i < round(4 * dens); i++) {
        var st = (f + i * 3) % 5;
        x = round(lerp(x0 - 3, x1 + 3, hash2(i, 11, seed))); y = round(lerp(y0 - 2, y1 - 2, hash2(i, 12, seed)));
        if (st === 0) fxPlus(r, x, y, M.GLOW, 1, 255, false);
        else if (st === 1) r.fx(x, y, M.WHITE, 7, 255, false);
        else if (st === 2) r.fx(x, y, M.GLOW, 4, 200, false);
      }
      fxEll(r, 0, -.4, bodyW * .5 + 3, 2.2, M.DARK, 1, 170, true);
      for (k = 0; k < 6; k++) { var aa = TAU * (ph + k / 6); r.fx(round(cos(aa) * (bodyW * .5 + 2)), round(-.4 + sin(aa) * 1.6), M.GLOW, 3 + (k % 2), 200, sin(aa) < 0); }
      break;
    }
    case 'gust': {
      for (i = 0; i < round(2 * dens + 1); i++) {
        q = (ph + i / 3) % 1;
        var yy2 = round(-H * (.15 + .3 * i) + 1), xs = round(lerp(x1 + 4, x0 - 6, q));
        for (k = 0; k < 6; k++) { var xx = xs + k, yy3 = yy2 + (k === 0 || k === 5 ? 1 : 0); r.fx(xx, yy3, k < 2 ? M.WHITE : M.GLOW, k < 2 ? 7 : 5, k < 2 ? 230 : 170, i % 2 === 1); }
      }
      break;
    }
    case 'ember': {
      for (i = 0; i < round(4 * dens); i++) {
        q = (ph + hash2(i, 13, seed)) % 1;
        x = round(lerp(x0, x1, hash2(i, 14, seed)) + sin(TAU * q * 2 + i) * 1.2); y = round(y1 - 5 - q * (H + 6));
        r.fx(x, y, M.GLOW, q < .4 ? 7 : q < .7 ? 5 : 3, 255, false);
      }
      for (i = 0; i < 2; i++) { q = (ph + i * .5) % 1; fxEll(r, lerp(x0, x1, .3 + i * .4), y0 + 2 - q * 7, 1.4 + q * 1.4, 1.2 + q, M.DARK, 2, round(150 * (1 - q)), true); }
      break;
    }
    case 'fly': {
      var hc = P.head || [cx, y0 + 4];
      for (i = 0; i < 3; i++) {
        var a2 = TAU * (ph * 2 + i / 3);
        x = round(hc[0] + cos(a2) * (5 + i)); y = round(hc[1] - 3 + sin(a2 * 2) * 2.5);
        r.fx(x, y, M.OUT, 0, 255, false); r.fx(x, y - 1, M.WHITE, 5, f % 2 ? 140 : 0, false);
      }
      for (i = 0; i < 3; i++) { q = (ph + i / 3) % 1; fxEll(r, lerp(x0, x1, hash2(i, 15, seed)), -1.5 - q * 3, 1.5 + q * 1.5, 1 + q, M.AURA, 3, round(120 * (1 - q)), true); }
      break;
    }
  }
}

/* 휘두르기 잔상 */
function angLerp(a, b, t) { var d = ((b - a + PI * 3) % TAU) - PI; return a + d * t; }
function drawSmear(r, P, C) {
  if (!P.smear || !P.smear.from) return;
  var B = C.B, G = C.G, s = P.sc, W = WEAPONS[G.weapon] || WEAPONS.none, style = P.smear.style;
  var len = (W.len || 5) * s * (B.wScale || 1), fr = P.smear.from;
  var h1 = [P.shW[0] + fr[0] * s, P.shW[1] + fr[1] * s], h2 = P.armW.hand, a1 = fr[2], a2 = P.wAng;
  var glowMat = C.el ? M.GLOW : M.WHITE;
  if (style === 'stab' || style === 'thrust') {
    var t1 = W2(h1, a1, len, 0), t2 = P.tip || W2(h2, a2, len, 0);
    for (var j = -1; j <= 1; j++) {
      var o = j * 1.2;
      r.fxLine(t1[0] + 4, t1[1] + o, t2[0] + 2, t2[1] + o, j ? glowMat : M.WHITE, j ? 5 : 7, j ? 150 : 220, false);
    }
    return;
  }
  if (style === 'cast') {
    var tip = W2(h2, a2, 8.4 * s, 0), rad = P.f === 2 ? 4 : 6;
    fxEll(r, tip[0], tip[1], rad, rad, M.GLOW, 5, 120, false);
    fxEll(r, tip[0], tip[1], rad * .55, rad * .55, M.GLOW, 6, 220, false);
    for (var k = 0; k < 8; k++) { var aa = k * TAU / 8 + P.f * .4; r.fxLine(tip[0] + cos(aa) * (rad - 1), tip[1] + sin(aa) * (rad - 1), tip[0] + cos(aa) * (rad + 2 + (k % 2) * 2), tip[1] + sin(aa) * (rad + 2 + (k % 2) * 2), M.GLOW, 6, 230, false); }
    r.fx(round(tip[0]), round(tip[1]), M.WHITE, 7, 255, false);
    return;
  }
  var inner = style === 'claw' ? .3 : (B.smearInner || .5), da = abs(angLerp(a1, a2, 1) - a1);
  var steps = max(34, ceil(len * 1.1 * da * 1.3 + sqrt((h2[0] - h1[0]) * (h2[0] - h1[0]) + (h2[1] - h1[1]) * (h2[1] - h1[1])) * 1.3));
  var edgeW = min(.18, 3.2 / (len * (1.1 - inner)));
  var used = {};
  for (var i = 0; i <= steps; i++) {
    var t = i / steps, a = angLerp(a1, a2, t), hx = lerp(h1[0], h2[0], t), hy = lerp(h1[1], h2[1], t);
    if (t < .12) continue;
    var alpha = round(70 + 185 * t);
    for (var rr = len * inner; rr <= len * 1.1; rr += .45) {
      var x = round(hx + cos(a) * rr), y = round(hy + sin(a) * rr), key = x + ',' + y;
      if (used[key] && used[key] >= alpha) continue; used[key] = alpha;
      var u = (rr - len * inner) / (len * (1.1 - inner));
      if (u < 1 - t * 1.15) continue;
      if (style === 'claw') { if (((rr * 2) | 0) % 3) continue; }
      var edge = u > 1 - edgeW;
      if (B.boss) r.fx(x, y, edge ? M.WHITE : glowMat, edge ? 7 : u > .82 ? 5 : u > .55 ? 4 : 3, edge ? 255 : round(alpha * (.25 + u * .75)), false);
      else r.fx(x, y, edge ? M.WHITE : glowMat, edge ? 7 : u > .55 ? 6 : 5, edge ? 255 : round(alpha * (.45 + u * .55)), false);
    }
  }
}
function blockSpark(r, P, C) {
  var c = P.shieldAt, x = round(c[0] - 4.5 * P.sc), y = round(c[1] - 1);
  for (var k = 0; k < 6; k++) { var a = PI + (k - 2.5) * .45; r.fxLine(x, y, x + cos(a) * (3 + k % 2 * 2), y + sin(a) * (3 + k % 2 * 2), k % 2 ? M.WHITE : (C.el ? M.GLOW : M.WHITE), k % 2 ? 7 : 6, 255, false); }
  r.fx(x, y, M.WHITE, 7, 255, false);
}
