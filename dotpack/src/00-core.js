/* ==========================================================================
 * 00-core : 인덱스 컬러 도트 래스터 엔진 (안티앨리어싱 없음)
 *  - 모든 그림은 작은 원본 해상도에 정수 좌표로 직접 찍는다.
 *  - 픽셀 = 재질(mat) * 8 + 명암(shade) + 1  (0 = 투명)
 *  - 명암 0 = 선(가장 어두움), 1~6 = 어두움→밝음, 7 = 반짝임
 * ========================================================================== */
var TAU = Math.PI * 2, PI = Math.PI;
var abs = Math.abs, min = Math.min, max = Math.max, sin = Math.sin, cos = Math.cos,
    sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil, round = Math.round, atan2 = Math.atan2;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }

/* 재질 번호 */
var M = {
  SKIN: 0, SKIN2: 1, CLOTH: 2, TRIM: 3, LEATHER: 4, METAL: 5, GOLD: 6, BONE: 7,
  HAIR: 8, GLOW: 9, DARK: 10, FLESH: 11, STONE: 12, WOOD: 13, AURA: 14, GEM: 15,
  EYE: 16, OUT: 17, WHITE: 18
};
var NMAT = 19, NS = 8;
function CI(mat, sh) { return mat * NS + sh + 1; }
function matOf(c) { return ((c - 1) / NS) | 0; }
function shOf(c) { return (c - 1) % NS; }

/* 결정적 난수 */
function hash2(x, y, s) {
  var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}
function RNG(seed) {
  var s = (seed >>> 0) || 0x9e3779b9;
  return function () {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

/* ---------------- 색 ---------------- */
function hex2rgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  var n = parseInt(h.slice(0, 6), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
function rgb2hsl(c) {
  var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = max(r, g, b), mn = min(r, g, b),
      h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) {
    var d = mx - mn;
    s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
  if (s === 0) { var v = round(l * 255); return [v, v, v]; }
  var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  function f(t) { t = (t % 1 + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
  return [round(f(h + 1 / 3) * 255), round(f(h) * 255), round(f(h - 1 / 3) * 255)];
}
function mixc(a, b, t) { return [round(a[0] + (b[0] - a[0]) * t), round(a[1] + (b[1] - a[1]) * t), round(a[2] + (b[2] - a[2]) * t)]; }
function hueToward(h, target, amt) { var d = ((target - h + 540) % 360) - 180; return h + clamp(d, -amt, amt); }

/* 색조 이동 명암 램프(8칸): 그림자는 푸른 보라로, 빛은 노랑으로 살짝 돈다 */
function rampOf(hex, kind) {
  var c = typeof hex === 'string' ? hex2rgb(hex) : hex;
  if (kind === 'glow') {
    return [mixc(c, [8, 4, 20], .62), mixc(c, [8, 4, 20], .42), mixc(c, [8, 4, 20], .22), c,
            mixc(c, [255, 255, 255], .28), mixc(c, [255, 255, 255], .52), mixc(c, [255, 255, 255], .76), [255, 255, 255]];
  }
  var hsl = rgb2hsl(c), h = hsl[0], s = hsl[1], l = hsl[2];
  if (kind === 'gold') {
    /* 금·청동: 채도 유지, 그림자는 주황·붉은 쪽, 빛은 노란 쪽 */
    var GL = [.08, .15, .24, .35, .47, .6, .75, .9], f = clamp(l / .5, .72, 1.08), outG = [];
    for (var gi = 0; gi < 8; gi++) {
      var gh = gi < 4 ? hueToward(h, 12, (4 - gi) * 4) : hueToward(h, 54, (gi - 4) * 3);
      outG.push(hsl2rgb(gh, gi === 7 ? .5 : clamp(max(s, .5) + (gi < 2 ? -.1 : 0), 0, 1), min(.95, GL[gi] * (gi === 7 ? 1 : f))));
    }
    return outG;
  }
  var metal = kind === 'metal', w = s < .12 ? .35 : 1;
  var Ls = metal ? [.12, .2, .3, .42, .56, .72, .86, .97] : null;
  var out = [];
  var specs = [
    [-36, .05, .26], [-26, .06, .46], [-16, .05, .64], [-7, .03, .82], [0, 0, 1], [7, -.05, 0], [13, -.1, 0], [18, -.3, 0]
  ];
  for (var i = 0; i < 8; i++) {
    var sp = specs[i], hh, ss, ll;
    if (i < 4) hh = hueToward(h, 248, -sp[0] * w); else hh = hueToward(h, 52, sp[0] * w);
    ss = clamp(s + sp[1] * (s > .1 ? 1 : 0) * (metal && s > .35 && i >= 5 && i < 7 ? .2 : 1), 0, 1);
    if (metal) {
      ll = Ls[i] * clamp(l * 1.9, .42, 1.15);
      /* 흑철: 면은 어둡게, 모서리 반사광(6·7)만 밝게 */
      if (l < .3) ll = [.05, .08, .115, .155, .2, .27, .5, .76][i] * (.8 + l);
      ll = clamp(ll, 0, i === 7 ? .98 : .95);
    } else if (i <= 4) ll = l * sp[2];
    else ll = l + (1 - l) * [0, 0, 0, 0, 0, .26, .5, .78][i];
    if (i === 0) { ll = min(ll, .13); ss = min(ss, .55); }
    out.push(hsl2rgb(hh, ss, ll));
  }
  return out;
}

/* ---------------- 래스터 ---------------- */
function Raster(w, h, opt) {
  opt = opt || {};
  this.w = w; this.h = h;
  this.px = new Uint8Array(w * h);   // 본체(합성 결과)
  this.s = new Uint8Array(w * h);    // 파츠 임시판
  this.fb = new Uint8Array(w * h);   // 뒤 이펙트
  this.ba = new Uint8Array(w * h);
  this.ff = new Uint8Array(w * h);   // 앞 이펙트
  this.fa = new Uint8Array(w * h);
  this.x0 = w; this.y0 = h; this.x1 = -1; this.y1 = -1;
  this.dx0 = w; this.dy0 = h; this.dx1 = -1; this.dy1 = -1; /* 그려진 전체 영역 */
  var L = opt.light || [-0.58, -0.66, 0.48], n = sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]);
  this.L = [L[0] / n, L[1] / n, L[2] / n];
  this.big = !!opt.big;   // 보스: 명암 6단계
  this.ox = 0; this.oy = 0; // 원점 이동(파츠 좌표 → 판 좌표)
}
var RP = Raster.prototype;
RP.clear = function () { this.px.fill(0); this.s.fill(0); this.fb.fill(0); this.ff.fill(0); this.ba.fill(0); this.fa.fill(0); };
RP.q = function (I, bias) {
  var T = (I + 1) * .5 + (bias || 0);
  if (this.big) { T -= .07; return T < .2 ? 1 : T < .36 ? 2 : T < .52 ? 3 : T < .7 ? 4 : T < .87 ? 5 : 6; }
  return T < .3 ? 2 : T < .5 ? 3 : T < .76 ? 4 : 5;
};
RP.lit = function (nx, ny, nz, o) {
  var L = this.L, I = nx * L[0] + ny * L[1] + nz * L[2];
  if (o.flat != null) I = o.flat;
  var s = this.q(I, o.bias);
  if (o.spec && I > o.spec) s = 7;
  else if (o.hi && I > o.hi) s = 6;
  if (o.lo != null && s < o.lo) s = o.lo;
  if (o.hiCap != null && s > o.hiCap) s = o.hiCap;
  return s;
};
RP.put = function (x, y, mat, sh) {
  x = (x + this.ox) | 0; y = (y + this.oy) | 0;
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
  this.s[y * this.w + x] = mat * NS + sh + 1;
  if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x;
  if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y;
};
/* 이미 찍힌 임시판 픽셀만 다시 칠하기(무늬용) */
RP.get = function (x, y) {
  x = (x + this.ox) | 0; y = (y + this.oy) | 0;
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
  return this.s[y * this.w + x];
};
RP.getPx = function (x, y) {
  x = (x + this.ox) | 0; y = (y + this.oy) | 0;
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
  return this.px[y * this.w + x];
};
RP.repaint = function (x, y, mat, sh) { if (this.get(x, y)) this.put(x, y, mat, sh); };
RP.dot = function (x, y, mat, sh) { this.put(round(x), round(y), mat, sh == null ? 4 : sh); };

function texApply(o, u, v, sh, x, y) { return o.tex ? o.tex(u, v, sh, x, y) : sh; }

/* 타원(회전 가능) — 구 명암 */
RP.ell = function (cx, cy, rx, ry, mat, o) {
  o = o || {};
  if (rx < .5) rx = .5; if (ry < .5) ry = .5;
  var rot = o.rot || 0, cs = cos(rot), sn = sin(rot), R = max(rx, ry) + 1;
  var xa = floor(cx - R), xb = floor(cx + R), ya = floor(cy - R), yb = floor(cy + R);
  var cut = o.cut; // [nx,ny,d] 반평면 자르기
  for (var y = ya; y <= yb; y++) for (var x = xa; x <= xb; x++) {
    var dx = x + .5 - cx, dy = y + .5 - cy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
    var e = (u * u) / (rx * rx) + (v * v) / (ry * ry);
    if (e > 1) continue;
    if (cut && dx * cut[0] + dy * cut[1] > cut[2]) continue;
    var nu = u / rx, nv = v / ry, nz = sqrt(max(0, 1 - e));
    var nx = nu * cs - nv * sn, ny = nu * sn + nv * cs;
    var sh = o.shade != null ? o.shade : this.lit(nx, ny, nz, o);
    sh = texApply(o, u, v, sh, x, y);
    if (sh < 0) continue;
    this.put(x, y, mat, clamp(sh, 0, 7));
  }
};
RP.circ = function (cx, cy, r, mat, o) { this.ell(cx, cy, r, r, mat, o); };

/* 끝이 둥근 막대(굵기 변화) — 원통 명암 */
RP.cap = function (x1, y1, x2, y2, r1, r2, mat, o) {
  o = o || {};
  var R = max(r1, r2) + 1;
  var xa = floor(min(x1, x2) - R), xb = floor(max(x1, x2) + R), ya = floor(min(y1, y2) - R), yb = floor(max(y1, y2) + R);
  var dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1e-6, len = sqrt(L2);
  var flatEnd = o.flatEnd;
  for (var y = ya; y <= yb; y++) for (var x = xa; x <= xb; x++) {
    var px = x + .5, py = y + .5, t = ((px - x1) * dx + (py - y1) * dy) / L2;
    if (flatEnd && (t < 0 || t > 1)) continue;
    var tc = t < 0 ? 0 : t > 1 ? 1 : t;
    var qx = x1 + dx * tc, qy = y1 + dy * tc, r = r1 + (r2 - r1) * tc;
    var ex = px - qx, ey = py - qy, d2 = ex * ex + ey * ey;
    if (d2 > r * r) continue;
    var nz = sqrt(max(0, 1 - d2 / (r * r))), nx = ex / r, ny = ey / r;
    var sh = o.shade != null ? o.shade : this.lit(nx, ny, nz, o);
    if (o.tex) sh = o.tex(t * len, (ex * -dy + ey * dx) / len, sh, x, y, r);
    if (sh < 0) continue;
    this.put(x, y, mat, clamp(sh, 0, 7));
  }
};

/* 여러 마디 곡선 막대 (뿔·꼬리·촉수) */
RP.chain = function (pts, r0, r1, mat, o) {
  var n = pts.length / 2 - 1, i;
  for (i = 0; i < n; i++) {
    var a = r0 + (r1 - r0) * (i / n), b = r0 + (r1 - r0) * ((i + 1) / n);
    this.cap(pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3], a, b, mat, o);
  }
};

/* 다각형 — 평면 명암(법선 지정) + 모서리 빛/그림자(bevel) */
RP.poly = function (pts, mat, o) {
  o = o || {};
  var n = pts.length / 2, xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, i, j;
  for (i = 0; i < n; i++) { var X = pts[i * 2], Y = pts[i * 2 + 1]; if (X < xa) xa = X; if (X > xb) xb = X; if (Y < ya) ya = Y; if (Y > yb) yb = Y; }
  xa = floor(xa); xb = floor(xb); ya = floor(ya); yb = floor(yb);
  var W = xb - xa + 3, H = yb - ya + 3, mask = new Uint8Array(W * H);
  for (var y = ya; y <= yb; y++) {
    var py = y + .5;
    for (var x = xa; x <= xb; x++) {
      var px = x + .5, inside = false;
      for (i = 0, j = n - 1; i < n; j = i++) {
        var xi = pts[i * 2], yi = pts[i * 2 + 1], xj = pts[j * 2], yj = pts[j * 2 + 1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) mask[(y - ya + 1) * W + (x - xa + 1)] = 1;
    }
  }
  var base;
  if (o.shade != null) base = o.shade;
  else { var nn = o.n || [0, 0, 1], l = sqrt(nn[0] * nn[0] + nn[1] * nn[1] + nn[2] * nn[2]); base = this.lit(nn[0] / l, nn[1] / l, nn[2] / l, o); }
  var cx = o.org ? o.org[0] : 0, cy = o.org ? o.org[1] : 0, rot = o.rot || 0, cs = cos(rot), sn = sin(rot);
  var g = o.grad; // [gx, gy, amount] 방향 그라데이션
  var gmin = 0, gmax = 1;
  if (g) { gmin = 1e9; gmax = -1e9; for (i = 0; i < n; i++) { var dd = pts[i * 2] * g[0] + pts[i * 2 + 1] * g[1]; if (dd < gmin) gmin = dd; if (dd > gmax) gmax = dd; } }
  for (y = ya; y <= yb; y++) for (x = xa; x <= xb; x++) {
    var k = (y - ya + 1) * W + (x - xa + 1);
    if (!mask[k]) continue;
    var sh = base;
    if (g) { var tt = ((x + .5) * g[0] + (y + .5) * g[1] - gmin) / (gmax - gmin || 1); sh = round(base + g[2] * (.5 - tt) * 2); }
    if (o.bevel) {
      var lft = !mask[k - 1], up = !mask[k - W], rgt = !mask[k + 1], dn = !mask[k + W];
      if ((lft || up) && !(rgt || dn)) sh += o.bevel;
      else if ((rgt || dn) && !(lft || up)) sh -= o.bevel;
    }
    if (o.tex) { var dx = x + .5 - cx, dy = y + .5 - cy; sh = o.tex(dx * cs + dy * sn, -dx * sn + dy * cs, sh, x, y); }
    if (sh < 0) continue;
    this.put(x, y, mat, clamp(sh, 0, 7));
  }
};
RP.rect = function (x, y, w, h, mat, sh) {
  for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.put(x + i, y + j, mat, sh);
};
/* 1px 선 (Bresenham) */
RP.line = function (x0, y0, x1, y1, mat, sh, o) {
  x0 = round(x0); y0 = round(y0); x1 = round(x1); y1 = round(y1);
  var dx = abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -abs(y1 - y0), sy = y0 < y1 ? 1 : -1, err = dx + dy, only = o && o.only;
  for (var guard = 0; guard < 2000; guard++) {
    if (!only || this.get(x0, y0)) this.put(x0, y0, mat, sh);
    if (x0 === x1 && y0 === y1) break;
    var e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
};
RP.polyline = function (pts, mat, sh, o) {
  for (var i = 0; i + 3 < pts.length; i += 2) this.line(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], mat, sh, o);
};

/* 파츠 확정: 임시판 → 본체. 뒤에 깔린 픽셀 위로 1px 구분선을 남긴다 */
RP.commit = function (o) {
  o = o || {};
  if (this.x1 < 0) return;
  var w = this.w, h = this.h, s = this.s, px = this.px, x, y, i;
  var xa = max(0, this.x0 - 1), xb = min(w - 1, this.x1 + 1), ya = max(0, this.y0 - 1), yb = min(h - 1, this.y1 + 1);
  if (!o.noLine) {
    var lineMat = o.lineMat;
    for (y = ya; y <= yb; y++) for (x = xa; x <= xb; x++) {
      i = y * w + x;
      if (s[i] || !px[i]) continue;
      var nb = (x > 0 && s[i - 1]) || (x < w - 1 && s[i + 1]) || (y > 0 && s[i - w]) || (y < h - 1 && s[i + w]);
      if (!nb) continue;
      var m = matOf(nb);
      if (m === M.GLOW || m === M.EYE) continue;
      px[i] = lineMat != null ? CI(lineMat, 0) : CI(m, 0);
    }
  }
  for (y = ya; y <= yb; y++) for (x = xa; x <= xb; x++) {
    i = y * w + x;
    if (s[i]) { px[i] = s[i]; s[i] = 0; }
  }
  if (xa < this.dx0) this.dx0 = xa; if (ya < this.dy0) this.dy0 = ya; if (xb > this.dx1) this.dx1 = xb; if (yb > this.dy1) this.dy1 = yb;
  this.x0 = w; this.y0 = h; this.x1 = -1; this.y1 = -1;
};
/* 파츠 한 덩어리 그리기 */
RP.part = function (fn, o) { fn(this); this.commit(o); };

/* 외톨이 픽셀 지우기 (외곽선 전에) */
RP.despeckle = function () {
  var w = this.w, h = this.h, px = this.px, kill = [];
  for (var y = max(1, this.dy0); y < min(h - 1, this.dy1 + 1); y++) for (var x = max(1, this.dx0); x < min(w - 1, this.dx1 + 1); x++) {
    var i = y * w + x;
    if (!px[i]) continue;
    if (!px[i - 1] && !px[i + 1] && !px[i - w] && !px[i + w]) {
      var m = matOf(px[i]);
      if (m !== M.GLOW && m !== M.EYE) kill.push(i);
    }
  }
  for (var k = 0; k < kill.length; k++) px[kill[k]] = 0;
};
/* 역광 테두리: 오른쪽(뒤쪽)이 비어 있는 가장자리에 속성 빛 */
RP.rim = function (sh, yTop, yBot, every) {
  var w = this.w, px = this.px, list = [];
  for (var y = max(1, yTop | 0); y < min(this.h - 1, yBot | 0); y++) for (var x = max(1, this.dx0); x < min(w - 1, this.dx1 + 1); x++) {
    var i = y * w + x, c = px[i];
    if (!c || px[i + 1]) continue;
    var m = matOf(c), s = shOf(c);
    if (m === M.GLOW || m === M.EYE || m === M.AURA || m === M.METAL || s < 3 || s === 7) continue;
    if (!px[i - w] || !px[i + w]) continue;
    if (every && (y % every)) continue;
    list.push(i);
  }
  for (var k = 0; k < list.length; k++) px[list[k]] = CI(M.AURA, sh);
};
/* 실루엣 바깥 1px 외곽선 (4방향 → 대각선이 깔끔한 1px 선) */
RP.outline = function () {
  var w = this.w, h = this.h, px = this.px, list = [];
  for (var y = max(0, this.dy0 - 1); y < min(h, this.dy1 + 2); y++) for (var x = max(0, this.dx0 - 1); x < min(w, this.dx1 + 2); x++) {
    var i = y * w + x;
    if (px[i]) continue;
    if ((x > 0 && px[i - 1]) || (x < w - 1 && px[i + 1]) || (y > 0 && px[i - w]) || (y < h - 1 && px[i + w])) list.push(i);
  }
  var o = CI(M.OUT, 0);
  for (var k = 0; k < list.length; k++) px[list[k]] = o;
  this.dx0 = max(0, this.dx0 - 1); this.dy0 = max(0, this.dy0 - 1); this.dx1 = min(w - 1, this.dx1 + 1); this.dy1 = min(h - 1, this.dy1 + 1);
};
/* 이펙트 픽셀 (앞/뒤, 반투명) */
RP.fx = function (x, y, mat, sh, a, back) {
  x = (x + this.ox) | 0; y = (y + this.oy) | 0;
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
  var i = y * this.w + x;
  if (back) { this.fb[i] = CI(mat, sh); this.ba[i] = a == null ? 255 : a; }
  else { this.ff[i] = CI(mat, sh); this.fa[i] = a == null ? 255 : a; }
};
RP.fxLine = function (x0, y0, x1, y1, mat, sh, a, back) {
  x0 = round(x0); y0 = round(y0); x1 = round(x1); y1 = round(y1);
  var dx = abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -abs(y1 - y0), sy = y0 < y1 ? 1 : -1, err = dx + dy;
  for (var g = 0; g < 999; g++) {
    this.fx(x0, y0, mat, sh, a, back);
    if (x0 === x1 && y0 === y1) break;
    var e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
};

/* 팔레트 → RGBA (뒤 이펙트 → 본체 → 앞 이펙트) */
function rasterToRGBA(r, pal, alpha) {
  var n = r.w * r.h, d = new Uint8ClampedArray(n * 4), px = r.px, fb = r.fb, ff = r.ff, ba = r.ba, fa = r.fa;
  var A = alpha == null ? 255 : alpha;
  for (var i = 0; i < n; i++) {
    var o = i * 4, c = px[i], R = 0, G = 0, B = 0, Aa = 0, col;
    if (fb[i]) { col = pal[fb[i]]; R = col[0]; G = col[1]; B = col[2]; Aa = ba[i]; }
    if (c) {
      col = pal[c];
      var ca = col.length > 3 ? col[3] : A;
      if (Aa && ca < 255) { var t = ca / 255; R = R + (col[0] - R) * t; G = G + (col[1] - G) * t; B = B + (col[2] - B) * t; Aa = max(Aa, ca); }
      else { R = col[0]; G = col[1]; B = col[2]; Aa = ca; }
    }
    if (ff[i]) {
      col = pal[ff[i]];
      var fa_ = fa[i] / 255;
      if (!Aa) { R = col[0]; G = col[1]; B = col[2]; Aa = fa[i]; }
      else { R = R + (col[0] - R) * fa_; G = G + (col[1] - G) * fa_; B = B + (col[2] - B) * fa_; Aa = max(Aa, fa[i]); }
    }
    d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = Aa;
  }
  return d;
}
/* 정수배 확대 (최근접) — 절대 뭉개지지 않음 */
function scaleRGBA(src, w, h, k) {
  if (k === 1) return src;
  var W = w * k, d = new Uint8ClampedArray(W * h * k * 4);
  for (var y = 0; y < h; y++) {
    for (var x = 0; x < w; x++) {
      var si = (y * w + x) * 4;
      if (!src[si + 3]) continue;
      for (var j = 0; j < k; j++) {
        var row = ((y * k + j) * W + x * k) * 4;
        for (var i = 0; i < k; i++) {
          var di = row + i * 4;
          d[di] = src[si]; d[di + 1] = src[si + 1]; d[di + 2] = src[si + 2]; d[di + 3] = src[si + 3];
        }
      }
    }
  }
  return d;
}

/* 2관절 IK: 시작점 a, 목표 t, 길이 l1 l2, bend=+1/-1 (굽는 쪽) */
function ik2(ax, ay, tx, ty, l1, l2, bend) {
  var dx = tx - ax, dy = ty - ay, d = sqrt(dx * dx + dy * dy) || 1e-4;
  var dd = clamp(d, abs(l1 - l2) + .01, l1 + l2 - .01);
  var c = clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1), A = Math.acos(c), base = atan2(dy, dx);
  var a = base + A * (bend || 1);
  var jx = ax + cos(a) * l1, jy = ay + sin(a) * l1;
  var ex = jx + (tx - jx) * (l2 / (sqrt((tx - jx) * (tx - jx) + (ty - jy) * (ty - jy)) || 1));
  var ey = jy + (ty - jy) * (l2 / (sqrt((tx - jx) * (tx - jx) + (ty - jy) * (ty - jy)) || 1));
  if (d > l1 + l2) { ex = jx + cos(atan2(ty - jy, tx - jx)) * l2; ey = jy + sin(atan2(ty - jy, tx - jx)) * l2; }
  return { jx: jx, jy: jy, ex: ex, ey: ey };
}
function rot(x, y, a) { var c = cos(a), s = sin(a); return [x * c - y * s, x * s + y * c]; }
function dirx(a) { return cos(a); }
function diry(a) { return sin(a); }
function easeInOut(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function easeOut(t) { return 1 - (1 - t) * (1 - t); }

/* ---------------- 손으로 찍는 도트 도장(얼굴 등) ----------------
 * 글자 = 재질/명암. '.' 투명, 공백 투명. P.eyes==='shut' 이면 눈 글자를 선으로 바꿈 */
var STAMP_LEGEND = {
  K: [M.OUT, 0], k: [M.SKIN, 0],
  E: [M.EYE, 7], e: [M.EYE, 5], g: [M.EYE, 3], y: [M.WHITE, 6],
  W: [M.BONE, 7], w: [M.BONE, 5], b: [M.BONE, 3], B: [M.BONE, 2],
  M: [M.FLESH, 0], m: [M.FLESH, 2], r: [M.FLESH, 4], R: [M.FLESH, 5],
  '1': [M.SKIN, 1], '2': [M.SKIN, 2], '3': [M.SKIN, 3], '4': [M.SKIN, 4], '5': [M.SKIN, 5], '6': [M.SKIN, 6],
  a: [M.SKIN2, 2], c: [M.SKIN2, 4], f: [M.SKIN2, 6],
  H: [M.HAIR, 2], h: [M.HAIR, 4], j: [M.HAIR, 5],
  D: [M.DARK, 1], d: [M.DARK, 3], n: [M.DARK, 0],
  G: [M.GLOW, 7], O: [M.GLOW, 5], o: [M.GLOW, 3],
  S: [M.STONE, 2], s: [M.STONE, 4], t: [M.STONE, 6],
  T: [M.METAL, 2], i: [M.METAL, 5], I: [M.METAL, 7],
  C: [M.CLOTH, 1], x: [M.CLOTH, 3], X: [M.CLOTH, 5],
  L: [M.LEATHER, 2], l: [M.LEATHER, 4],
  U: [M.GOLD, 3], u: [M.GOLD, 6], Z: [M.GEM, 6], z: [M.GEM, 4], F: [19, 2], v: [19, 4], V: [19, 6]
};
var EYE_CH = { E: 1, e: 1, g: 1 };
RP.stamp = function (x, y, rows, P, opt) {
  opt = opt || {};
  var lg = opt.legend, shut = P && P.eyes === 'shut', X = round(x), Y = round(y);
  for (var j = 0; j < rows.length; j++) {
    var row = rows[j];
    for (var i = 0; i < row.length; i++) {
      var ch = row.charAt(i);
      if (ch === '.' || ch === ' ') continue;
      var v = (lg && lg[ch]) || STAMP_LEGEND[ch];
      if (!v) continue;
      if (shut && EYE_CH[ch]) v = opt.shutTo || [M.OUT, 0];
      if (opt.only && !this.get(X + i, Y + j)) continue;
      this.put(X + i, Y + j, v[0], v[1]);
    }
  }
};
