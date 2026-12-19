/*! SIEGE 도트 에셋 팩 v1.1.0 — siege-dot-pack.js
 *  단일 파일 · 외부 그림 파일 없음 · 모든 도트를 코드로 찍어 캔버스로 만듦 (imageSmoothingEnabled=false)
 *  몬스터: 체형 25 × 장비 조합 × 속성 14(+무속성) → 이름 붙은 목록 3,420종(정예 포함 6,840), 가능한 조합 전체 5만+
 *  보스: 레이드 보스 12종 (대기·걷기·공격 8프레임·필살·피격·쓰러짐)
 *  사용: <script src="siege-dot-pack.js"></script>  →  window.SiegeDotPack
 *  SIEGE R10.x 파일 맨 끝(</html> 앞)에 넣으면 몬스터 100칸·시련 보스를 자동으로 교체한다.
 */
(function (root, factory) {
  var api = factory(root, factory);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root) root.SiegeDotPack = api;
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : this, function SiegeDotPackFactory(root, FACTORY) {
/* ---- 00-core.js ---- */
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

/* ---- 10-palette.js ---- */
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

/* ---- 20-rig.js ---- */
/* ==========================================================================
 * 20-rig : 두 발 리그 포즈 계산 (걷기 8 · 대기 4 · 공격 6 · 막기 2 · 피격 2 · 쓰러짐 4)
 *  좌표: 원점 = 두 발 사이 바닥, x+ = 뒤(오른쪽), y+ = 아래. 기본은 왼쪽을 본다.
 *  먼 팔(화면 왼쪽) = 무기 팔, 가까운 팔(화면 오른쪽) = 방패 팔
 * ========================================================================== */
var ANIMS = { walk: 8, idle: 4, attack: 6, block: 2, hurt: 2, die: 4 };
var ANIM_ORDER = ['walk', 'idle', 'attack', 'block', 'hurt', 'die'];

/* 무기 들기 방식별 키프레임: [손x, 손y(어깨 기준), 무기각, 몸기울기, 몸x, 몸y] */
var CARRY = {
  up:       [-2.2, 1.0, -2.05],
  shoulder: [-2.8, 0.2, -2.3],
  low:      [-3.2, 2.2, 2.62],
  down:     [-3.0, 2.6, 2.45],
  staff:    [-3.2, 1.6, -1.62],
  spear:    [-2.6, 1.8, -2.55],
  claw:     [-2.6, 2.4, 2.1]
};
var ATTACK = {
  swing: [
    [1.2, -5.0, -0.95, -0.12, 1, 0],
    [2.0, -6.6, -0.32, -0.2, 1, 0],
    [-3.0, -6.0, -2.05, 0.04, 0, 0],
    [-6.4, 0.6, 2.62, 0.26, -2, 0],
    [-5.0, 3.4, 1.95, 0.22, -2, 0],
    [-2.6, 1.8, -2.5, 0.08, -1, 0]
  ],
  stab: [
    [1.0, 2.0, 3.0, -0.1, 1, 0],
    [2.2, 1.4, 3.05, -0.16, 1, 0],
    [-5.2, 0.2, 3.12, 0.18, -1, 0],
    [-7.6, 0.0, 3.14, 0.26, -2, 0],
    [-4.0, 1.6, 2.9, 0.12, -1, 0],
    [-2.6, 2.4, 2.6, 0.04, 0, 0]
  ],
  thrust: [
    [1.8, 1.2, 3.1, -0.1, 1, 0],
    [3.0, 1.0, 3.12, -0.16, 2, 0],
    [-6.0, 0.4, 3.14, 0.2, -2, 0],
    [-8.4, 0.2, 3.14, 0.26, -3, 0],
    [-4.4, 1.2, -2.9, 0.12, -1, 0],
    [-2.6, 1.8, -2.6, 0.04, 0, 0]
  ],
  cast: [
    [-2.0, -3.4, -1.75, -0.08, 0, 0],
    [-1.2, -5.2, -1.6, -0.14, 1, 0],
    [-5.6, -1.6, -2.35, 0.16, -1, 0],
    [-6.6, -0.8, -2.5, 0.22, -1, 0],
    [-4.4, 0.6, -2.0, 0.1, 0, 0],
    [-3.2, 1.6, -1.65, 0.02, 0, 0]
  ],
  claw: [
    [0.6, -4.4, -1.2, -0.14, 1, 0],
    [1.4, -6.0, -0.9, -0.2, 1, 0],
    [-4.6, -2.2, 2.9, 0.12, -1, 0],
    [-6.2, 2.2, 2.2, 0.26, -2, 0],
    [-4.4, 3.2, 1.9, 0.18, -1, 0],
    [-2.6, 2.4, 2.1, 0.06, 0, 0]
  ]
};

function legIK(hx, hy, fx, fy, l1, l2, digi) {
  var a = ik2(hx, hy, fx, fy, l1, l2, 1), b = ik2(hx, hy, fx, fy, l1, l2, -1);
  /* 일반 무릎 = 앞(-x)으로, 역관절 = 뒤(+x)로 */
  var pick = digi ? (a.jx > b.jx ? a : b) : (a.jx < b.jx ? a : b);
  return pick;
}
function armIK(sx, sy, tx, ty, l1, l2, elbowBack) {
  var a = ik2(sx, sy, tx, ty, l1, l2, 1), b = ik2(sx, sy, tx, ty, l1, l2, -1);
  /* 팔꿈치는 아래/뒤로 */
  var sa = a.jy + (elbowBack ? a.jx * .6 : 0), sb = b.jy + (elbowBack ? b.jx * .6 : 0);
  return sa > sb ? a : b;
}

/* 메인 포즈 함수 */
function poseBiped(B, G, anim, f) {
  var n = (B.frames && B.frames[anim]) || ANIMS[anim] || 1, ph = f / n, sc = B.sc || 1;
  var P = { anim: anim, f: f, n: n, ph: ph, sc: sc };
  var hipY = B.hipY, hipW = B.hipW, stride = (B.stride || 3) , lift = (B.lift || 2), bobA = B.bob == null ? 1 : B.bob;
  var lean = B.lean || 0, bx = 0, by = 0, crouch = 0;
  var feet = [[-hipW - .4, 0], [hipW, 0]];
  var style = G.style || 'swing', carry = CARRY[G.carry || 'up'];
  var wh = [carry[0] * sc, carry[1] * sc + B.armReach * .55], wAng = carry[2];
  var sh = [1.4 * sc, B.armReach * .62], shieldFront = false, wFront = false, swing = 0;
  var eyes = 'open', headTilt = 0, smear = null, alpha = 255, spark = 0, sink = 0, tilt = 0;

  /* 보스 등: 애니메이션별 키프레임 객체 { h:[손x,손y], a:무기각, lean, b:[몸x,몸y], fl:플래그, ft:[발0,발1,들기0,들기1], oh:[보조손], cr, sink, al, tilt, ht, fx, fxT }
   *  fl: 1=무기 앞 · 2=궤적 · 4=노려봄 · 8=눈감음 */
  var KF = B.keys ? B.keys[anim] : null, kf = KF ? KF[min(f, KF.length - 1)] : null;
  P.fx = null; P.fxT = 0;
  if (kf) {
    var fl = kf.fl || 0;
    if (kf.h) wh = [kf.h[0] * sc, kf.h[1] * sc];
    if (kf.a != null) wAng = kf.a;
    lean += kf.lean || 0;
    if (kf.b) { bx = kf.b[0] * sc; by = round(kf.b[1] * sc); }
    wFront = !!(fl & 1);
    if ((fl & 2) && f > 0 && KF[f - 1].h) { var pk = KF[f - 1]; smear = { from: [pk.h[0], pk.h[1], pk.a], style: kf.sm || B.smearStyle || 'swing' }; }
    if (fl & 4) eyes = 'glare';
    if (fl & 8) eyes = 'shut';
    if (kf.ft) { feet[0][0] += kf.ft[0] * sc; feet[1][0] += kf.ft[1] * sc; if (kf.ft[2]) feet[0][1] = -kf.ft[2] * sc; if (kf.ft[3]) feet[1][1] = -kf.ft[3] * sc; }
    if (kf.oh) sh = [kf.oh[0] * sc, kf.oh[1] * sc];
    crouch = kf.cr || 0; sink = round((kf.sink || 0) * sc); alpha = kf.al == null ? 255 : kf.al; tilt = kf.tilt || 0; headTilt = kf.ht || 0;
    P.fx = kf.fx || null; P.fxT = kf.fxT || 0; swing = f;
  } else if (B.restFront && (anim === 'walk' || anim === 'idle' || anim === 'hurt')) { wFront = true; }
  if (kf) { /* 키프레임 처리 완료 */ } else if (anim === 'walk') {
    for (var i = 0; i < 2; i++) {
      var q = (ph + i * .5) % 1;
      if (q < .5) { feet[i][0] += lerp(-stride, stride, q / .5); feet[i][1] = 0; }
      else { var u = (q - .5) / .5; feet[i][0] += lerp(stride, -stride, u); feet[i][1] = -lift * sin(PI * u); }
    }
    by = -round(bobA * abs(sin(TAU * ph)));
    var sw = sin(TAU * ph);
    wh[0] += sw * 1.1 * sc; wh[1] += -abs(sw) * .4;
    sh[0] -= sw * .9 * sc;
    wAng += sw * .06;
    lean += .03 * abs(sw);
  } else if (anim === 'idle') {
    var b = sin(TAU * ph);
    by = b > .3 ? 0 : b < -.3 ? 1 : 0;
    if (f === 2 || f === 3) by = 1;
    wAng += b * .05; wh[1] += by * .5;
    feet[0][0] -= .6; feet[1][0] += .6;
  } else if (anim === 'attack') {
    var K = ATTACK[style] || ATTACK.swing, k = K[f];
    wh = [k[0] * sc, k[1] * sc + (style === 'swing' || style === 'claw' || style === 'cast' ? 0 : B.armReach * .3)];
    wAng = k[2]; lean += k[3]; bx = k[4] * sc; by = k[5];
    if (style === 'swing' || style === 'claw') wFront = f >= 2 && f <= 4;
    else if (style !== 'cast') wFront = f >= 2 && f <= 3;
    swing = f;
    feet[0][0] += f >= 2 && f <= 4 ? -2.2 * sc : f <= 1 ? .6 : 0;
    feet[1][0] += f >= 2 && f <= 4 ? 1.4 * sc : f <= 1 ? 1.2 * sc : 0;
    if (f === 3) { crouch = 1; }
    if (f >= 2 && f <= 3) smear = { from: ATTACK_PREV(K, f), style: style };
    sh[0] += f >= 2 && f <= 4 ? 1.2 : -.4; sh[1] -= f === 1 ? 1 : 0;
    if (f <= 1) eyes = 'glare';
  } else if (anim === 'block') {
    crouch = 1 + f; lean += .12; bx = f ? 1 : 0;
    feet[0][0] -= 2.4 * sc; feet[1][0] += 1.8 * sc;
    if (G.shield) {
      shieldFront = true;
      sh = [-B.shW - 2.4 * sc + f * .8, -1.6 * sc];
      wh = [1.6 * sc, -1.2 * sc]; wAng = -1.05;
    } else {
      wh = [-3.4 * sc, -.4 * sc]; wAng = style === 'cast' ? -2.4 : -2.75; wFront = true;
      sh = [-2.4 * sc, -1 * sc];
    }
    spark = f;
    eyes = 'glare';
  } else if (anim === 'hurt') {
    lean -= f === 0 ? .26 : .12; bx = (f === 0 ? 2 : 1) * sc; by = f === 0 ? 0 : 0;
    wh[0] += 1.6 * sc; wh[1] -= .6; wAng -= .35; sh[0] += 1.2;
    eyes = 'shut'; headTilt = f === 0 ? .25 : .12;
  } else if (anim === 'die') {
    lean -= .22 + f * .12; bx = (1 + f * .5) * sc; sink = round([1, 3, 6, 9][f] * sc * B.hipY / 12);
    wh[0] += 2 * sc; wh[1] += f * 1.5; wAng += f * .5; sh[0] += 1.2;
    eyes = 'shut'; headTilt = .2 + f * .14;
    alpha = [255, 255, 220, 150][f];
    feet[0][0] -= f * .5; feet[1][0] += f * .6;
    tilt = f * .1;
  }

  /* 비행형: 공중에 떠서 날갯짓, 다리는 늘어뜨림 */
  var flap = 0;
  if (B.flying) {
    var fph = anim === 'walk' || anim === 'idle' ? ph : anim === 'attack' ? [.15, .25, .55, .7, .85, 0][f] : anim === 'block' ? .2 : .5;
    flap = sin(TAU * fph) * (anim === 'idle' ? .7 : 1);
    var hov = (B.hover || 8) * sc / 1.4 + (anim === 'die' ? -f * 2.5 * sc : 0);
    by += -hov + round(-flap * 1.5);
    if (anim === 'attack') { by += [0, -2, 2, 3, 1, 0][f]; }
    for (var fi = 0; fi < 2; fi++) {
      var dang = anim === 'attack' && f >= 2 && f <= 3 ? -2.6 * sc : sin(TAU * ph + fi * 1.4) * .9;
      feet[fi] = [(fi ? hipW : -hipW) + dang + bx * .2, by - hipY + B.thigh + B.shin - 1.2 * sc + (B.ankleH || 1.4)];
    }
  }
  P.flap = flap;
  /* 엉덩이·몸통 */
  var hx = bx, hy = -hipY + by + crouch * sc + sink;
  P.hip = [hx, hy];
  P.lean = lean; P.by = by; P.bx = bx; P.crouch = crouch; P.sink = sink;
  var tH = B.torsoH;
  var nx = hx - sin(lean) * tH, ny = hy - cos(lean) * tH;
  P.neck = [nx, ny];
  /* 다리 */
  P.legs = [];
  for (var j = 0; j < 2; j++) {
    var hj = [hx + (j ? hipW : -hipW) * .9, hy + 1];
    var ft = [feet[j][0] + (anim === 'walk' ? 0 : bx * .4), feet[j][1] - (B.ankleH || 1.4)];
    if (sink && anim === 'die') ft[1] = min(ft[1], -(B.ankleH || 1.4));
    var r = legIK(hj[0], hj[1], ft[0], ft[1], B.thigh, B.shin, B.digi);
    P.legs.push({ hip: hj, knee: [r.jx, r.jy], ankle: [r.ex, r.ey], lift: -feet[j][1] });
  }
  /* 어깨 */
  var swd = B.shW;
  P.shW = [nx - swd * .82 + B.shDX * 1, ny + (B.shDY || 1)];
  P.shS = [nx + swd, ny + (B.shDY || 1) + .4];
  /* 무기 팔 */
  var t1 = [P.shW[0] + wh[0], P.shW[1] + wh[1]];
  var A = armIK(P.shW[0], P.shW[1], t1[0], t1[1], B.upper, B.fore, false);
  P.armW = { sh: P.shW.slice(), el: [A.jx, A.jy], hand: [A.ex, A.ey] };
  P.wAng = wAng; P.wFront = wFront;
  /* 방패 팔 (보스 대형 무기는 두 손으로 쥔다) */
  var grip2 = null;
  if (B.twoHand && G.weapon && G.weapon !== 'none' && kf && !kf.oh && anim !== 'die') grip2 = [A.ex - cos(wAng) * B.twoHand * sc, A.ey - sin(wAng) * B.twoHand * sc];
  var t2 = grip2 ? grip2 : shieldFront ? [nx + sh[0], ny + sh[1] + B.torsoH * .45] : [P.shS[0] + sh[0], P.shS[1] + sh[1]];
  P.grip2 = !!grip2;
  var S2 = armIK(P.shS[0], P.shS[1], t2[0], t2[1], B.upper, B.fore, true);
  P.armS = { sh: P.shS.slice(), el: [S2.jx, S2.jy], hand: [S2.ex, S2.ey] };
  P.shieldFront = shieldFront;
  /* 머리 */
  var hl = lean * (B.headFollow == null ? .7 : B.headFollow) + headTilt * -1;
  P.head = [nx + B.headDX - sin(hl) * B.headDY, ny - cos(hl) * B.headDY];
  P.headTilt = headTilt; P.eyes = eyes;
  P.smear = smear; P.swing = swing; P.spark = spark; P.alpha = alpha; P.tilt = tilt;
  return P;
}
function ATTACK_PREV(K, f) { var a = K[f - 1]; return a ? [a[0], a[1], a[2]] : null; }

/* ---- 30-gear.js ---- */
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

/* ---- 40-compose.js ---- */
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

/* ---- 50-fx.js ---- */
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

/* ---- 55-parts.js ---- */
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

/* ---- 60-bodies-a.js ---- */
/* ==========================================================================
 * 60-bodies-a : 몬스터 체형 1~9 (고블린·오크·해골병·데몬·데빌·혐오체·가고일·네크로맨서·망령 기사)
 *  head(r,P,C) 는 스스로 r.part 를 나눠 부른다. torso 는 한 파츠.
 * ========================================================================== */
var BODIES = [], GEO = 1.4;
function body(def) {
  var d = {
    rig: 'biped', box: [48, 48], sc: 1, hipY: 10, hipW: 2.4, thigh: 5, shin: 5, legR: [2, 1.6, 1.4], foot: 'bare', ankleH: 1.3,
    torsoH: 8, shW: 4.2, shDX: 0, shDY: 1, upper: 4.4, fore: 4.2, armR: [1.6, 1.4, 1.2], hand: 'fist', armReach: 8,
    headDX: -1, headDY: 5.6, headR: 5, lean: .08, stride: 2.8, lift: 1.8, bob: 1, seed: BODIES.length + 1
  };
  for (var k in def) d[k] = def[k];
  /* 기본 해상도 배율: 모든 길이 값을 GEO 배로 (도트 1칸 = 화면 2px 기준 몹 36~60칸) */
  var g = def.geo || GEO;
  ['hipY', 'hipW', 'thigh', 'shin', 'torsoH', 'shW', 'shDX', 'upper', 'fore', 'armReach', 'headDX', 'headDY', 'headR', 'stride', 'lift', 'ankleH', 'cx', 'chestX', 'hipX', 'bodyY', 'neckX', 'neckY'].forEach(function (p) { if (d[p] != null) d[p] *= g; });
  d.sc = (def.sc || 1) * g;
  d.box = [round(d.box[0] * g), round(d.box[1] * g)];
  if (d.shadowW) d.shadowW *= g;
  d.index = BODIES.length;
  BODIES.push(d);
  return d;
}
function mid(a, b, t) { return [lerp(a[0], b[0], t == null ? .5 : t), lerp(a[1], b[1], t == null ? .5 : t)]; }
/* 몸통 기본 달걀형 */
function trunk(r, P, rxTop, rxBot, mat, o) {
  var hp = P.hip, nk = P.neck, s = P.sc, c = mid(hp, nk, .5), len = sqrt((nk[0] - hp[0]) * (nk[0] - hp[0]) + (nk[1] - hp[1]) * (nk[1] - hp[1]));
  var ang = atan2(nk[1] - hp[1], nk[0] - hp[0]) + PI / 2;
  r.ell(c[0], c[1] - .4 * s, rxTop * s, len * .62, mat, Object.assign({ rot: ang }, o || {}));
  r.ell(hp[0], hp[1] - .6 * s, rxBot * s, 2.6 * s, mat, Object.assign({ rot: ang, bias: -.04 }, o || {}));
}
function loincloth(r, P, w, h, mat, sh) {
  var s = P.sc, hp = P.hip, sway = P.anim === 'walk' ? sin(TAU * P.ph) * .8 : P.anim === 'attack' ? .6 : 0;
  r.poly([hp[0] - w * s, hp[1] - .4 * s, hp[0] + w * .6 * s, hp[1] - .4 * s, hp[0] + w * .3 * s + sway, hp[1] + h * s, hp[0] - w * .55 * s + sway, hp[1] + h * s + .6 * s], mat, { n: [-.2, -.3, .9], grad: [1, 0, 1], tex: function (u, v, shd, x, y) { return (x % 3 === 0) ? shd - 1 : shd; } });
}
function beltAt(r, P, w, mat, buckle) {
  var s = P.sc, hp = P.hip;
  r.poly([hp[0] - w * s, hp[1] - 2.2 * s, hp[0] + w * s, hp[1] - 1.8 * s, hp[0] + w * s, hp[1] - .4 * s, hp[0] - w * s, hp[1] - .8 * s], mat || M.LEATHER, { n: [0, -.2, 1], bevel: 1 });
  if (buckle) r.rect(round(hp[0] - 1.6 * s), round(hp[1] - 2 * s), 2, 2, M.GOLD, 6);
}

/* ------------------------------------------------------------------ 1 고블린 */
body({
  key: 'goblin', name: '고블린', size: 'S', box: [46, 44],
  hipY: 8.6, hipW: 2.1, thigh: 4.3, shin: 4.3, legR: [1.75, 1.3, 1.15], foot: 'bare', torsoH: 6.8, shW: 3.7,
  upper: 3.8, fore: 3.6, armR: [1.35, 1.15, 1.05], armReach: 6.6, headDX: -1.6, headDY: 5.2, headR: 5, lean: .22, stride: 2.4,
  colors: { skin: '#76a13d', skin2: '#c8b67c', cloth: '#7b3b2b', trim: '#b88a45', hair: '#2b1f1a' },
  gear: { weapons: ['dagger', 'scimitar', 'club', 'spear', 'axe', 'cleaver', 'sword', 'flail'], shields: ['none', 'buckler', 'round'], shoulders: ['none', 'leather', 'fur'], helms: ['none', 'cap', 'hood'] },
  torso: function (r, P, C) {
    var s = P.sc;
    trunk(r, P, 3.6, 3.2, M.SKIN);
    var nk = P.neck, hp = P.hip;
    r.poly([nk[0] - 3.4 * s, nk[1] + .4, nk[0] + 3.8 * s, nk[1] + .6, hp[0] + 3.4 * s, hp[1] - 2.6 * s, hp[0] + .8 * s, hp[1] - 2 * s, nk[0] + .4 * s, nk[1] + 3 * s, hp[0] - 2.4 * s, hp[1] - 2.4 * s, hp[0] - 3.4 * s, hp[1] - 2.8 * s], M.CLOTH, { n: [-.3, -.4, .9], bevel: 1, tex: function (u, v, sh, x, y) { return hash2(x, y, 3) < .12 ? sh - 1 : sh; } });
    beltAt(r, P, 3.5, M.LEATHER, true);
    loincloth(r, P, 2.6, 3.4, M.CLOTH);
  },
  head: function (r, P, C) {
    var s = P.sc, h = P.head, x = h[0], y = h[1], tilt = P.headTilt || 0;
    r.part(function () { r.poly([x - 3.2 * s, y - 1.6 * s, x - 9.6 * s, y - 4.6 * s - tilt * 4, x - 7.4 * s, y - 2 * s, x - 3.4 * s, y + .8 * s], M.SKIN, { n: [-.5, -.5, .7], bevel: 1 }); r.line(round(x - 4.2 * s), round(y - 1 * s), round(x - 7.6 * s), round(y - 3 * s), M.FLESH, 3, { only: 1 }); });
    r.part(function () {
      r.ell(x, y, 4.7 * s, 4.2 * s, M.SKIN, { hi: .82 });
      r.poly([x - 2.9 * s, y - 1 * s, x - 7.6 * s, y + 1.8 * s, x - 6.8 * s, y + 2.4 * s, x - 2.8 * s, y + 2 * s], M.SKIN, { n: [-.6, -.3, .7], bevel: 1 });
      eyePair(r, x - 3.2 * s, y - .5 * s, x - .4 * s, y - .7 * s, P, { brow: 1, w: 1 });
      if (P.eyes !== 'shut') { r.put(round(x - 2.6 * s), round(y - .5 * s), M.EYE, 3); r.put(round(x + .3 * s), round(y - .7 * s), M.EYE, 4); }
      var my = y + 2.6 * s;
      r.line(round(x - 4.4 * s), round(my), round(x + 1.2 * s), round(my + .6 * s), M.FLESH, 0);
      r.put(round(x - 3.4 * s), round(my + 1), M.BONE, 6); r.put(round(x - .6 * s), round(my + 1), M.BONE, 5);
      if (P.anim === 'attack' && P.f >= 2 && P.f <= 3) { r.line(round(x - 4 * s), round(my + 1), round(x + .6 * s), round(my + 1.4 * s), M.FLESH, 1); }
    });
    r.part(function () { r.poly([x + 3.3 * s, y - 1.4 * s, x + 10.2 * s, y - 3.4 * s - tilt * 4, x + 7.8 * s, y - .6 * s, x + 3.4 * s, y + 1 * s], M.SKIN, { n: [.2, -.6, .8], bevel: 1 }); r.line(round(x + 4.4 * s), round(y - .6 * s), round(x + 8.2 * s), round(y - 2.2 * s), M.FLESH, 3, { only: 1 }); });
  },
  helmAt: function (P) { return [P.head[0], P.head[1] - .6 * P.sc, 4.7 * P.sc]; },
  crownAt: function (P) { return [P.head[0], P.head[1] - 1 * P.sc, 4.4 * P.sc]; }
});

/* ------------------------------------------------------------------ 2 오크 */
body({
  key: 'orc', name: '오크', size: 'M', box: [56, 54],
  hipY: 11.4, hipW: 3, thigh: 5.6, shin: 5.6, legR: [2.6, 2.1, 1.9], foot: 'boot', legMat: [M.CLOTH, M.LEATHER, M.LEATHER], kneePad: M.METAL,
  torsoH: 10, shW: 6.2, upper: 5, fore: 4.8, armR: [2.4, 2.1, 1.8], armReach: 9, headDX: -1.6, headDY: 4.6, headR: 4.4, lean: .12, stride: 3,
  bracer: M.LEATHER, padScale: 1.25, wScale: 1.1, shieldScale: 1.15,
  colors: { skin: '#5f8a3a', skin2: '#a89466', cloth: '#5a3b2a', hair: '#1d1716', leather: '#5e3d26' },
  gear: { weapons: ['axe', 'club', 'mace', 'cleaver', 'hammer', 'greatsword', 'spear', 'flail'], shields: ['none', 'round', 'spiked', 'tower'], shoulders: ['iron', 'spiked', 'fur', 'bone', 'leather'], helms: ['none', 'cap', 'horned'] },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 5.6, 4.4, M.SKIN, { hi: .85 });
    r.line(round(nk[0] - 1), round(nk[1] + 2.6 * s), round(nk[0] - .5), round(hp[1] - 3 * s), M.SKIN, 2, { only: 1 });
    r.line(round(nk[0] - 4 * s), round(nk[1] + 3.6 * s), round(nk[0] - 1.4 * s), round(nk[1] + 4.4 * s), M.SKIN, 2, { only: 1 });
    r.line(round(nk[0] + .4 * s), round(nk[1] + 4.4 * s), round(nk[0] + 3.4 * s), round(nk[1] + 3.6 * s), M.SKIN, 2, { only: 1 });
    r.poly([nk[0] - 5 * s, nk[1] + 1, nk[0] - 3 * s, nk[1] + .4, hp[0] + 4.6 * s, hp[1] - 2.4 * s, hp[0] + 2.6 * s, hp[1] - 1.6 * s], M.LEATHER, { n: [-.2, -.3, .9], bevel: 1 });
    r.put(round(lerp(nk[0] - 4, hp[0] + 3.6, .5)), round(lerp(nk[1] + .7, hp[1] - 2, .5)), M.METAL, 6);
    beltAt(r, P, 5, M.LEATHER, true);
    loincloth(r, P, 3.6, 4.4, M.CLOTH);
  },
  head: function (r, P, C) {
    var s = P.sc, h = P.head, x = round(h[0]), y = round(h[1]);
    r.part(function () { r.poly([x + 4, y - 2, x + 10, y - 4, x + 5, y + 2], M.SKIN, { n: [.3, -.5, .8], bevel: 1 }); r.line(x + 5, y - 1, x + 8, y - 3, M.FLESH, 2, { only: 1 }); });
    r.part(function () {
      r.ell(x + 1, y - 1.5, 6.2, 5.8, M.SKIN, { hi: .84 });
      r.ell(x - 1.4, y + 2.8, 5.6, 3.9, M.SKIN, { bias: .02 });
      r.ell(x - 2.6, y - 2.6, 4.8, 1.9, M.SKIN, { bias: .1 });
      r.stamp(x - 8, y - 4, [
        '.KKK..KKKK',
        '.1DD..1DD.',
        '.DEe..DEe.',
        '..12...12.',
        'K4441.....',
        '1K44K.....',
        '.1111.....',
        'W.MMMMMMW.',
        'w.2222222w',
        '..11111...'
      ], P);
      if (P.anim === 'attack' && P.f >= 2 && P.f <= 3) r.stamp(x - 6, y + 4, ['mmmmmm'], P);
    });
    if (!C.G.helm || C.G.helm === 'none') r.part(function () { r.chain([x + 1, y - 6, x + 3, y - 9, x + 6, y - 8.5, x + 7.5, y - 5], 2, 1, M.HAIR); r.put(x + 2, y - 7, M.TRIM, 5); r.put(x + 2, y - 6, M.TRIM, 3); });
  },
  helmAt: function (P) { return [P.head[0] + 1, P.head[1] - 4.4, 6.4]; },
  crownAt: function (P) { return [P.head[0] + 1, P.head[1] - 3, 5.6]; }
});

/* ------------------------------------------------------------------ 3 해골병 */
body({
  key: 'skeleton', name: '해골병', size: 'M', box: [52, 52],
  hipY: 11, hipW: 2.4, thigh: 5.4, shin: 5.4, legR: [1.05, .95, .9], foot: 'bone', legMat: [M.BONE, M.BONE, M.BONE],
  torsoH: 9, shW: 4.6, upper: 4.8, fore: 4.6, armR: [1, .95, .9], hand: 'bone', armMat: [M.BONE, M.BONE, M.BONE], armReach: 9,
  headDX: -1, headDY: 5.6, headR: 4.2, lean: .04, stride: 2.8, bob: 1, rimFoot: 2,
  colors: { bone: '#ddd3b6', dark: '#1f1a24', cloth: '#4a3b55', metal: '#8a8f9c' },
  gear: { weapons: ['sword', 'scimitar', 'axe', 'spear', 'mace', 'scythe', 'boneclub', 'greatsword', 'flail'], shields: ['none', 'round', 'kite', 'skull', 'buckler'], shoulders: ['none', 'iron', 'bone', 'spiked'], helms: ['none', 'cap', 'horned', 'crown'] },
  legDraw: function (r, P, C, i, L, near) {
    var s = P.sc, o = limbOpt(near);
    r.cap(L.hip[0], L.hip[1], L.knee[0], L.knee[1], 1 * s, .85 * s, M.BONE, o);
    r.ell(L.knee[0], L.knee[1], 1.25 * s, 1.15 * s, M.BONE, o);
    r.cap(L.knee[0], L.knee[1], L.ankle[0], L.ankle[1], .85 * s, .75 * s, M.BONE, o);
    drawFoot(r, C.B, L, s, near, 'bone');
  },
  armDraw: function (r, P, C, A, near, ang) {
    var s = P.sc, o = limbOpt(near);
    r.cap(A.sh[0], A.sh[1], A.el[0], A.el[1], .95 * s, .8 * s, M.BONE, o);
    r.ell(A.el[0], A.el[1], 1.05 * s, 1.05 * s, M.BONE, o);
    r.cap(A.el[0], A.el[1], A.hand[0], A.hand[1], .8 * s, .7 * s, M.BONE, o);
    drawHand(r, C.B, A.hand[0], A.hand[1], ang, s, near, 'bone');
  },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip, lean = P.lean;
    r.ell(hp[0], hp[1] - .8 * s, 3.2 * s, 1.8 * s, M.BONE);
    r.ell(hp[0] - .4, hp[1] - .6 * s, 1.2 * s, .8 * s, M.DARK, { shade: 1 });
    r.cap(hp[0], hp[1] - 1.4 * s, nk[0], nk[1] + 1, .9 * s, .9 * s, M.BONE, { tex: function (u, v, sh) { return floor(u) % 2 ? sh - 1 : sh; } });
    for (var k = 0; k < 4; k++) {
      var t = .3 + k * .17, cx = lerp(hp[0], nk[0], t + .1), cy = lerp(hp[1], nk[1], t + .1), w = (3.9 - k * .25 - (k === 0 ? .8 : 0)) * s;
      r.ell(cx - .2, cy, w, 1.3 * s, M.BONE, { cut: [0, -1, .2 * s], rot: -lean });
      r.ell(cx - .2, cy - .1, w - 1, .6 * s, M.DARK, { cut: [0, -1, .3], shade: 1, rot: -lean });
    }
    r.ell(nk[0], nk[1] + 1.2 * s, 4.4 * s, 1.3 * s, M.BONE, { rot: -lean });
    if (C.G.shoulder === 'none' || !C.G.shoulder) r.ell(nk[0] - .5, nk[1] + 3.6 * s, 4 * s, 3.8 * s, M.CLOTH, { cut: [1, -.4, -1.2 * s], tex: function (u, v, sh, x) { return x % 3 ? sh : sh - 1; } });
  },
  head: function (r, P, C) {
    var s = P.sc, h = P.head, x = h[0], y = h[1];
    r.part(function () {
      r.ell(x, y - .6 * s, 4 * s, 3.8 * s, M.BONE, { hi: .8 });
      r.ell(x - .9 * s, y + 2.4 * s, 2.8 * s, 1.6 * s, M.BONE);
      r.ell(x - 2.6 * s, y - .2 * s, 1.25 * s, 1.35 * s, M.DARK, { shade: 1 });
      r.ell(x + .4 * s, y - .4 * s, 1.25 * s, 1.35 * s, M.DARK, { shade: 1 });
      if (P.eyes !== 'shut') { r.put(round(x - 2.6 * s), round(y - .2 * s), M.EYE, 7); r.put(round(x + .4 * s), round(y - .4 * s), M.EYE, 6); }
      r.put(round(x - 1.3 * s), round(y + 1.2 * s), M.DARK, 1);
      for (var i = -3; i <= 1; i++) r.put(round(x + i * s * .9), round(y + 2.6 * s), i % 2 ? M.DARK : M.BONE, i % 2 ? 2 : 6);
      r.line(round(x - 3.2 * s), round(y + 3.4 * s), round(x + .8 * s), round(y + 3.4 * s), M.BONE, 3, { only: 1 });
      r.line(round(x + 1.6 * s), round(y - 3 * s), round(x + 2.8 * s), round(y - 1.4 * s), M.BONE, 3, { only: 1 });
    });
  },
  helmAt: function (P) { return [P.head[0], P.head[1] - 1.1 * P.sc, 4 * P.sc]; },
  crownAt: function (P) { return [P.head[0], P.head[1] - 1.4 * P.sc, 3.8 * P.sc]; }
});

/* ---- 61-bodies-b.js ---- */
/* ==========================================================================
 * 61-bodies-b : 데몬 · 데빌 · 혐오체 · 가고일 · 네크로맨서 · 망령 기사
 * ========================================================================== */
/* ------------------------------------------------------------------ 데몬 */
body({
  key: 'demon', name: '데몬', size: 'L', order: 4, box: [62, 64],
  hipY: 12.6, hipW: 3.2, thigh: 6.2, shin: 6.4, legR: [2.9, 2.2, 1.7], foot: 'hoof', digi: true, legMat: [M.SKIN, M.SKIN, M.DARK],
  torsoH: 11, shW: 6.8, upper: 5.6, fore: 5.4, armR: [2.7, 2.3, 2], hand: 'claw', armReach: 10.4, headDX: -1.2, headDY: 5.2, headR: 4.8, lean: .1, stride: 3.2,
  colors: { skin: '#a8352e', skin2: '#d89a6a', cloth: '#2a1a1e', hair: '#1a1010', bone: '#eadcbc', leather: '#3a2418' }, tintScale: .55, keepCloth: 1, glowGear: 1,
  gear: { weapons: ['none', 'axe', 'greatsword', 'scythe', 'flail', 'mace', 'trident', 'hammer'], shields: ['none', 'spiked', 'skull'], shoulders: ['none', 'spiked', 'bone', 'iron'] },
  back: function (r, P, C) { var s = P.sc, hp = P.hip; tail(r, P, hp[0] + 2 * s, hp[1] - 1 * s, 11 * s, 1.7, 1.4 * s, .55 * s, M.SKIN, 'spade', s); },
  torso: function (r, P, C) {
    var s = P.sc, hp = P.hip;
    trunk(r, P, 6.4, 4.6, M.SKIN, { hi: .86 });
    muscles(r, P, 5.2, M.SKIN);
    loincloth(r, P, 4, 5, M.CLOTH);
    beltAt(r, P, 5, M.GOLD, false);
    r.put(round(hp[0] - 1.6 * s), round(hp[1] - 1.4 * s), M.GEM, 6);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      horn(r, x + 2.6 * k, y - 3.6 * k, -.55, 11 * k, -1.9, 2.5 * k, M.BONE);
      horn(r, x - 3 * k, y - 3.8 * k, -2.5, 10 * k, 1.8, 2.4 * k, M.BONE);
    });
    r.part(function () {
      r.ell(x + .6 * k, y - .8 * k, 5.6 * k, 5.4 * k, M.SKIN, { hi: .84 });
      r.ell(x - 1.6 * k, y + 2.6 * k, 4.6 * k, 3.4 * k, M.SKIN);
      r.stamp(x - 7, y - 4, [
        'KK....KK.',
        '.KK..KK..',
        '.Ee..eE..',
        '.12..21..',
        '2........',
        '.MMMMM...',
        '.WrrrW...',
        '..MMM....'
      ], P);
      r.poly([x + 4 * k, y - 1 * k, x + 8 * k, y - 3.5 * k, x + 5.4 * k, y + 1.5 * k], M.SKIN, { n: [.3, -.5, .8], bevel: 1 });
    });
  },
  crownAt: function (P) { return [P.head[0] + .6, P.head[1] - 5.5, 5.4]; }
});

/* ------------------------------------------------------------------ 데빌 */
body({
  key: 'devil', name: '데빌', size: 'M', order: 5, box: [60, 58],
  hipY: 11.4, hipW: 2.4, thigh: 5.6, shin: 6, legR: [1.9, 1.5, 1.2], foot: 'hoof', digi: true, legMat: [M.FUR, M.FUR, M.DARK],
  torsoH: 9.4, shW: 4.6, upper: 4.8, fore: 4.6, armR: [1.5, 1.3, 1.1], hand: 'claw', armReach: 9, headDX: -1, headDY: 5.4, headR: 4.4, lean: .06, stride: 3,
  colors: { skin: '#9a3050', skin2: '#e0a0a8', cloth: '#2e1830', fur: '#3a2430', bone: '#efe3c8' }, tintScale: .5, glowGear: 1,
  gear: { weapons: ['trident', 'scythe', 'scimitar', 'staff', 'dagger', 'spear'], shields: ['none', 'buckler'], shoulders: ['none', 'spiked', 'bone'] },
  back: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip, flap = P.anim === 'walk' ? sin(TAU * P.ph) * .5 : P.anim === 'attack' ? [.4, .8, -.6, -.9, -.4, 0][P.f] : P.anim === 'idle' ? sin(TAU * P.ph) * .2 : .2;
    batWing(r, nk[0] - 1 * s, nk[1] + 2 * s, 15 * s, -2.45, flap, M.SKIN2, M.SKIN, true, s);
    tail(r, P, hp[0] + 1.5 * s, hp[1] - 1 * s, 10 * s, 2.4, 1 * s, .4 * s, M.SKIN, 'spade', s);
    batWing(r, nk[0] + 2 * s, nk[1] + 2 * s, 16 * s, -.75, flap, M.SKIN2, M.SKIN, false, s);
  },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 4.4, 3.4, M.SKIN, { hi: .86 });
    muscles(r, P, 3.6, M.SKIN);
    r.poly([hp[0] - 3.8 * s, hp[1] - 2.6 * s, hp[0] + 3.8 * s, hp[1] - 2.2 * s, hp[0] + 3 * s, hp[1] + 2 * s, hp[0] - 3.4 * s, hp[1] + 1.6 * s], 19, { n: [-.2, -.2, .9], tex: function (u, v, sh, X, Y) { return hash2(X, Y, 4) < .3 ? sh - 1 : sh; } });
    r.line(round(nk[0] - 2 * s), round(nk[1] + 1), round(hp[0] - 1 * s), round(hp[1] - 2.6 * s), M.GOLD, 5);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      horn(r, x - 2 * k, y - 4 * k, -1.75, 6 * k, .9, 1.3 * k, M.BONE);
      horn(r, x + 2.4 * k, y - 4 * k, -1.3, 7 * k, 1.1, 1.3 * k, M.BONE);
    });
    r.part(function () { r.poly([x + 3.6 * k, y - 1 * k, x + 8.4 * k, y - 4.2 * k, x + 5.2 * k, y + 1 * k], M.SKIN, { n: [.3, -.5, .8], bevel: 1 }); });
    r.part(function () {
      r.ell(x, y - .6 * k, 4.6 * k, 5 * k, M.SKIN, { hi: .84 });
      r.poly([x - 4 * k, y + 1 * k, x + 2 * k, y + 1 * k, x - 1.6 * k, y + 5.6 * k], M.SKIN, { n: [-.2, .2, .9] });
      r.stamp(x - 5, y - 3, [
        'K....K.',
        '.KK.KK.',
        '.Ee.eE.',
        '.......',
        '2......',
        '.MMMMK.',
        '..WWK..',
        '...H...',
        '...H...'
      ], P);
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 5, 4.6]; }
});

/* ------------------------------------------------------------------ 혐오체 (어보미네이션) */
body({
  key: 'abomination', name: '어보미네이션', size: 'L', order: 7, box: [66, 62],
  hipY: 10.6, hipW: 3.8, thigh: 5.2, shin: 5.4, legR: [3.2, 2.8, 2.4], foot: 'bare', legMat: [M.SKIN, M.SKIN, M.SKIN],
  torsoH: 10.6, shW: 7.4, upper: 5.2, fore: 5.4, armR: [2.8, 2.5, 2.2], hand: 'fist', armReach: 9.6, headDX: -3, headDY: 3.4, headR: 3.8, lean: .2, stride: 2.4, lift: 1.4, bob: 1,
  colors: { skin: '#9aa384', skin2: '#c89a8a', cloth: '#4a3a30', flesh: '#a8424a', metal: '#7d8490', leather: '#4a3426' }, tintScale: .5, wScale: 1.15,
  gear: { weapons: ['cleaver', 'hammer', 'club', 'flail', 'boneclub', 'axe'], shields: ['none'], shoulders: ['none', 'iron', 'bone'] },
  noShield: 1,
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    var c = mid(hp, nk, .45);
    r.ell(c[0] + .4 * s, c[1] - 1 * s, 7.4 * s, 6.6 * s, M.SKIN, { hi: .88 });
    r.ell(c[0] - 1.4 * s, c[1] + 2.6 * s, 6.4 * s, 5 * s, M.SKIN, { bias: .04 });
    r.ell(c[0] - 2.6 * s, c[1] + 2.2 * s, 2.6 * s, 2.2 * s, M.SKIN2, { hi: .8 });
    var st = [[c[0] - 5.6 * s, c[1] - 3 * s, c[0] + 2 * s, c[1] - 5 * s], [c[0] + 1 * s, c[1] - 1 * s, c[0] + 4 * s, c[1] + 6 * s], [c[0] - 5 * s, c[1] + 5.6 * s, c[0] - 1 * s, c[1] + 1 * s]];
    for (var i = 0; i < st.length; i++) {
      var a = st[i]; r.line(a[0], a[1], a[2], a[3], M.SKIN, 1, { only: 1 });
      var n = 4; for (var j = 1; j < n; j++) { var px = lerp(a[0], a[2], j / n), py = lerp(a[1], a[3], j / n); r.put(round(px) - 1, round(py) - 1, M.OUT, 0); r.put(round(px) + 1, round(py) + 1, M.OUT, 0); }
    }
    for (var q = 0; q < 6; q++) { var t = q / 5; r.put(round(lerp(hp[0] - 6 * s, hp[0] + 5 * s, t)), round(hp[1] - 2.4 * s + sin(t * PI) * 1.4 * s), M.METAL, q % 2 ? 6 : 3); }
    loincloth(r, P, 4.4, 3.6, M.CLOTH);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      r.ell(x, y, 4.2 * k, 3.8 * k, M.SKIN, { hi: .84 });
      r.stamp(x - 4, y - 2, [
        'K.KK..',
        'EK.ge.',
        '......',
        'MKMKM.',
        '.1111.'
      ], P);
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 3, 3.6]; }
});

/* ------------------------------------------------------------------ 가고일 */
body({
  key: 'gargoyle', name: '가고일', size: 'M', order: 8, box: [62, 56],
  hipY: 10, hipW: 2.8, thigh: 5, shin: 5.4, legR: [2.3, 1.8, 1.5], foot: 'claw', digi: true, legMat: [M.STONE, M.STONE, M.STONE],
  torsoH: 9, shW: 5.2, upper: 4.6, fore: 4.6, armR: [1.9, 1.7, 1.5], hand: 'claw', armMat: [M.STONE, M.STONE, M.STONE], armReach: 8.6,
  headDX: -2, headDY: 4.6, headR: 4.4, lean: .28, stride: 2.6, rimFoot: 2,
  colors: { stone: '#7f7d8e', skin: '#7f7d8e', cloth: '#3a3446', bone: '#cfc8b8' }, tintScale: .7,
  gear: { weapons: ['none', 'spear', 'mace', 'trident', 'scythe'], shields: ['none'], shoulders: ['none'] }, noShield: 1, noShoulder: 1,
  legTex: function (u, v, sh, X, Y) { return hash2(X >> 1, Y >> 1, 21) < .16 ? sh - 1 : sh; },
  armTex: function (u, v, sh, X, Y) { return hash2(X >> 1, Y >> 1, 22) < .16 ? sh - 1 : sh; },
  back: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip, flap = P.anim === 'walk' ? sin(TAU * P.ph) * .25 : P.anim === 'attack' ? [.5, .9, -.5, -.8, -.3, 0][P.f] : .05;
    batWing(r, nk[0] - .5 * s, nk[1] + 2 * s, 14 * s, -2.35, flap, M.STONE, M.STONE, true, s);
    tail(r, P, hp[0] + 2 * s, hp[1] - 1 * s, 9 * s, 1.2, 1.2 * s, .4 * s, M.STONE, 'spike', s);
    batWing(r, nk[0] + 2.4 * s, nk[1] + 2 * s, 15 * s, -.8, flap, M.STONE, M.STONE, false, s);
  },
  torso: function (r, P, C) {
    var s = P.sc;
    trunk(r, P, 5, 3.8, M.STONE, { hi: .86, tex: function (u, v, sh, X, Y) { var h = hash2(X >> 1, Y >> 1, 23); return h < .14 ? sh - 1 : h > .93 ? sh + 1 : sh; } });
    muscles(r, P, 4, M.STONE);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { horn(r, x + 1.6 * k, y - 3.4 * k, -.9, 6.6 * k, 1.3, 1.3 * k, M.STONE); horn(r, x - 2 * k, y - 3.6 * k, -1.9, 5.6 * k, -1.2, 1.2 * k, M.STONE); });
    r.part(function () {
      r.ell(x, y - .4 * k, 4.6 * k, 4.4 * k, M.STONE, { hi: .84 });
      r.ell(x - 3 * k, y + 1.4 * k, 3 * k, 2.4 * k, M.STONE);
      r.stamp(x - 6, y - 3, [
        'KKK..KK.',
        '.SEK.Se.',
        '........',
        'SS......',
        'KWMMWK..',
        '.W..W...'
      ], P);
      r.poly([x + 3.4 * k, y - 1.4 * k, x + 7.6 * k, y - 3.4 * k, x + 4.6 * k, y + 1 * k], M.STONE, { n: [.3, -.5, .8], bevel: 1 });
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 4.4, 4.4]; }
});

/* ------------------------------------------------------------------ 네크로맨서 */
body({
  key: 'necromancer', name: '네크로맨서', size: 'M', order: 9, box: [56, 58],
  hipY: 11, hipW: 2, thigh: 5.4, shin: 5.4, legR: [1.6, 1.3, 1.2], foot: 'boot', legMat: [M.DARK, M.DARK, M.LEATHER], stride: 2.2, lift: 1.2,
  torsoH: 10, shW: 4.4, upper: 4.8, fore: 4.6, armR: [1.7, 1.5, 1.4], hand: 'bone', armMat: [M.CLOTH, M.CLOTH, M.BONE], armReach: 9,
  headDX: -1, headDY: 5.4, headR: 4.2, lean: .06,
  colors: { skin: '#c9c0ae', cloth: '#3a2a4a', trim: '#b89a4a', bone: '#e0d6bc', dark: '#1a1424' }, tintScale: .25, glowGear: 1,
  gear: { weapons: ['staff', 'scythe', 'dagger', 'staff'], shields: ['none'], shoulders: ['none', 'bone'] }, noShield: 1,
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    robe(r, P, 4.4, 6.2, M.CLOTH, true);
    trunk(r, P, 4.4, 4, M.CLOTH, { hi: .85, tex: function (u, v, sh, X) { return X % 4 === 0 ? sh - 1 : sh; } });
    r.poly([nk[0] - 1.6 * s, nk[1] + .6 * s, nk[0] + 1.2 * s, nk[1] + .6 * s, hp[0] + .6 * s, hp[1] + 4 * s, hp[0] - 1.6 * s, hp[1] + 4 * s], M.TRIM, { n: [-.2, -.2, .9], bevel: 1 });
    r.put(round(lerp(nk[0], hp[0], .4) - .5 * s), round(lerp(nk[1], hp[1], .4)), M.GEM, 6);
    beltAt(r, P, 4.2, M.LEATHER, false);
    for (var i = 0; i < 3; i++) r.put(round(hp[0] + (2 - i) * 1.4 * s), round(hp[1] - 1.4 * s + i), M.BONE, 6);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { r.ell(x + 1 * k, y - .2 * k, 5.6 * k, 5.6 * k, M.CLOTH, { bias: -.12 }); r.poly([x + 1 * k, y + 2 * k, x + 7.4 * k, y + 1 * k, x + 7 * k, y + 8 * k, x, y + 6 * k], M.CLOTH, { n: [.3, -.1, .9], bevel: 1 }); });
    r.part(function () {
      r.ell(x - .6 * k, y + .2 * k, 3.6 * k, 4 * k, M.SKIN, { hi: .82 });
      r.stamp(x - 4, y - 1, [
        'DD.DD.',
        'Eg.eE.',
        '.....',
        '.1...',
        'K.KK..',
        '.WbW..'
      ], P);
    });
    r.part(function () { r.ell(x + 1.2 * k, y - 1.6 * k, 5.6 * k, 4.8 * k, M.CLOTH, { hi: .82, tex: function (u, v, sh) { return (v > -1.6 * k && u < 2.6 * k) ? -1 : sh; } }); r.cap(x + 4.6 * k, y - 4.4 * k, x + 8 * k, y - 1 * k, 1.6 * k, .7 * k, M.CLOTH); });
  },
  crownAt: function (P) { return [P.head[0] + 1, P.head[1] - 5.4, 4.4]; }
});

/* ------------------------------------------------------------------ 망령 기사 */
body({
  key: 'wraith', name: '망령 기사', size: 'M', order: 10, box: [56, 60], ghostly: 1,
  hipY: 11.6, hipW: 2.2, thigh: 5.6, shin: 5.8, legR: [1.6, 1.4, 1.3], foot: 'greave', legMat: [M.DARK, M.METAL, M.METAL], stride: 2.6, lift: 1.6,
  torsoH: 10.4, shW: 5, upper: 5, fore: 4.8, armR: [1.7, 1.6, 1.5], hand: 'gauntlet', armMat: [M.DARK, M.METAL, M.METAL], bracer: M.METAL, armReach: 9.4,
  headDX: -.6, headDY: 5.6, headR: 4.6, lean: .1,
  colors: { cloth: '#1e1a26', dark: '#151219', metal: '#7a808e', trim: '#5a5468' }, keepCloth: 1, tintScale: .2, glowGear: 1,
  gear: { weapons: ['sword', 'greatsword', 'mace', 'flail', 'scythe'], shields: ['none', 'kite', 'spiked'], shoulders: ['spiked', 'iron', 'none'] },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    robe(r, P, 4.8, 6.6, M.DARK, true);
    trunk(r, P, 5, 4.2, M.DARK, { tex: function (u, v, sh, X) { return X % 3 === 0 ? sh - 1 : sh; } });
    r.poly([nk[0] - 3.6 * s, nk[1] + 1.4 * s, nk[0] + 3.6 * s, nk[1] + 1.6 * s, nk[0] + 2.8 * s, nk[1] + 6.4 * s, nk[0] - 2.8 * s, nk[1] + 6 * s], M.METAL, { n: [-.3, -.4, .8], bevel: 1 });
    r.line(round(nk[0] - 2.4 * s), round(nk[1] + 3.6 * s), round(nk[0] + 2.4 * s), round(nk[1] + 3.8 * s), M.METAL, 2, { only: 1 });
    beltAt(r, P, 4.4, M.TRIM, false);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      r.ell(x + .8 * k, y, 5.4 * k, 5.6 * k, M.DARK, { hi: .8 });
      r.cap(x + 3.6 * k, y - 3.8 * k, x + 9 * k, y + 2 * k, 2 * k, .8 * k, M.DARK);
      r.ell(x - 1.6 * k, y + 1 * k, 3.4 * k, 3.6 * k, M.OUT, { shade: 0 });
      r.stamp(x - 4, y, ['E..e', 'g..g'], P, { shutTo: [M.OUT, 0] });
      var spikes = [-3.2, -1.2, 1, 3.2];
      for (var i = 0; i < spikes.length; i++) r.cap(x + spikes[i] * k, y - 5.2 * k, x + spikes[i] * 1.3 * k, y - (8.2 + (i % 2) * 1.4) * k, .9 * k, .3 * k, M.METAL, METAL_O);
      r.ell(x + .2 * k, y - 5.1 * k, 4.4 * k, 1.2 * k, M.METAL, METAL_O);
    });
  }
});

/* ---- 62-bodies-c.js ---- */
/* ==========================================================================
 * 62-bodies-c : 트롤 · 구울 · 미노타우르스 · 리자드맨 · 골렘 · 늑대인간 · 암흑 기사 · 광신도 · 오우거 · 좀비 · 미라 · 포자 괴인
 * ========================================================================== */
/* ------------------------------------------------------------------ 트롤 */
body({
  key: 'troll', name: '트롤', size: 'L', order: 11, box: [62, 66],
  hipY: 13.6, hipW: 2.8, thigh: 6.8, shin: 7, legR: [2.3, 1.8, 1.6], foot: 'claw',
  torsoH: 11, shW: 5.6, upper: 6.4, fore: 6.6, armR: [2, 1.8, 1.7], hand: 'claw', armReach: 12.6, headDX: -3, headDY: 4.4, headR: 4.6, lean: .3, stride: 3.6,
  colors: { skin: '#5e8f86', skin2: '#9cb49a', hair: '#b0502a', cloth: '#5a4030', bone: '#e4d8b8' }, tintScale: .5, wScale: 1.15,
  gear: { weapons: ['club', 'boneclub', 'spear', 'hammer', 'axe'], shields: ['none', 'round'], shoulders: ['none', 'fur', 'bone'] },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 5, 3.8, M.SKIN, { hi: .86 });
    r.ell(lerp(nk[0], hp[0], .6) - 1.4 * s, lerp(nk[1], hp[1], .6), 3 * s, 3.4 * s, M.SKIN2, { hi: .8 });
    loincloth(r, P, 3.6, 4.6, M.CLOTH);
    beltAt(r, P, 4.2, M.LEATHER, false);
    for (var i = 0; i < 4; i++) { var t = i / 3; r.put(round(lerp(nk[0] - 3.4 * s, nk[0] + 2.4 * s, t)), round(nk[1] + 1.6 * s + sin(t * PI) * 1.6 * s), M.BONE, i % 2 ? 6 : 5); }
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { r.poly([x + 3 * k, y - 1.6 * k, x + 9 * k, y - 4 * k, x + 4.6 * k, y + 1.6 * k], M.SKIN, { n: [.3, -.5, .8], bevel: 1 }); });
    r.part(function () {
      r.ell(x + .6 * k, y - .6 * k, 4.8 * k, 4.6 * k, M.SKIN, { hi: .84 });
      r.ell(x - 1 * k, y + 2.4 * k, 4.2 * k, 2.8 * k, M.SKIN);
      r.cap(x - 3 * k, y - .4 * k, x - 6.6 * k, y + 3.4 * k, 1.7 * k, 1.2 * k, M.SKIN, { hi: .8 });
      r.stamp(x - 5, y - 3, [
        'KK.KK.',
        '.Ee.e.',
        '......',
        '......',
        '......',
        'WMMMMW',
        'W2222W'
      ], P);
    });
    r.part(function () { for (var i = 0; i < 4; i++) r.cap(x - 1 * k + i * 1.6 * k, y - 4.4 * k, x + i * 2.2 * k, y - (8 - i * .6) * k, 1.3 * k, .5 * k, M.HAIR); });
  },
  crownAt: function (P) { return [P.head[0] + .6, P.head[1] - 4.6, 4.4]; }
});

/* ------------------------------------------------------------------ 구울 */
body({
  key: 'ghoul', name: '구울', size: 'M', order: 12, box: [56, 52],
  hipY: 10, hipW: 2.4, thigh: 5.2, shin: 5.4, legR: [1.5, 1.2, 1.1], foot: 'claw',
  torsoH: 8.6, shW: 4.2, upper: 5, fore: 5.4, armR: [1.3, 1.15, 1.05], hand: 'claw', armReach: 10, headDX: -3.2, headDY: 3.4, headR: 4.2, lean: .42, stride: 2.8,
  colors: { skin: '#8e9c91', skin2: '#b9a99a', cloth: '#3e3a3a', flesh: '#8a2c36' }, tintScale: .5,
  gear: { weapons: ['none', 'dagger', 'cleaver', 'none', 'scimitar'], shields: ['none'], shoulders: ['none'] }, noShield: 1, noShoulder: 1,
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 3.8, 3, M.SKIN, { hi: .86 });
    for (var i = 0; i < 4; i++) { var t = .28 + i * .14, cx = lerp(nk[0], hp[0], t), cy = lerp(nk[1], hp[1], t); r.line(round(cx - 3 * s), round(cy), round(cx + 1.6 * s), round(cy - .6 * s), M.SKIN, 1, { only: 1 }); }
    loincloth(r, P, 2.8, 3.6, M.CLOTH);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { r.poly([x + 2.6 * k, y - 1.6 * k, x + 8.6 * k, y - 4.8 * k, x + 4 * k, y + 1.2 * k], M.SKIN, { n: [.3, -.5, .8], bevel: 1 }); });
    r.part(function () {
      r.ell(x + .4 * k, y - .4 * k, 4.4 * k, 4.2 * k, M.SKIN, { hi: .84 });
      r.ell(x - 1.6 * k, y + 2 * k, 3.6 * k, 2.6 * k, M.SKIN);
      r.stamp(x - 5, y - 2, [
        'K..K..',
        'Eg.gE.',
        '......',
        'MMMMM.',
        'WrWrW.',
        '.MMM..'
      ], P);
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 4, 4]; }
});

/* ------------------------------------------------------------------ 미노타우르스 */
body({
  key: 'minotaur', name: '미노타우르스', size: 'L', order: 13, box: [66, 68],
  hipY: 13, hipW: 3.4, thigh: 6.4, shin: 6.6, legR: [3, 2.3, 1.8], foot: 'hoof', digi: true, legMat: [M.FUR, M.FUR, M.DARK],
  torsoH: 11.6, shW: 7.2, upper: 5.8, fore: 5.6, armR: [2.8, 2.4, 2.1], hand: 'fist', armReach: 11, headDX: -2, headDY: 5, headR: 5, lean: .14, stride: 3.2, bracer: M.LEATHER,
  colors: { skin: '#7c5038', skin2: '#c09a76', fur: '#5a3a2a', cloth: '#6a2a20', bone: '#efe4c8', gold: '#d8a838' }, tintScale: .4, wScale: 1.2,
  gear: { weapons: ['axe', 'hammer', 'greatsword', 'club', 'flail'], shields: ['none'], shoulders: ['none', 'iron', 'spiked', 'fur'] }, noShield: 1,
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 6.8, 4.8, M.SKIN, { hi: .86, tex: function (u, v, sh, X, Y) { return hash2(X, Y >> 1, 31) < .14 ? sh - 1 : sh; } });
    muscles(r, P, 5.6, M.SKIN);
    r.ell(nk[0] - .8 * s, nk[1] + 2 * s, 4 * s, 2.4 * s, 19, { tex: function (u, v, sh, X, Y) { return hash2(X, Y, 32) < .3 ? sh - 1 : sh; } });
    r.poly([hp[0] - 5 * s, hp[1] - 2.4 * s, hp[0] + 5 * s, hp[1] - 2 * s, hp[0] + 4.4 * s, hp[1] + 3.6 * s, hp[0] - 4.8 * s, hp[1] + 3.2 * s], M.CLOTH, { n: [-.2, -.2, .9], grad: [1, 0, 1], tex: function (u, v, sh, X) { return X % 3 === 0 ? sh - 1 : sh; } });
    beltAt(r, P, 5.2, M.LEATHER, true);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      horn(r, x + 3 * k, y - 3.6 * k, -.2, 9 * k, -1.6, 2.2 * k, M.BONE);
      horn(r, x - 3.6 * k, y - 3.6 * k, PI + .2, 8 * k, 1.5, 2.1 * k, M.BONE);
    });
    r.part(function () {
      r.ell(x + .6 * k, y - .8 * k, 5.2 * k, 5 * k, M.SKIN, { hi: .84 });
      r.ell(x - 2.4 * k, y + 2.6 * k, 4 * k, 3.4 * k, M.SKIN2, { hi: .8 });
      r.stamp(x - 6, y - 4, [
        'KK..KK.',
        '.Ee.eE.',
        '.......',
        '.......',
        'aK.Ka..',
        '.......',
        '.UUU...',
        '.U.U...'
      ], P, { legend: { a: [M.SKIN2, 3] } });
      r.poly([x + 3.6 * k, y - 1.4 * k, x + 8 * k, y - 2.4 * k, x + 5 * k, y + 1 * k], M.SKIN, { n: [.3, -.5, .8], bevel: 1 });
    });
  },
  crownAt: function (P) { return [P.head[0] + .6, P.head[1] - 5.4, 4.6]; }
});

/* ------------------------------------------------------------------ 리자드맨 */
body({
  key: 'lizardman', name: '리자드맨', size: 'M', order: 14, box: [62, 58],
  hipY: 11.4, hipW: 2.6, thigh: 5.6, shin: 5.8, legR: [2, 1.6, 1.3], foot: 'claw',
  torsoH: 9.6, shW: 4.8, upper: 4.8, fore: 4.8, armR: [1.6, 1.4, 1.2], hand: 'claw', armReach: 9.2, headDX: -2.4, headDY: 4.8, headR: 4.2, lean: .14, stride: 3,
  colors: { skin: '#4c8a64', skin2: '#d0c08a', trim: '#c8603a', leather: '#6a4a2e', cloth: '#3a4a5a' }, tintScale: .45,
  gear: { weapons: ['spear', 'trident', 'scimitar', 'sword', 'dagger'], shields: ['none', 'round', 'buckler', 'kite'], shoulders: ['none', 'leather', 'bone'] },
  legTex: function (u, v, sh, X, Y) { return ((X + (Y >> 1)) % 3 === 0 && Y % 2 === 0) ? sh - 1 : sh; },
  armTex: function (u, v, sh, X, Y) { return ((X + (Y >> 1)) % 3 === 0 && Y % 2 === 0) ? sh - 1 : sh; },
  back: function (r, P, C) { var s = P.sc, hp = P.hip; tail(r, P, hp[0] + 2 * s, hp[1], 13 * s, .9, 2 * s, .4 * s, M.SKIN, null, s); },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 4.6, 3.6, M.SKIN, { hi: .86, tex: function (u, v, sh, X, Y) { return ((X + (Y >> 1)) % 3 === 0 && Y % 2 === 0) ? sh - 1 : sh; } });
    r.ell(lerp(nk[0], hp[0], .55) - 1 * s, lerp(nk[1], hp[1], .55), 2.6 * s, 4 * s, M.SKIN2, { tex: function (u, v, sh, X, Y) { return Y % 2 ? sh - 1 : sh; } });
    r.poly([nk[0] - 4 * s, nk[1] + 1, nk[0] - 2 * s, nk[1] + .2, hp[0] + 4 * s, hp[1] - 2.2 * s, hp[0] + 2 * s, hp[1] - 1.2 * s], M.LEATHER, { n: [-.2, -.3, .9], bevel: 1 });
    loincloth(r, P, 3, 4, M.CLOTH);
    beltAt(r, P, 4.2, M.LEATHER, true);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { for (var i = 0; i < 4; i++) r.cap(x + (1 + i * 1.4) * k, y - 3.4 * k, x + (2.6 + i * 1.6) * k, y - (6.4 - i * .7) * k, 1 * k, .4 * k, M.TRIM); });
    r.part(function () {
      r.ell(x + 1 * k, y - .6 * k, 4 * k, 3.8 * k, M.SKIN, { hi: .84 });
      r.cap(x - 1 * k, y + .2 * k, x - 7.4 * k, y + 1.8 * k, 2.6 * k, 1.6 * k, M.SKIN, { hi: .82 });
      r.stamp(x - 8, y - 2, [
        '.....KK.',
        '.....Ee.',
        '........',
        'K.......',
        '.MMMMMM.',
        '..WbWbW.'
      ], P);
    });
  },
  crownAt: function (P) { return [P.head[0] + 1, P.head[1] - 4, 3.8]; }
});

/* ------------------------------------------------------------------ 골렘 */
body({
  key: 'golem', name: '골렘', size: 'L', order: 16, box: [66, 64],
  hipY: 11, hipW: 3.6, thigh: 5.2, shin: 5.6, legR: [3.2, 2.9, 2.8], foot: 'none', legMat: [M.STONE, M.STONE, M.STONE],
  torsoH: 11.4, shW: 8, upper: 5.6, fore: 5.6, armR: [3, 3.1, 3.4], hand: 'fist', armMat: [M.STONE, M.STONE, M.STONE], armReach: 10.6,
  headDX: -1.4, headDY: 3.6, headR: 3.6, lean: .12, stride: 2.4, lift: 1.4, bob: 1,
  colors: { stone: '#86808c', skin: '#86808c' }, tintScale: .7, glowGear: 1,
  gear: { weapons: ['none', 'hammer', 'club', 'none'], shields: ['none'], shoulders: ['none'] }, noShield: 1, noShoulder: 1,
  legTex: function (u, v, sh, X, Y) { return (floor(u) % 4 === 0) ? sh - 1 : hash2(X >> 1, Y >> 1, 41) < .1 ? sh - 1 : sh; },
  armTex: function (u, v, sh, X, Y) { return (floor(u) % 4 === 0) ? sh - 1 : hash2(X >> 1, Y >> 1, 42) < .1 ? sh - 1 : sh; },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip, c = mid(hp, nk, .5);
    r.poly([nk[0] - 7.4 * s, nk[1] - .6 * s, nk[0] + 7.4 * s, nk[1] - .2 * s, hp[0] + 5.4 * s, hp[1] - 2 * s, hp[0] - 5.4 * s, hp[1] - 2.4 * s], M.STONE, { n: [-.3, -.4, .85], bevel: 1, tex: function (u, v, sh, X, Y) { return hash2(X >> 1, Y >> 1, 43) < .12 ? sh - 1 : sh; } });
    r.poly([hp[0] - 5 * s, hp[1] - 3 * s, hp[0] + 5 * s, hp[1] - 2.6 * s, hp[0] + 4 * s, hp[1] + 1 * s, hp[0] - 4 * s, hp[1] + .8 * s], M.STONE, { n: [-.2, .2, .9], bevel: 1 });
    r.line(round(nk[0] - 6 * s), round(lerp(nk[1], hp[1], .45)), round(nk[0] + 5 * s), round(lerp(nk[1], hp[1], .5)), M.STONE, 1, { only: 1 });
    r.ell(c[0] - .6 * s, c[1] - 1 * s, 2.2 * s, 2.2 * s, M.GLOW, { flat: .5, tex: function (u, v, sh) { return u * u + v * v < 1.5 ? 7 : sh + 1; } });
    r.line(round(c[0] - 4 * s), round(c[1] - 1 * s), round(c[0] - 2.4 * s), round(c[1] - 1 * s), M.GLOW, 4, { only: 1 });
    r.line(round(c[0] + 1.2 * s), round(c[1] - 1 * s), round(c[0] + 3.6 * s), round(c[1] - 2 * s), M.GLOW, 4, { only: 1 });
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      r.poly([x - 4 * k, y - 3.6 * k, x + 4 * k, y - 4 * k, x + 4.4 * k, y + 3 * k, x - 4.2 * k, y + 3.4 * k], M.STONE, { n: [-.3, -.4, .85], bevel: 1 });
      r.stamp(x - 4, y - 1, ['KKKKKK', 'EEK.eE', '......', '.oooo.'], P);
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 4, 4]; }
});

/* ------------------------------------------------------------------ 늑대인간 */
body({
  key: 'werewolf', name: '늑대인간', size: 'L', order: 17, box: [62, 62],
  hipY: 12.4, hipW: 2.8, thigh: 6, shin: 6.4, legR: [2.6, 1.9, 1.5], foot: 'claw', digi: true, legMat: [19, 19, 19],
  torsoH: 10.4, shW: 5.8, upper: 5.4, fore: 5.4, armR: [2.2, 1.9, 1.6], hand: 'claw', armMat: [19, 19, 19], armReach: 10.2,
  headDX: -2.4, headDY: 4.6, headR: 4.4, lean: .26, stride: 3.4,
  colors: { fur: '#6b6470', skin: '#6b6470', skin2: '#b8aca0', cloth: '#3a3e5a', flesh: '#8a2c36' }, tintScale: .3, hairTint: .3,
  gear: { weapons: ['none', 'none', 'axe', 'scimitar', 'dagger'], shields: ['none'], shoulders: ['none', 'leather', 'spiked'] }, noShield: 1,
  legTex: function (u, v, sh, X, Y) { return hash2(X, Y >> 1, 51) < .25 ? sh - 1 : sh; },
  armTex: function (u, v, sh, X, Y) { return hash2(X, Y >> 1, 52) < .25 ? sh - 1 : sh; },
  back: function (r, P, C) { var s = P.sc, hp = P.hip; tail(r, P, hp[0] + 2 * s, hp[1] - 1 * s, 9 * s, .6, 2.2 * s, 1 * s, 19, null, s); },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 5.6, 4, 19, { hi: .86, tex: function (u, v, sh, X, Y) { return hash2(X, Y >> 1, 53) < .22 ? sh - 1 : sh; } });
    r.ell(nk[0] - 1 * s, nk[1] + 3 * s, 3.4 * s, 3.6 * s, M.SKIN2, { tex: function (u, v, sh, X, Y) { return hash2(X, Y >> 1, 54) < .25 ? sh - 1 : sh; } });
    furClump(r, nk[0] + 1 * s, nk[1] + .6 * s, 5.4 * s, 2.8 * s, 19, 55);
    r.poly([hp[0] - 4.4 * s, hp[1] - 2.2 * s, hp[0] + 4.4 * s, hp[1] - 1.8 * s, hp[0] + 4 * s, hp[1] + 2.6 * s, hp[0] + 1 * s, hp[1] + 1.4 * s, hp[0] - 1 * s, hp[1] + 3 * s, hp[0] - 4.2 * s, hp[1] + 2 * s], M.CLOTH, { n: [-.2, -.2, .9], bevel: 1 });
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      r.poly([x + 1 * k, y - 3 * k, x + 2.4 * k, y - 9 * k, x + 4.4 * k, y - 2.4 * k], 19, { n: [.2, -.5, .8], bevel: 1 });
      r.poly([x - 2 * k, y - 3.2 * k, x - 2 * k, y - 8.4 * k, x + .4 * k, y - 3.6 * k], 19, { n: [-.3, -.5, .8], bevel: 1 });
      r.line(round(x + 2.4 * k), round(y - 7 * k), round(x + 2.8 * k), round(y - 4 * k), M.FLESH, 3, { only: 1 });
    });
    r.part(function () {
      furClump(r, x + .8 * k, y - .4 * k, 4.6 * k, 4.4 * k, 19, 56, { hi: .84 });
      r.cap(x - 1.6 * k, y + .6 * k, x - 7.6 * k, y + 2 * k, 2.6 * k, 1.5 * k, 19, { hi: .8 });
      r.stamp(x - 9, y - 2, [
        '......KK.',
        '......Ee.',
        '.........',
        'n........',
        '.MMMMMM..',
        '.WrWrWr..',
        '..2222...'
      ], P);
    });
  },
  crownAt: function (P) { return [P.head[0] + .6, P.head[1] - 4.6, 4.2]; }
});

/* ------------------------------------------------------------------ 암흑 기사 */
body({
  key: 'darkknight', name: '암흑 기사', size: 'M', order: 18, box: [58, 60],
  hipY: 11.8, hipW: 2.6, thigh: 5.6, shin: 5.8, legR: [2.1, 1.8, 1.7], foot: 'greave', legMat: [M.METAL, M.METAL, M.METAL], kneePad: M.METAL,
  torsoH: 10, shW: 5.4, upper: 4.9, fore: 4.8, armR: [1.9, 1.7, 1.6], hand: 'gauntlet', armMat: [M.METAL, M.METAL, M.METAL], armReach: 9.4,
  headDX: -.8, headDY: 5.4, headR: 4.2, lean: .06, stride: 2.8, padScale: 1.15,
  colors: { metal: '#434858', cloth: '#5a1a24', trim: '#b89048', dark: '#16141c', gold: '#c8963c' }, glowGear: 1,
  gear: { weapons: ['sword', 'greatsword', 'mace', 'flail', 'axe', 'spear'], shields: ['kite', 'tower', 'spiked', 'none'], shoulders: ['iron', 'spiked', 'iron'] },
  back: function (r, P, C) {
    var s = P.sc, nk = P.neck, sway = P.anim === 'walk' ? sin(TAU * P.ph) * 1.4 * s : P.anim === 'attack' ? 1.8 * s : 0;
    r.poly([nk[0] - 3 * s, nk[1] + 1 * s, nk[0] + 4.6 * s, nk[1] + 1 * s, nk[0] + 9 * s + sway, -2 * s, nk[0] + 5.6 * s + sway, -1 * s, nk[0] + 3 * s + sway * .6, -2.6 * s, nk[0] - 1 * s, -1.4 * s], M.CLOTH, { n: [.2, -.1, .9], grad: [1, 0, 1.2], tex: function (u, v, sh, X) { return X % 4 === 0 ? sh - 1 : sh; } });
  },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    r.poly([nk[0] - 4.8 * s, nk[1] + .4 * s, nk[0] + 4.8 * s, nk[1] + .6 * s, hp[0] + 4 * s, hp[1] - 2.6 * s, hp[0], hp[1] - 1.2 * s, hp[0] - 4 * s, hp[1] - 2.8 * s], M.METAL, { n: [-.3, -.45, .85], bevel: 1, spec: .95 });
    r.line(round(nk[0] - .2 * s), round(nk[1] + 1.4 * s), round(hp[0]), round(hp[1] - 2 * s), M.METAL, 6, { only: 1 });
    r.line(round(nk[0] - 4 * s), round(nk[1] + 4 * s), round(nk[0] + 4 * s), round(nk[1] + 4.2 * s), M.METAL, 2, { only: 1 });
    r.poly([hp[0] - 4.4 * s, hp[1] - 2.8 * s, hp[0] + 4.4 * s, hp[1] - 2.4 * s, hp[0] + 4.8 * s, hp[1] + 2.6 * s, hp[0] - 4.8 * s, hp[1] + 2.2 * s], M.METAL, { n: [-.2, -.1, .95], bevel: 1, tex: function (u, v, sh, X, Y) { return (Y - round(hp[1])) % 3 === 0 ? sh - 2 : sh; } });
    r.put(round(nk[0] - .4 * s), round(nk[1] + 3 * s), M.GLOW, 6);
    beltAt(r, P, 4.6, M.DARK, true);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { horn(r, x + 2.4 * k, y - 3.4 * k, -.5, 7 * k, -1.4, 1.5 * k, M.DARK); horn(r, x - 2.4 * k, y - 3.4 * k, -2.6, 6.4 * k, 1.3, 1.4 * k, M.DARK); });
    r.part(function () {
      r.ell(x, y - .4 * k, 4.4 * k, 4.6 * k, M.METAL, { spec: .9, hi: .6 });
      r.poly([x - 4.6 * k, y + .6 * k, x + 3.8 * k, y + .6 * k, x + 3.4 * k, y + 4.6 * k, x - 4 * k, y + 4.2 * k], M.METAL, { n: [-.3, 0, .95], bevel: 1 });
      r.stamp(x - 5, y - 1, ['KKKKKKKK', 'KEOGGOeK', 'KKKKKKKK', '...K....', '...K....'], P, { shutTo: [M.OUT, 0] });
      r.cap(x + .2 * k, y - 5 * k, x + 2.4 * k, y - 7.6 * k, 1 * k, .6 * k, M.CLOTH);
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 4.6, 4.2]; }
});

/* ------------------------------------------------------------------ 광신도 */
body({
  key: 'cultist', name: '광신도', size: 'M', order: 19, box: [54, 56],
  hipY: 11, hipW: 2, thigh: 5.4, shin: 5.4, legR: [1.6, 1.3, 1.2], foot: 'boot', legMat: [M.DARK, M.DARK, M.LEATHER], stride: 2.4, lift: 1.4,
  torsoH: 9.6, shW: 4.2, upper: 4.6, fore: 4.6, armR: [1.6, 1.4, 1.2], armMat: [M.CLOTH, M.CLOTH, M.SKIN], armReach: 9,
  headDX: -1, headDY: 5.2, headR: 4, lean: .12,
  colors: { skin: '#c8a888', cloth: '#5a1c24', trim: '#d8b060', bone: '#ece6d8', dark: '#1c1418' }, tintScale: .2, glowGear: 1,
  gear: { weapons: ['dagger', 'scythe', 'staff', 'cleaver', 'dagger'], shields: ['none'], shoulders: ['none', 'bone'] }, noShield: 1,
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    robe(r, P, 4.2, 5.6, M.CLOTH, false);
    trunk(r, P, 4.2, 3.8, M.CLOTH, { hi: .85, tex: function (u, v, sh, X) { return X % 4 === 1 ? sh - 1 : sh; } });
    r.line(round(nk[0] - 3 * s), round(nk[1] + 1 * s), round(hp[0] + 3 * s), round(hp[1] - 1 * s), M.TRIM, 5);
    r.line(round(nk[0] - 3 * s), round(nk[1] + 2 * s), round(hp[0] + 3 * s), round(hp[1]), M.TRIM, 3);
    beltAt(r, P, 4, M.DARK, false);
    r.cap(hp[0] - 2 * s, hp[1] - .6 * s, hp[0] - 2.4 * s, hp[1] + 4 * s, .7 * s, .5 * s, M.TRIM);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { r.ell(x + 1 * k, y + .4 * k, 5.4 * k, 5.6 * k, M.CLOTH, { bias: -.14 }); r.poly([x + 1 * k, y + 2 * k, x + 7 * k, y + 1 * k, x + 6.6 * k, y + 7 * k, x, y + 6 * k], M.CLOTH, { n: [.3, -.1, .9], bevel: 1 }); });
    r.part(function () {
      r.ell(x - .8 * k, y + .4 * k, 3.4 * k, 4 * k, M.BONE, { hi: .8 });
      r.stamp(x - 4, y - 1, ['KK.KK', 'Ee.eE', '..m..', '..m..', '.KKK.'], P, { legend: { m: [M.FLESH, 3] } });
    });
    r.part(function () { r.ell(x + 1.2 * k, y - 1.6 * k, 5.4 * k, 4.8 * k, M.CLOTH, { hi: .82, tex: function (u, v, sh) { return (v > -1.8 * k && u < 2.4 * k) ? -1 : sh; } }); r.cap(x + 3.6 * k, y - 5 * k, x + 7.4 * k, y - 7 * k, 1.6 * k, .5 * k, M.CLOTH); });
  },
  crownAt: function (P) { return [P.head[0] + 1, P.head[1] - 5.4, 4.2]; }
});

/* ------------------------------------------------------------------ 오우거 */
body({
  key: 'ogre', name: '오우거', size: 'XL', order: 20, box: [70, 70],
  hipY: 12.4, hipW: 4.2, thigh: 6, shin: 6.2, legR: [3.6, 3, 2.6], foot: 'bare',
  torsoH: 12, shW: 8.4, upper: 6, fore: 6.2, armR: [3.2, 2.8, 2.5], hand: 'fist', armReach: 11.4, headDX: -2.4, headDY: 3.6, headR: 4, lean: .14, stride: 2.8, lift: 1.6, bob: 1.4,
  colors: { skin: '#b08a5c', skin2: '#d8b48a', fur: '#6a5040', cloth: '#5a4a3a', bone: '#ece0c0' }, tintScale: .45, wScale: 1.3,
  gear: { weapons: ['club', 'hammer', 'boneclub', 'cleaver', 'axe'], shields: ['none'], shoulders: ['none', 'fur', 'bone', 'iron'] }, noShield: 1,
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip, c = mid(hp, nk, .45);
    r.ell(c[0] + .4 * s, c[1] - 1.6 * s, 8.2 * s, 6.6 * s, M.SKIN, { hi: .88 });
    r.ell(c[0] - 1 * s, c[1] + 2.6 * s, 7.4 * s, 5.6 * s, M.SKIN, { bias: .04 });
    r.ell(c[0] - 2 * s, c[1] + 2.8 * s, 4.4 * s, 3.6 * s, M.SKIN2, { hi: .8 });
    r.put(round(c[0] - 2.4 * s), round(c[1] + 3 * s), M.SKIN, 1);
    r.poly([hp[0] - 6 * s, hp[1] - 2 * s, hp[0] + 6 * s, hp[1] - 1.6 * s, hp[0] + 5 * s, hp[1] + 3 * s, hp[0] - 5.6 * s, hp[1] + 2.8 * s], 19, { n: [-.2, -.2, .9], tex: function (u, v, sh, X, Y) { return hash2(X, Y, 61) < .3 ? sh - 1 : sh; } });
    beltAt(r, P, 6, M.LEATHER, true);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { horn(r, x - .4 * k, y - 3.4 * k, -1.7, 5 * k, .5, 1.5 * k, M.BONE); });
    r.part(function () {
      r.ell(x, y - .4 * k, 4.2 * k, 4 * k, M.SKIN, { hi: .84 });
      r.ell(x - 1.2 * k, y + 2 * k, 4 * k, 2.6 * k, M.SKIN);
      r.stamp(x - 5, y - 2, ['KK.KK.', '.E..e.', '......', '.2....', 'W.MMMW', 'w2222w'], P);
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 4, 3.8]; }
});

/* ------------------------------------------------------------------ 좀비 */
body({
  key: 'zombie', name: '좀비', size: 'M', order: 21, box: [54, 56],
  hipY: 10.8, hipW: 2.4, thigh: 5.4, shin: 5.4, legR: [1.9, 1.5, 1.3], foot: 'boot', legMat: [M.CLOTH, M.CLOTH, M.LEATHER], stride: 2, lift: 1.1, bob: 1,
  torsoH: 9.4, shW: 4.6, upper: 4.8, fore: 4.8, armR: [1.5, 1.3, 1.2], hand: 'claw', armReach: 9.4, headDX: -1.6, headDY: 4.8, headR: 4.2, lean: .26,
  colors: { skin: '#80a074', skin2: '#c0a090', cloth: '#4a5a6a', flesh: '#8a2c36', bone: '#ddd2b6' }, tintScale: .45,
  carry: 'claw',
  gear: { weapons: ['none', 'cleaver', 'club', 'dagger', 'none'], shields: ['none'], shoulders: ['none'] }, noShield: 1, noShoulder: 1,
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 4.4, 3.6, M.SKIN, { hi: .86 });
    r.poly([nk[0] - 4.2 * s, nk[1] + .6 * s, nk[0] + 4.4 * s, nk[1] + .8 * s, hp[0] + 4 * s, hp[1] - 1 * s, hp[0] + 1 * s, hp[1] - 3 * s, hp[0] - 1.6 * s, hp[1] - .6 * s, hp[0] - 4 * s, hp[1] - 1.4 * s], M.CLOTH, { n: [-.2, -.3, .9], bevel: 1, tex: function (u, v, sh, X, Y) { return hash2(X, Y, 71) < .12 ? -1 : hash2(X, Y, 72) < .2 ? sh - 1 : sh; } });
    var c = mid(hp, nk, .55);
    r.ell(c[0] - 1.6 * s, c[1], 1.8 * s, 2 * s, M.FLESH, { bias: -.1 });
    r.line(round(c[0] - 2.6 * s), round(c[1] - .6 * s), round(c[0] - .8 * s), round(c[1] - .6 * s), M.BONE, 6);
    r.line(round(c[0] - 2.6 * s), round(c[1] + .8 * s), round(c[0] - .8 * s), round(c[1] + .8 * s), M.BONE, 5);
    beltAt(r, P, 4.2, M.LEATHER, false);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      r.ell(x, y - .4 * k, 4.4 * k, 4.4 * k, M.SKIN, { hi: .84 });
      r.ell(x - 1.2 * k, y + 2 * k, 3.4 * k, 2.6 * k, M.SKIN);
      r.stamp(x - 5, y - 3, ['.....H', 'K..KHH', 'Ee.gK.', '......', '2.....', 'MMMMK.', '.WMW..'], P);
      r.put(x + 2, y - 4, M.FLESH, 2);
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 4.4, 4.2]; }
});

/* ------------------------------------------------------------------ 미라 */
function wrapTex(u, v, sh, X, Y) { return (Y % 3 === 0) ? sh - 1 : ((X + Y * 2) % 7 === 0 ? sh + 1 : sh); }
body({
  key: 'mummy', name: '미라', size: 'M', order: 22, box: [54, 58],
  hipY: 11.4, hipW: 2.4, thigh: 5.6, shin: 5.6, legR: [1.8, 1.5, 1.3], foot: 'bare', legTex: wrapTex, armTex: wrapTex,
  torsoH: 9.6, shW: 4.6, upper: 4.8, fore: 4.6, armR: [1.5, 1.35, 1.25], hand: 'fist', armReach: 9.2, headDX: -1, headDY: 5.4, headR: 4.2, lean: .08, stride: 2.2, lift: 1.2,
  colors: { skin: '#d6c8a0', skin2: '#8a6a4a', gold: '#e0b040', cloth: '#2a4a7a', gem: '#40a0ff' }, tintScale: .25, glowGear: 1,
  carry: 'claw',
  gear: { weapons: ['none', 'scythe', 'staff', 'spear', 'none'], shields: ['none'], shoulders: ['none'] }, noShield: 1, noShoulder: 1,
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 4.4, 3.8, M.SKIN, { hi: .86, tex: wrapTex });
    r.ell(nk[0] - .4 * s, nk[1] + 1.4 * s, 4.6 * s, 2 * s, M.GOLD, { cut: [0, -1, .2 * s], spec: .9 });
    r.poly([nk[0] - 3.6 * s, nk[1] + 1.6 * s, nk[0] + 3.6 * s, nk[1] + 1.8 * s, nk[0] + 2 * s, nk[1] + 3.2 * s, nk[0] - 2 * s, nk[1] + 3 * s], M.CLOTH, { n: [-.2, -.2, .9] });
    r.put(round(nk[0] - .2 * s), round(nk[1] + 2.4 * s), M.GEM, 6);
    r.poly([hp[0] - 2.6 * s, hp[1] - 1.6 * s, hp[0] + 2.6 * s, hp[1] - 1.4 * s, hp[0] + 1.2 * s, hp[1] + 4 * s, hp[0] - 1.2 * s, hp[1] + 4 * s], M.CLOTH, { n: [-.2, -.2, .9], tex: function (u, v, sh, X, Y) { return Y % 3 === 0 ? 6 : sh; } });
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      r.ell(x, y - .2 * k, 4.4 * k, 4.6 * k, M.SKIN, { hi: .84, tex: wrapTex });
      r.stamp(x - 5, y - 2, ['nnnnnn.', 'nEgnEn.', 'nnnnnn.'], P);
      r.cap(x + 2 * k, y + 3 * k, x + 5 * k, y + 7 * k, .8 * k, .5 * k, M.SKIN);
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 4.6, 4.2]; }
});

/* ------------------------------------------------------------------ 포자 괴인 */
body({
  key: 'sporefiend', name: '포자 괴인', size: 'S', order: 24, box: [52, 50],
  hipY: 8.4, hipW: 2.4, thigh: 4.2, shin: 4.2, legR: [2, 1.8, 1.7], foot: 'bare', legMat: [M.SKIN, M.SKIN, M.SKIN],
  torsoH: 7.4, shW: 4.4, upper: 4, fore: 4, armR: [1.5, 1.35, 1.25], hand: 'fist', armReach: 7.4, headDX: -.6, headDY: 5.6, headR: 4, lean: .04, stride: 2.2, lift: 1.6, bob: 1.4,
  colors: { skin: '#d8ceb4', skin2: '#b03a34', cloth: '#5a4a3a', white: '#f4f0e8' }, tintScale: .2,
  gear: { weapons: ['club', 'staff', 'spear', 'dagger', 'boneclub'], shields: ['none', 'round'], shoulders: ['none', 'leather'] },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 4.4, 4, M.SKIN, { hi: .86, tex: function (u, v, sh, X) { return X % 3 === 0 ? sh - 1 : sh; } });
    r.ell(nk[0], nk[1] + 1 * s, 4.6 * s, 1.6 * s, M.SKIN, { tex: function (u, v, sh, X) { return X % 2 ? sh - 1 : sh + 1; } });
    beltAt(r, P, 4, M.LEATHER, false);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      r.ell(x - .4 * k, y + 1.4 * k, 3.6 * k, 3.4 * k, M.SKIN, { hi: .84 });
      r.stamp(x - 4, y + 1, ['Ee.eE', '.....', '.MMM.'], P);
    });
    r.part(function () {
      r.ell(x, y - 2.6 * k, 8.4 * k, 5 * k, M.SKIN2, { hi: .82, cut: [0, 1, 1.4 * k] });
      var spots = [[-4.6, -3.4, 1.4], [-.6, -5.4, 1.6], [3.6, -3.6, 1.3], [5.6, -1.4, .9], [-6.6, -1, .9]];
      for (var i = 0; i < spots.length; i++) r.ell(x + spots[i][0] * k, y + spots[i][1] * k, spots[i][2] * k, spots[i][2] * .9 * k, M.WHITE, { hi: .7 });
      r.line(round(x - 7.4 * k), round(y - 1.4 * k), round(x + 7.6 * k), round(y - 1.4 * k), M.SKIN2, 1, { only: 1 });
    });
  },
  crownAt: function (P) { return [P.head[0], P.head[1] - 7, 4.6]; }
});

/* ---- 63-bodies-d.js ---- */
/* ==========================================================================
 * 63-bodies-d : 지옥견(4발) · 거미 괴수(8발) · 하피 · 박쥐 악마(비행)
 * ========================================================================== */
/* ---------- 4발 리그 ---------- */
function poseQuad(B, anim, f) {
  var n = ANIMS[anim] || 1, ph = f / n, s = B.sc, P = { anim: anim, f: f, n: n, ph: ph, sc: s, eyes: 'open', alpha: 255 };
  var bx = 0, by = 0, pitch = 0, headDrop = 0, jaw = 0, stride = B.stride, lift = B.lift, smear = null, crouch = 0;
  var feet = [], i;
  var legX = [-B.chestX, -B.chestX, B.hipX, B.hipX]; /* 0 앞먼 1 앞가까운 2 뒤먼 3 뒤가까운 */
  var phase = [0, .5, .5, 0];
  for (i = 0; i < 4; i++) feet.push([legX[i] + (i % 2 ? .8 : -.8) * s, 0]);
  if (anim === 'walk') {
    for (i = 0; i < 4; i++) {
      var q = (ph + phase[i]) % 1;
      if (q < .5) feet[i][0] += lerp(-stride, stride, q / .5);
      else { var u = (q - .5) / .5; feet[i][0] += lerp(stride, -stride, u); feet[i][1] = -lift * sin(PI * u); }
    }
    by = -round(abs(sin(TAU * ph)) * 1); pitch = sin(TAU * ph) * .03; jaw = .15;
  } else if (anim === 'idle') { by = f >= 2 ? 1 : 0; jaw = f % 2 ? .25 : .1; headDrop = f >= 2 ? 1 : 0; }
  else if (anim === 'attack') {
    var K = [[3, 1, .1, 2, .1], [4, 2, .14, 3, .2], [-5, -1, -.12, -1, 1], [-8, 0, -.05, 0, .1], [-4, 0, 0, 1, .4], [-1, 0, 0, 0, .2]][f];
    bx = K[0] * s; by = K[1]; pitch = K[2]; headDrop = K[3]; jaw = K[4];
    feet[0][0] += f >= 2 && f <= 4 ? -4 * s : 0; feet[1][0] += f >= 2 && f <= 4 ? -3 * s : 0;
    if (f === 2 || f === 3) smear = { bite: 1 };
    if (f <= 1) P.eyes = 'glare';
  } else if (anim === 'block') { crouch = 2 + f; pitch = .1; headDrop = 2; jaw = .6; bx = 1 * s; P.eyes = 'glare'; }
  else if (anim === 'hurt') { bx = (f ? 1 : 3) * s; pitch = -.15; headDrop = -2; jaw = .5; P.eyes = 'shut'; }
  else if (anim === 'die') { bx = (1 + f) * s; crouch = [1, 3, 6, 8][f] * s; pitch = -.1 - f * .05; jaw = .7; P.eyes = 'shut'; P.alpha = [255, 255, 220, 150][f]; }
  P.bx = bx; P.by = by + crouch; P.pitch = pitch; P.jaw = jaw; P.smear = smear;
  var by2 = P.by;
  P.chest = [bx - B.chestX, -B.bodyY + by2 + pitch * B.chestX];
  P.rump = [bx + B.hipX, -B.bodyY + by2 - pitch * B.hipX];
  P.head = [P.chest[0] - B.neckX, P.chest[1] - B.neckY + headDrop * s];
  P.legs = [];
  for (i = 0; i < 4; i++) {
    var front = i < 2, root = front ? [P.chest[0] + (i % 2 ? .6 : -.6) * s, P.chest[1] + 1.2 * s] : [P.rump[0] + (i % 2 ? .6 : -.6) * s, P.rump[1] + 1 * s];
    var ft = [feet[i][0] + bx * (front ? .6 : .3), feet[i][1] - B.ankleH];
    var r2 = legIK(root[0], root[1], ft[0], ft[1], B.thigh, B.shin, !front);
    P.legs.push({ hip: root, knee: [r2.jx, r2.jy], ankle: [r2.ex, r2.ey], front: front, near: i % 2 === 1 });
  }
  return P;
}
function renderQuad(B, G, el, elite, anim, f, variant) {
  var ws = workSize(B), r = new Raster(ws[0], ws[1]);
  r.ox = ws[2]; r.oy = ws[3];
  var P = poseQuad(B, anim, f), C = { B: B, G: G, el: el, elite: elite, P: P, anim: anim, f: f, variant: variant | 0, glowGear: elite };
  B.drawQuad(r, P, C);
  finishSprite(r, P, C);
  return { r: r, P: P };
}

/* ------------------------------------------------------------------ 지옥견 */
body({
  key: 'hellhound', name: '지옥견', size: 'M', order: 6, rig: 'quad', box: [72, 48], render: renderQuad, noWeapon: 1, shadowW: 26,
  chestX: 6.4, hipX: 6.6, bodyY: 12.4, neckX: 5.4, neckY: 5, thigh: 6.2, shin: 6.6, ankleH: 1.2, stride: 2.8, lift: 2, hipY: 11, torsoH: 8, headDY: 4, headR: 4, upper: 4, fore: 4, armReach: 6,
  colors: { skin: '#3a2a2e', skin2: '#6a3a34', bone: '#e6dcc4', metal: '#6a6e7a', flesh: '#a8303a' }, tintScale: .35,
  gear: { weapons: ['none'], shields: ['none', 'round', 'spiked', 'tower'], shoulders: ['none', 'bone', 'spiked'] },
  drawQuad: function (r, P, C) {
    var B = C.B, s = P.sc, ch = P.chest, ru = P.rump, hd = P.head, G = C.G, i;
    function leg(L) {
      r.part(function () {
        var o = limbOpt(L.near);
        r.cap(L.hip[0], L.hip[1], L.knee[0], L.knee[1], 2.1 * s, 1.4 * s, M.SKIN, o);
        r.cap(L.knee[0], L.knee[1], L.ankle[0], L.ankle[1], 1.4 * s, 1.1 * s, M.SKIN, o);
        r.ell(L.ankle[0] - .9 * s, L.ankle[1] + .7 * s, 1.8 * s, 1 * s, M.SKIN, o);
        r.put(round(L.ankle[0] - 2.6 * s), round(L.ankle[1] + 1.2 * s), M.BONE, 6);
      });
    }
    r.part(function () { tail(r, P, ru[0] + 3 * s, ru[1] - 1.4 * s, 9 * s, -1.4, 1.5 * s, .5 * s, M.SKIN, C.el ? 'flame' : 'spike', s); });
    leg(P.legs[0]); leg(P.legs[2]);
    r.part(function () {
      r.ell(ru[0], ru[1], 5.4 * s, 4.4 * s, M.SKIN, { hi: .86 });
      r.ell(lerp(ch[0], ru[0], .5), lerp(ch[1], ru[1], .5) + .6 * s, 6 * s, 3.6 * s, M.SKIN, { hi: .86 });
      r.ell(ch[0], ch[1] - .4 * s, 5.6 * s, 5 * s, M.SKIN, { hi: .86 });
      r.ell(ch[0] - 1 * s, ch[1] + 1.6 * s, 3.6 * s, 3 * s, M.SKIN2);
      if (G.shield === 'round' || G.shield === 'spiked') { r.ell(ch[0] - 2.6 * s, ch[1] - 2.4 * s, 2.4 * s, 3.2 * s, M.LEATHER, { cut: [1, 0, 1 * s] }); if (G.shield === 'spiked') spikesAlong(r, [ch[0] - 4.4 * s, ch[1] - 3 * s, ch[0] - 4 * s, ch[1] - .6 * s], 2 * s, .8 * s, M.METAL, PI); }
      if (G.shield === 'tower') { r.poly([ch[0] - 3 * s, ch[1] - 4.6 * s, ru[0] + 2 * s, ru[1] - 4.4 * s, ru[0] + 3 * s, ru[1] - 1 * s, ch[0] - 2 * s, ch[1] - 1 * s], M.METAL, { n: [-.2, -.6, .8], bevel: 1, spec: .95 }); }
    });
    r.part(function () {
      var mane = [], n = 6;
      for (i = 0; i < n; i++) { var t = i / (n - 1); mane.push(lerp(hd[0] + 3 * s, ru[0] - 1 * s, t), lerp(hd[1] - 1 * s, ru[1] - 4.2 * s, t) - sin(t * PI) * 1.6 * s); }
      if (G.shoulder === 'bone' || G.shoulder === 'spiked') spikesAlong(r, mane, 4 * s, 1.1 * s, G.shoulder === 'bone' ? M.BONE : M.METAL, -1.9);
      else for (i = 0; i < n; i++) r.cap(mane[i * 2], mane[i * 2 + 1], mane[i * 2] + 1.8 * s, mane[i * 2 + 1] - (3.2 + (i + P.f) % 2) * s, 1.3 * s, .4 * s, C.el ? M.GLOW : M.HAIR, { flat: .5 });
    }, { noLine: 1 });
    r.part(function () {
      var j = P.jaw * 2.6 * s;
      r.ell(hd[0] + 1 * s, hd[1] - .4 * s, 4.2 * s, 3.8 * s, M.SKIN, { hi: .84 });
      r.cap(hd[0] - 1 * s, hd[1] + .4 * s, hd[0] - 7.4 * s, hd[1] + .6 * s, 2.2 * s, 1.6 * s, M.SKIN, { hi: .84 });
      r.cap(hd[0] - 1 * s, hd[1] + 2 * s, hd[0] - 6.4 * s, hd[1] + 2.4 * s + j, 1.4 * s, 1 * s, M.SKIN, { bias: -.08 });
      var x = round(hd[0]), y = round(hd[1]);
      r.stamp(x - 2, y - 2, ['KK.', 'Ee.'], P);
      r.put(round(hd[0] - 7.6 * s), round(hd[1] - .4 * s), M.OUT, 0);
      for (var k = 0; k < 3; k++) { r.put(round(hd[0] - (2.4 + k * 1.6) * s), round(hd[1] + 1.8 * s), M.BONE, 7); r.put(round(hd[0] - (3 + k * 1.6) * s), round(hd[1] + 1.8 * s + j * .6), M.BONE, 5); }
      if (j > 1) r.line(round(hd[0] - 6 * s), round(hd[1] + 2 * s + j * .5), round(hd[0] - 2 * s), round(hd[1] + 2 * s + j * .4), M.FLESH, 2);
      horn(r, hd[0] + 2.4 * s, hd[1] - 2.4 * s, -.6, 5 * s, .9, 1.2 * s, M.BONE);
    });
    leg(P.legs[1]); leg(P.legs[3]);
  },
  head: function () { }, torso: function () { }
});

/* ------------------------------------------------------------------ 거미 괴수 */
function poseSpider(B, anim, f) {
  var n = ANIMS[anim] || 1, ph = f / n, s = B.sc, P = { anim: anim, f: f, n: n, ph: ph, sc: s, eyes: 'open', alpha: 255 };
  var bx = 0, by = 0, rear = 0, fang = 0, crouch = 0, i;
  if (anim === 'walk') by = -round(abs(sin(TAU * ph * 2)) * .8);
  else if (anim === 'idle') by = f >= 2 ? 1 : 0;
  else if (anim === 'attack') { var K = [[2, 0, .4, 0], [3, -1, .9, .2], [-3, 0, .3, 1], [-5, 1, 0, 1], [-2, 0, .1, .4], [0, 0, 0, 0]][f]; bx = K[0] * s; by = K[1]; rear = K[2]; fang = K[3]; P.smear = f === 2 || f === 3 ? { bite: 1 } : null; }
  else if (anim === 'block') { rear = .7; crouch = 1 + f; P.eyes = 'glare'; }
  else if (anim === 'hurt') { bx = (f ? 1 : 3) * s; rear = .3; P.eyes = 'shut'; }
  else if (anim === 'die') { crouch = [1, 3, 5, 7][f] * s; P.alpha = [255, 255, 210, 140][f]; P.eyes = 'shut'; }
  P.bx = bx; P.by = by + crouch; P.rear = rear; P.fang = fang;
  P.thorax = [bx - 4 * s, -B.bodyY + P.by - rear * 3 * s];
  P.abdomen = [bx + 6 * s, -B.bodyY - 2 * s + P.by + rear * 1.5 * s];
  P.head = [P.thorax[0] - 4 * s, P.thorax[1] - .4 * s - rear * 1.6 * s];
  P.legs = [];
  for (i = 0; i < 8; i++) {
    var side = i % 2, k = i >> 1, near = side === 1;
    var root = [P.thorax[0] + (k - 1.5) * 1.3 * s, P.thorax[1] + .6 * s];
    var baseX = (-9 + k * 5.6) * s + (near ? 1 * s : -1 * s), q = (ph + ((k + side) % 2) * .5) % 1, fx = baseX, fy = 0;
    if (anim === 'walk') { if (q < .5) fx += lerp(-2.2 * s, 2.2 * s, q / .5); else { var u = (q - .5) / .5; fx += lerp(2.2 * s, -2.2 * s, u); fy = -1.8 * s * sin(PI * u); } }
    if ((anim === 'attack' || anim === 'block') && k === 0) { fx = P.thorax[0] - (anim === 'block' ? 7 : (f >= 2 && f <= 3 ? 10 : 6)) * s; fy = -(anim === 'block' ? 9 : (f <= 1 ? 12 : 4)) * s; }
    var tgt = [fx + bx * .3, fy - .6 * s];
    var kx = lerp(root[0], tgt[0], .42) + (near ? .8 : -.8) * s, ky = min(root[1], tgt[1]) - (k === 0 && (anim === 'attack' || anim === 'block') ? 2 : 4.6 + (k === 1 || k === 2 ? .8 : 0)) * s;
    P.legs.push({ hip: root, knee: [kx, ky], ankle: tgt, near: near, k: k });
  }
  return P;
}
function renderSpider(B, G, el, elite, anim, f, variant) {
  var ws = workSize(B), r = new Raster(ws[0], ws[1]);
  r.ox = ws[2]; r.oy = ws[3];
  var P = poseSpider(B, anim, f), C = { B: B, G: G, el: el, elite: elite, P: P, anim: anim, f: f, variant: variant | 0 };
  var s = P.sc, i;
  function leg(L) {
    r.part(function () {
      var o = limbOpt(L.near, { tex: function (u, v, sh) { return floor(u) % 3 === 0 ? sh - 1 : sh; } });
      r.cap(L.hip[0], L.hip[1], L.knee[0], L.knee[1], 1.2 * s, .9 * s, M.SKIN, o);
      r.cap(L.knee[0], L.knee[1], L.ankle[0], L.ankle[1], .9 * s, .4 * s, M.SKIN, o);
      r.put(round(L.knee[0]), round(L.knee[1]) - 1, M.SKIN, L.near ? 6 : 4);
    });
  }
  for (i = 0; i < 8; i += 2) leg(P.legs[i]);
  r.part(function () {
    var ab = P.abdomen, th = P.thorax;
    r.ell(ab[0], ab[1], 7.4 * s, 6.2 * s, M.SKIN, { hi: .86, tex: function (u, v, sh, X, Y) { return hash2(X, Y >> 1, 81) < .1 ? sh - 1 : sh; } });
    r.poly([ab[0] - 1.6 * s, ab[1] - 4 * s, ab[0] + 1.4 * s, ab[1] - 4 * s, ab[0] + .4 * s, ab[1] - 1.4 * s, ab[0] + 1.6 * s, ab[1] + 1.4 * s, ab[0] - 1.4 * s, ab[1] + 1.4 * s, ab[0] - .4 * s, ab[1] - 1.4 * s], C.el ? M.GLOW : M.SKIN2, { shade: C.el ? 5 : 4 });
    for (var k = 0; k < 3; k++) r.line(round(ab[0] + (2.6 + k * 1.4) * s), round(ab[1] - 5 * s + k * .6 * s), round(ab[0] + (3.4 + k * 1.4) * s), round(ab[1] + 3 * s - k), M.SKIN, 2, { only: 1 });
    r.ell(th[0], th[1], 4.4 * s, 3.4 * s, M.SKIN, { hi: .86 });
    var hd = P.head;
    r.ell(hd[0], hd[1], 2.8 * s, 2.6 * s, M.SKIN, { hi: .84 });
    var x = round(hd[0]), y = round(hd[1]);
    r.stamp(x - 3, y - 2, ['EeE.', '.Ee.', 'e...'], P);
    r.cap(hd[0] - 1.4 * s, hd[1] + 1.4 * s, hd[0] - 2.6 * s - P.fang * 1.2 * s, hd[1] + 3.6 * s, .9 * s, .4 * s, M.BONE);
    r.cap(hd[0] + .4 * s, hd[1] + 1.6 * s, hd[0] - .4 * s - P.fang * 1.2 * s, hd[1] + 4 * s, .9 * s, .4 * s, M.BONE);
    if (C.G.shoulder === 'spiked' || C.G.shoulder === 'bone') spikesAlong(r, [ab[0] - 2 * s, ab[1] - 5.4 * s, ab[0] + 2 * s, ab[1] - 5.8 * s, ab[0] + 5 * s, ab[1] - 4.4 * s], 3 * s, 1 * s, C.G.shoulder === 'bone' ? M.BONE : M.METAL, -1.6);
  });
  for (i = 1; i < 8; i += 2) leg(P.legs[i]);
  finishSprite(r, P, C);
  return { r: r, P: P };
}
body({
  key: 'spider', name: '거미 괴수', size: 'M', order: 15, rig: 'spider', box: [72, 44], render: renderSpider, noWeapon: 1, shadowW: 30,
  bodyY: 8, thigh: 6, shin: 7, hipY: 8, torsoH: 6, headDY: 3, headR: 3, upper: 4, fore: 4, armReach: 6, stride: 2.2,
  colors: { skin: '#3a3040', skin2: '#c83a3a', bone: '#e8dcc8' }, tintScale: .45,
  gear: { weapons: ['none'], shields: ['none'], shoulders: ['none', 'spiked', 'bone'] },
  head: function () { }, torso: function () { }
});

/* ---------- 비행형: 두 발 리그 + 날개, 다리는 늘어뜨림 ---------- */
function flyerBack(r, P, C, kind) {
  var s = P.sc, nk = P.neck, flap = P.flap;
  if (kind === 'bat') {
    batWing(r, nk[0] - .4 * s, nk[1] + 2 * s, 17 * s, -2.4, flap, M.SKIN2, M.SKIN, true, s);
    batWing(r, nk[0] + 2 * s, nk[1] + 2 * s, 18 * s, -.7, flap, M.SKIN2, M.SKIN, false, s);
  } else {
    featherWing(r, nk[0] - .6 * s, nk[1] + 1.6 * s, 15 * s, -2.35, flap, 19, true, s);
    featherWing(r, nk[0] + 2 * s, nk[1] + 1.6 * s, 16 * s, -.75, flap, 19, false, s);
  }
}
/* ------------------------------------------------------------------ 하피 */
body({
  key: 'harpy', name: '하피', size: 'M', order: 23, box: [64, 60], flying: 1, hover: 9,
  hipY: 10, hipW: 1.8, thigh: 4.4, shin: 4.8, legR: [1.6, 1, .9], foot: 'claw', digi: true, legMat: [19, M.SKIN2, M.SKIN2],
  torsoH: 8.4, shW: 3.8, upper: 4, fore: 4, armR: [1.3, 1.1, 1], hand: 'claw', armReach: 7.4, headDX: -1, headDY: 5, headR: 4, lean: .12,
  colors: { skin: '#d8a888', skin2: '#c8a050', fur: '#7a5a8a', hair: '#3a2050', cloth: '#5a3060' }, tintScale: .2, hairTint: .3,
  gear: { weapons: ['none', 'spear', 'dagger', 'trident'], shields: ['none'], shoulders: ['none'] }, noShield: 1, noShoulder: 1,
  back: function (r, P, C) { flyerBack(r, P, C, 'feather'); },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 3.6, 3, M.SKIN, { hi: .86 });
    r.ell(hp[0], hp[1] - 1 * s, 3.6 * s, 2.8 * s, 19, { tex: function (u, v, sh, X, Y) { return (X + Y) % 3 === 0 ? sh - 1 : sh; } });
    r.poly([nk[0] - 3.4 * s, nk[1] + 1.8 * s, nk[0] + 3.4 * s, nk[1] + 2 * s, nk[0] + 2.6 * s, nk[1] + 5 * s, nk[0] - 2.6 * s, nk[1] + 4.8 * s], M.CLOTH, { n: [-.2, -.3, .9], bevel: 1 });
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () { r.ell(x + 2 * k, y + 1 * k, 4.6 * k, 6 * k, M.HAIR, { bias: -.08 }); });
    r.part(function () {
      r.ell(x - .4 * k, y, 3.8 * k, 4.2 * k, M.SKIN, { hi: .82 });
      r.stamp(x - 4, y - 1, ['KK.KK', 'Ee.eE', '.....', '..M..'], P);
      r.ell(x + 1.4 * k, y - 3 * k, 4.4 * k, 2.6 * k, M.HAIR, { cut: [0, 1, .6 * k] });
      r.cap(x + 3 * k, y - 3 * k, x + 7 * k, y - 6 * k, 1.4 * k, .5 * k, 19);
    });
  }
});
/* ------------------------------------------------------------------ 박쥐 악마 */
body({
  key: 'batdemon', name: '박쥐 악마', size: 'S', order: 25, box: [64, 56], flying: 1, hover: 10,
  hipY: 8.6, hipW: 1.8, thigh: 3.8, shin: 4.2, legR: [1.6, 1.2, 1], foot: 'claw', digi: true,
  torsoH: 7.6, shW: 3.8, upper: 3.8, fore: 3.8, armR: [1.3, 1.1, 1], hand: 'claw', armReach: 7, headDX: -.8, headDY: 4.8, headR: 4.2, lean: .1,
  colors: { skin: '#5a3a5a', skin2: '#8a4a6a', fur: '#3a2838', flesh: '#c0304a' }, tintScale: .4,
  gear: { weapons: ['none', 'dagger', 'none'], shields: ['none'], shoulders: ['none'] }, noShield: 1, noShoulder: 1,
  back: function (r, P, C) { flyerBack(r, P, C, 'bat'); },
  torso: function (r, P, C) {
    var s = P.sc, nk = P.neck, hp = P.hip;
    trunk(r, P, 3.8, 3, 19, { hi: .86, tex: function (u, v, sh, X, Y) { return hash2(X, Y >> 1, 91) < .25 ? sh - 1 : sh; } });
    r.ell(lerp(nk[0], hp[0], .5) - .6 * s, lerp(nk[1], hp[1], .5), 2.2 * s, 3 * s, M.SKIN2);
  },
  head: function (r, P, C) {
    var s = P.sc, k = s / 1.4, x = round(P.head[0]), y = round(P.head[1]);
    r.part(function () {
      r.poly([x - 3.4 * k, y - 2 * k, x - 5.4 * k, y - 9 * k, x - .6 * k, y - 3.4 * k], M.SKIN, { n: [-.3, -.5, .8], bevel: 1 });
      r.poly([x + 1 * k, y - 3 * k, x + 4.6 * k, y - 9.6 * k, x + 4.2 * k, y - 1.6 * k], M.SKIN, { n: [.2, -.5, .8], bevel: 1 });
      r.line(round(x - 4.2 * k), round(y - 7 * k), round(x - 2.4 * k), round(y - 3.6 * k), M.FLESH, 3, { only: 1 });
      r.line(round(x + 3.6 * k), round(y - 7.6 * k), round(x + 3 * k), round(y - 3 * k), M.FLESH, 3, { only: 1 });
    });
    r.part(function () {
      furClump(r, x, y, 4.4 * k, 4 * k, 19, 92, { hi: .84 });
      r.stamp(x - 4, y - 2, ['KK.KK', 'Ee.eE', '..K..', 'MMMMM', 'W.r.W'], P);
    });
  }
});

/* ---- 70-bosses.js ---- */
/* ==========================================================================
 * 70-bosses : 레이드 보스 공용 — 큰 도트 리그 · 8프레임 휘두르기 키프레임 ·
 *             판금 부품 · 대형 무기 · 충격파/포효/오라 이펙트
 *  보스 도트 1칸 = 화면 2px 기준(일반 몹과 같은 도트 크기) → 키 약 190~240칸
 * ========================================================================== */
var BOSSES = [], BOSS_GEO = 5.2;
var BOSS_FRAMES = { idle: 4, walk: 8, attack: 8, special: 6, hurt: 2, die: 6 };
var BOSS_ORDER = ['idle', 'walk', 'attack', 'special', 'hurt', 'die'];
var BOSS_SCALE_KEYS = ['hipY', 'hipW', 'thigh', 'shin', 'torsoH', 'shW', 'shDX', 'upper', 'fore', 'armReach', 'headDX', 'headDY', 'headR', 'stride', 'lift', 'ankleH', 'cx', 'shadowW', 'hover'];

CARRY.rest2h = [1.4, -.6, 2.3];
CARRY.raise2h = [-2.6, -3.6, -1.95];
CARRY.scepter = [-3.4, -1.8, -1.5];
CARRY.polearm = [-3.2, -1.6, -2.62];

function bossBody(def) {
  var d = {
    rig: 'biped', boss: 1, big: 1, box: [90, 70], hipY: 12.5, hipW: 2.5, thigh: 6.5, shin: 6.6, legR: [2.7, 2.25, 2.1], foot: 'none', ankleH: 1.5,
    torsoH: 11.5, shW: 6.4, shDX: 0, shDY: 1.4, upper: 5.6, fore: 5.4, armR: [2.25, 2.05, 1.95], hand: 'gauntlet', armReach: 10,
    headDX: -.6, headDY: 5.6, headR: 4.2, lean: .04, stride: 2.4, lift: 1.5, bob: 3, twoHand: 3, wScale: 1,
    frames: BOSS_FRAMES, anims: BOSS_ORDER, noShoulder: 1, rimSh: 3, rimFoot: .6, smearInner: .4, shadowW: 22,
    clothMix: .12, trimMix: .2, darkMix: .25, metalMix: .06, tintScale: .25, headFollow: .5, restFront: 1, render: renderGiant, goldMetal: 1
  };
  for (var k in def) d[k] = def[k];
  var g = def.geo || BOSS_GEO;
  BOSS_SCALE_KEYS.forEach(function (p) { if (d[p] != null) d[p] *= g; });
  d.sc = (def.sc || 1) * g;
  d.box = [round(d.box[0] * g), round(d.box[1] * g)];
  d.index = BOSSES.length; d.seed = 101 + BOSSES.length * 7;
  d.aura = d.aura || bossAura; d.post = d.post || bossPost;
  if (!d.handDraw) d.handDraw = function (r, P, C, A, near) { plateHand(r, P, C, A, near, d.handOpt); };
  BOSSES.push(d);
  return d;
}
function findBoss(key) { for (var i = 0; i < BOSSES.length; i++) if (BOSSES[i].key === key || i === key) return BOSSES[i]; return null; }

/* ---------------- 키프레임 (손 위치 = 먼 어깨 기준, 단위 × sc) ---------------- */
/* 1) 내려찍기: 준비 → 들어올림 → 머리 뒤 장전 → 멈춤 → 내려침 → 충격 → 여진 → 회수 */
var K_SLAM = [
  { h: [-3.4, 5.2], a: 2.3 },
  { h: [-1.4, -2.4], a: -1.5, lean: -.06, b: [.4, 0], fl: 4 },
  { h: [1.4, -7.4], a: -.5, lean: -.16, b: [1, 0], fl: 4, ft: [.6, 1] },
  { h: [2, -7.8], a: .2, lean: -.2, b: [1.2, 0], fl: 4, ft: [.6, 1], ht: .12 },
  { h: [-3, -8.4], a: -1.95, lean: .04, b: [-.6, 0], fl: 1 | 2 | 4, ft: [-1.6, 1] },
  { h: [-7.6, 2.2], a: 2.2, lean: .34, b: [-2, 0], cr: 2.2, fl: 1 | 2 | 4, ft: [-2.8, 1.6], fx: 'impact', fxT: 0, ht: -.08 },
  { h: [-7.4, 2.6], a: 2.25, lean: .32, b: [-2, 0], cr: 2.2, fl: 1 | 4, ft: [-2.8, 1.6], fx: 'impact', fxT: .5, ht: -.08 },
  { h: [-4.8, 4], a: 2.3, lean: .14, b: [-1, 0], cr: 1, fl: 1, ft: [-1.4, .8], fx: 'impact', fxT: 1 }
];
/* 2) 대각 베기: 준비 → 뒤로 당김 → 높이 장전 → 멈춤 → 휘두름 → 베기 → 따라 휘기 → 회수 */
var K_SWEEP = [
  { h: [-3.2, 4.8], a: 2.35 },
  { h: [1.2, 1.2], a: -.25, lean: -.08, b: [.6, 0], fl: 4, ft: [.6, 1] },
  { h: [3.2, -4.6], a: -.95, lean: -.18, b: [1.2, 0], fl: 4, ft: [.8, 1.2] },
  { h: [3.4, -5.2], a: -1.05, lean: -.2, b: [1.2, 0], fl: 4, ft: [.8, 1.2], ht: .1 },
  { h: [-2.2, -6.8], a: -2.4, lean: 0, b: [-.4, 0], fl: 1 | 2 | 4, ft: [-1.4, 1] },
  { h: [-8, -.6], a: 3.05, lean: .3, b: [-2, 0], cr: 1.2, fl: 1 | 2 | 4, ft: [-2.8, 1.6], fx: 'slash', fxT: 0 },
  { h: [-5.8, 4.4], a: 1.95, lean: .3, b: [-2, 0], cr: 1.4, fl: 1 | 2, ft: [-2.8, 1.6], fx: 'slash', fxT: .6 },
  { h: [-3.6, 4.6], a: 2.2, lean: .12, b: [-1, 0], cr: .6, fl: 1, ft: [-1.4, .8] }
];
/* 3) 찌르기(장병기) */
var K_THRUST = [
  { h: [-3, 2.6], a: -2.62 },
  { h: [1.4, 2.6], a: 3.02, lean: -.1, b: [1, 0], fl: 4, ft: [.6, 1.2] },
  { h: [3, 2.4], a: 3.08, lean: -.16, b: [1.6, 0], fl: 4, ft: [.8, 1.4], cr: 1 },
  { h: [3.2, 2.6], a: 3.1, lean: -.18, b: [1.8, 0], fl: 4, ft: [.8, 1.4], cr: 1.4, ht: .1 },
  { h: [-6, 1.6], a: 3.12, lean: .2, b: [-2.4, 0], fl: 1 | 2 | 4, ft: [-3, 1.8], sm: 'thrust' },
  { h: [-10, 1.4], a: 3.14, lean: .32, b: [-3.4, 0], cr: 1, fl: 1 | 2 | 4, ft: [-3.6, 2], sm: 'thrust', fx: 'pierce', fxT: 0 },
  { h: [-9.4, 1.8], a: 3.12, lean: .3, b: [-3.2, 0], cr: 1, fl: 1 | 4, ft: [-3.6, 2], fx: 'pierce', fxT: .6 },
  { h: [-4.6, 2.4], a: -2.85, lean: .1, b: [-1.2, 0], fl: 1, ft: [-1.6, 1] }
];
/* 4) 시전(지팡이·홀): 모으기 → 발사 */
var K_CAST = [
  { h: [-3.2, 2.4], a: -1.5 },
  { h: [-1.8, -3], a: -1.6, lean: -.06, fl: 4, oh: [-1.6, 1] },
  { h: [-1, -7], a: -1.62, lean: -.12, b: [.6, 0], fl: 4, oh: [-3.4, -3.6], fx: 'charge', fxT: 0 },
  { h: [-.8, -7.6], a: -1.6, lean: -.14, b: [.6, 0], fl: 4, oh: [-3.8, -4.6], fx: 'charge', fxT: .6, ht: .1 },
  { h: [-6.4, -3.2], a: -2.4, lean: .18, b: [-1.2, 0], fl: 1 | 4, oh: [-7.4, -1.2], ft: [-2, 1.2], fx: 'blast', fxT: 0 },
  { h: [-8, -1.6], a: -2.6, lean: .26, b: [-1.8, 0], fl: 1 | 4, oh: [-8.8, .2], ft: [-2.6, 1.4], fx: 'blast', fxT: .5 },
  { h: [-7.6, -1], a: -2.55, lean: .24, b: [-1.8, 0], fl: 1, oh: [-8, 1], ft: [-2.6, 1.4], fx: 'blast', fxT: 1 },
  { h: [-4, .8], a: -1.8, lean: .08, b: [-.6, 0], fl: 1, ft: [-1, .6] }
];
/* 특수 6: 포효 (무기를 높이 들고 기운을 터뜨림) */
var K_ROAR = [
  { h: [-3, 4.6], a: 2.3, cr: 1.4, lean: .12, fl: 4 },
  { h: [-1.2, -3.6], a: -1.5, lean: -.08, fl: 4, fx: 'roar', fxT: 0 },
  { h: [-.8, -8.6], a: -1.6, lean: -.18, b: [.6, 0], fl: 4, fx: 'roar', fxT: .3, ft: [-.6, .6], ht: .2 },
  { h: [-.6, -9], a: -1.58, lean: -.22, b: [.8, 0], fl: 4, fx: 'roar', fxT: .6, ft: [-.6, .6], ht: .24 },
  { h: [-.8, -8.8], a: -1.6, lean: -.2, b: [.8, 0], fl: 4, fx: 'roar', fxT: .9, ft: [-.6, .6], ht: .2 },
  { h: [-2.6, 2.2], a: 2.05, lean: .04, fx: 'roar', fxT: 1.2 }
];
/* 쓰러짐 6 */
var K_DIE = [
  { h: [1.4, 4.4], a: .9, lean: -.16, b: [1.2, 0], fl: 8, ht: .2, oh: [1.6, 3] },
  { h: [-1.2, 6.4], a: 2.45, lean: .06, b: [1, 0], sink: 3, fl: 8, ft: [-1.6, 1.6], ht: .1, oh: [-1, 5] },
  { h: [-3, 7], a: 2.7, lean: .22, b: [.6, 0], sink: 5.2, fl: 8, ft: [-2.4, 2], ht: -.1, oh: [-2.6, 6.6] },
  { h: [-4.2, 7.2], a: 2.86, lean: .34, b: [.2, 0], sink: 6.4, fl: 8, ft: [-2.6, 2.2], ht: -.2, oh: [-3.8, 7.6] },
  { h: [-4.8, 7.4], a: 2.95, lean: .44, sink: 7.2, fl: 8, ft: [-2.8, 2.4], ht: -.24, oh: [-4.4, 8], al: 200, fx: 'dissolve', fxT: .3 },
  { h: [-5, 7.6], a: 3, lean: .48, sink: 7.6, fl: 8, ft: [-2.8, 2.4], ht: -.26, oh: [-4.6, 8.2], al: 120, fx: 'dissolve', fxT: .8 }
];
var K_CAST_SPECIAL = [
  { h: [-3.2, 2.4], a: -1.5, fl: 4 },
  { h: [-2.4, -4.4], a: -1.55, lean: -.1, fl: 4, oh: [1.4, -5.6], fx: 'roar', fxT: 0 },
  { h: [-2, -8.4], a: -1.58, lean: -.2, b: [.6, 0], fl: 4, oh: [2.6, -8], fx: 'roar', fxT: .3, ht: .2 },
  { h: [-1.8, -8.8], a: -1.56, lean: -.22, b: [.8, 0], fl: 4, oh: [3, -8.4], fx: 'roar', fxT: .6, ht: .24 },
  { h: [-2, -8.6], a: -1.58, lean: -.2, b: [.8, 0], fl: 4, oh: [2.8, -8.2], fx: 'roar', fxT: .9, ht: .2 },
  { h: [-3, 1.6], a: -1.6, lean: .04, fx: 'roar', fxT: 1.2 }
];
function bossKeys(attack, special) { return { attack: attack, special: special || K_ROAR, die: K_DIE }; }

/* ---------------- 몸통 좌표계: u = 옆(+ 등쪽, ×sc), t = 목(0) → 엉덩이(1) ---------------- */
function TF(P) {
  var nk = P.neck, hp = P.hip, dx = hp[0] - nk[0], dy = hp[1] - nk[1], L = sqrt(dx * dx + dy * dy) || 1, vx = dx / L, vy = dy / L, s = P.sc;
  var f = function (u, t) { return [nk[0] + u * s * vy + t * L * vx, nk[1] - u * s * vx + t * L * vy]; };
  f.L = L; f.vx = vx; f.vy = vy;
  return f;
}
function tpts(T, uv) { var out = []; for (var i = 0; i < uv.length; i += 2) { var p = T(uv[i], uv[i + 1]); out.push(p[0], p[1]); } return out; }
function tpoly(r, T, uv, mat, o) { r.poly(tpts(T, uv), mat, o); }
function tline(r, T, uv, mat, sh, o) { r.polyline(tpts(T, uv), mat, sh, o); }
function tdot(r, T, u, t, mat, sh) { var p = T(u, t); r.put(round(p[0]), round(p[1]), mat, sh); }
function rivet(r, x, y, mat) { x = round(x); y = round(y); r.put(x, y, mat || M.METAL, 7); r.put(x + 1, y, mat || M.METAL, 4); r.put(x, y + 1, mat || M.METAL, 3); r.put(x + 1, y + 1, M.OUT, 0); }
/* 판금 가로 줄무늬(겹판) */
function bandTex(step, phase, deep) { return function (u, v, sh, X, Y) { return ((Y + (phase || 0)) % step === 0) ? sh - (deep || 2) : ((Y + (phase || 0)) % step === 1 ? sh + 1 : sh); }; }
/* 돌 표면: 패임 + 잔금 */
function stoneTex(seed) {
  return function (u, v, sh, X, Y) {
    var h = hash2(X >> 2, Y >> 2, seed), g = hash2(X >> 1, Y >> 1, seed + 9);
    /* 굵은 잔금: 4px 칸 경계 일부를 어둡게 */
    if (h < .16 && ((X & 3) === 0 || (Y & 3) === 0) && g < .55) return sh - 1;
    if (g < .035) return sh - 2;
    if (hash2(X, Y, seed + 5) > .988) return sh + 1;
    return sh;
  };
}
/* 사슬 갑옷 */
function chainTex(u, v, sh, X, Y) { return ((X + (Y >> 1)) % 2 === 0 && Y % 2 === 0) ? sh - 1 : sh; }

/* ---------------- 대형 판금 부품 ---------------- */
/* 판금 면은 평면 음영(모서리 bevel 이 반사광 역할). 하이라이트는 필요한 곳에만 따로 */
function plateOpt(extra) { var o = {}; if (extra) for (var k in extra) o[k] = extra[k]; return o; }

/* 셀 음영 팔다리: 빛 쪽부터 4단 띠 (풍선처럼 둥글게 보이지 않게) */
var LIGHT2 = [-.66, -.75];
function limb(r, a, b, r1, r2, mat, o) {
  o = o || {};
  var dx = b[0] - a[0], dy = b[1] - a[1], len = sqrt(dx * dx + dy * dy) || 1, nlx = -dy / len, nly = dx / len;
  var Ls = (nlx * LIGHT2[0] + nly * LIGHT2[1]) >= 0 ? 1 : -1, bd = o.bands || [2, 3, 4, 5], hi = o.hi, dk = (o.bias || 0) < -.05 ? 1 : 0;
  r.cap(a[0], a[1], b[0], b[1], r1, r2, mat, { flatEnd: o.flatEnd, tex: function (u, v, sh, X, Y, rr) {
    var q = (v / (rr || 1)) * Ls, k = q > .48 ? 3 : q > -.02 ? 2 : q > -.5 ? 1 : 0, d = bd[k] - dk;
    if (hi && q > .42 && q < .68) d = hi - dk;
    if (q < -.84) d = max(1, d - 1);
    if (o.tex) d = o.tex(u, v, d, X, Y);
    return d;
  } });
}
/* 견갑: 둥근 판 + 겹판 2장 + 테두리 (style = plate / spiked / blade / bone / fur / crystal / horn) */
function pauldron(r, P, x, y, near, style, o) {
  o = o || {};
  var s = P.sc * (o.scale || 1), bias = near ? 0 : -.12, mt = o.mat || M.METAL, tr = o.trim == null ? M.GOLD : o.trim;
  var W = 3.5 * s, H = 2.6 * s, f = near ? 1 : -1;
  if (style === 'spiked' || style === 'blade' || style === 'horn' || style === 'crystal' || style === 'bone') {
    r.part(function () {
      var n = style === 'horn' ? 1 : 3;
      for (var i = 0; i < n; i++) {
        var a = -1.95 + i * .42 + (near ? .12 : 0), L = (style === 'blade' ? 7.4 - i * 1.4 : style === 'horn' ? 7.2 : 4.4 - i * .5) * s, bx = x + cos(a) * W * .5, by = y + sin(a) * H * .5;
        if (style === 'blade') r.poly([bx - .9 * s, by + .4 * s, bx + .9 * s, by + .6 * s, bx + cos(a) * L + .2 * s, by + sin(a) * L], o.spikeMat || mt, { n: [-.4, -.5, .8], bevel: 1, bias: bias, hi: .7 });
        else if (style === 'horn') horn(r, bx, by, a - .1, L, 1.3, 1.3 * s, o.spikeMat || M.BONE, { bias: bias, hi: .7 });
        else if (style === 'crystal') r.poly([bx - .8 * s, by + .5 * s, bx + .8 * s, by + .5 * s, bx + cos(a) * L * 1.2, by + sin(a) * L * 1.2], M.GLOW, { flat: .2 + i * .15, bevel: 1, bias: bias });
        else if (style === 'bone') r.cap(bx, by, bx + cos(a) * L, by + sin(a) * L, .9 * s, .25 * s, M.BONE, { bias: bias, hi: .7 });
        else r.cap(bx, by, bx + cos(a) * L, by + sin(a) * L, .95 * s, .2 * s, o.spikeMat || mt, { bias: bias, hi: .7 });
      }
    });
  }
  if (style === 'fur') r.part(function () { furClump(r, x + .6 * s, y + 1.8 * s, W * 1.15, H * .8, M.FUR, 7, { bias: bias }); });
  /* 각진 판: 위·바깥이 솟은 고딕형 윤곽 */
  function plate(dy, w, h, bb, main) {
    var y0 = y + dy, pts = [x - w, y0 + .3 * h, x - .72 * w, y0 - .78 * h, x - .1 * w, y0 - h, x + .62 * w, y0 - .86 * h, x + w * 1.06, y0 - .1 * h, x + w * .96, y0 + .62 * h, x + .3 * w, y0 + .86 * h, x - .5 * w, y0 + .8 * h];
    r.poly(pts, mt, { n: [-.42, -.62, .66], bevel: 1, grad: [.55, 1, 1.1], bias: bias + bb - .04 });
    if (main) {
      r.line(round(x - .66 * w), round(y0 - .72 * h), round(x - .08 * w), round(y0 - .94 * h), mt, 7 - (bias < 0 ? 1 : 0), { only: 1 });
      r.line(round(x - .94 * w), round(y0 + .26 * h), round(x - .66 * w), round(y0 - .7 * h), mt, 6 - (bias < 0 ? 1 : 0), { only: 1 });
      r.line(round(x - .9 * w), round(y0 + .1 * h), round(x + .9 * w), round(y0 - .2 * h), mt, 2, { only: 1 });
      r.line(round(x - .88 * w), round(y0 + .1 * h) - 1, round(x + .88 * w), round(y0 - .2 * h) - 1, mt, 6, { only: 1 });
    }
  }
  r.part(function () { plate(1.9 * s, W * .9, H * .55, -.14); });
  r.part(function () { plate(1 * s, W * .96, H * .7, -.07); });
  r.part(function () { plate(0, W, H, 0, 1); });
  r.part(function () {
    r.line(round(x - W * .96), round(y + .42 * H), round(x - W * .5), round(y + .82 * H), tr, 6, { only: 1 });
    r.line(round(x - W * .5), round(y + .82 * H), round(x + W * .3), round(y + .88 * H), tr, 5, { only: 1 });
    r.line(round(x + W * .3), round(y + .88 * H), round(x + W * .96), round(y + .62 * H), tr, 4, { only: 1 });
    rivet(r, x - W * .55, y + .25 * H, tr); rivet(r, x + W * .5, y + .1 * H, tr);
    if (o.gem) { r.ell(x - .2 * s, y - .25 * H, .9 * s, .8 * s, M.GEM, { flat: .5 }); r.put(round(x - .5 * s), round(y - .25 * H - .5 * s), M.WHITE, 7); }
  }, { noLine: 1 });
}
/* 각진 주먹 (무기를 쥔 건틀릿) */
function fist(r, h, ang, s, mat, bias, o) {
  o = o || {};
  var ca = cos(ang), sa = sin(ang);
  function P2(a, c) { return [h[0] + ca * a - sa * c, h[1] + sa * a + ca * c]; }
  var pts = [], Q = [[-1.4, -1.5], [.9, -1.8], [1.9, -1.1], [2, 1], [1.1, 1.7], [-1.4, 1.5]];
  for (var i = 0; i < Q.length; i++) { var p = P2(Q[i][0] * s, Q[i][1] * s); pts.push(p[0], p[1]); }
  r.poly(pts, mat, { n: [-.4, -.55, .73], bevel: 1, bias: bias || 0 });
  var k1 = P2(1.2 * s, -1.6 * s), k2 = P2(1.3 * s, 1.4 * s); r.line(round(k1[0]), round(k1[1]), round(k2[0]), round(k2[1]), mat, 2, { only: 1 });
  var t1 = P2(-.2 * s, -1.5 * s), t2 = P2(1 * s, -2.3 * s); r.cap(t1[0], t1[1], t2[0], t2[1], .7 * s, .55 * s, mat, { bias: (bias || 0) + .05 });
  if (o.claws) for (i = 0; i < 3; i++) { var c0 = P2(1.8 * s, (i - 1) * 1.1 * s), c1 = P2(3.2 * s, (i - 1) * 1.3 * s); r.cap(c0[0], c0[1], c1[0], c1[1], .45 * s, .12 * s, o.claws, { bias: bias || 0, hi: .7 }); }
}

/* 큰 망토 (뒤 레이어): 어깨에서 등 뒤로 흘러내림, 걷기·공격에 펄럭 */
function bossCape(r, P, C, o) {
  o = o || {};
  var s = P.sc, T = TF(P), ph = P.ph, f = P.f;
  var flare = P.anim === 'walk' ? sin(TAU * ph) * 1.2 : P.anim === 'attack' ? [0, .5, 1.5, 1.8, 2.6, 3.4, 3, 1.4][f] || 0 : P.anim === 'special' ? [0, 1, 2.4, 3, 2.6, .6][f] || 0 : P.anim === 'die' ? -f * .4 : P.anim === 'idle' ? (f % 2) * .3 : 0;
  var a = T(-3.4, .04), b = T(4.8, .06), len = o.len || 15;
  var bx = b[0] + (6 + flare * 1.6) * s, by = -.6 * s - (o.lift || 0) * s, fx = a[0] + (3 + flare * .8) * s;
  var pts = [a[0], a[1], b[0], b[1], b[0] + (3.8 + flare) * s, lerp(b[1], by, .5), bx, by];
  var N = 7, i;
  for (i = 1; i <= N; i++) {
    var t = i / N, x = lerp(bx, fx, t), y = by + (o.ragged && i < N ? (i % 2 ? -1.6 : .2) * s * (.7 + hash2(i, 3, 5) * .5) : 0);
    pts.push(x, y);
  }
  r.poly(pts, o.mat || M.CLOTH, { n: [.1, -.2, .95], grad: [1, .3, 1.6], bias: -.04, tex: function (u, v, sh, X, Y) {
    var w = (X - round(flare * 2)) % 9; return w === 0 ? sh - 2 : w === 1 || w === 8 ? sh - 1 : w === 4 ? sh + 1 : sh;
  } });
  if (o.lining) {
    var lp = [b[0] + (3.8 + flare) * s, lerp(b[1], by, .5), bx, by, bx - 2 * s, by, b[0] + (2.6 + flare) * s, lerp(b[1], by, .55)];
    r.poly(lp, o.lining, { n: [.2, -.2, .9], bias: -.1 });
  }
}

/* 갑옷 팔: 위팔(사슬/돌) · 팔뚝 보호대 · 견갑 (손은 plateHand) */
function plateArm(r, P, C, A, near, ang, o) {
  o = o || {};
  var B = C.B, s = P.sc, bias = near ? 0 : -.12, mt = o.mat || M.METAL, und = o.under == null ? M.DARK : o.under;
  var ar = B.armR, e = A.el, h = A.hand;
  limb(r, A.sh, e, ar[0] * s, ar[1] * s, und, { bias: bias, tex: und === M.DARK ? chainTex : o.underTex });
  r.commit();
  var f1 = [lerp(e[0], h[0], -.06), lerp(e[1], h[1], -.06)], w1 = [lerp(e[0], h[0], .86), lerp(e[1], h[1], .86)];
  if (o.skinFore) {
    limb(r, e, h, ar[1] * s, ar[2] * s * .92, o.skinFore, { bias: bias, tex: o.skinTex });
    r.commit();
    if (o.bracer) { limb(r, [lerp(e[0], h[0], .36), lerp(e[1], h[1], .36)], w1, ar[1] * s * 1.08, ar[2] * s * 1.06, o.bracer, { bias: bias, hi: 6, flatEnd: 1, tex: bandTex(6, 2, 1) }); }
  } else {
    limb(r, f1, w1, ar[1] * s * 1.14, ar[2] * s, mt, { bias: bias, hi: 6, flatEnd: 1, tex: o.plateTex });
    r.commit();
    var c0 = [lerp(e[0], h[0], .62), lerp(e[1], h[1], .62)], c1 = [lerp(e[0], h[0], .74), lerp(e[1], h[1], .74)];
    limb(r, c0, c1, ar[2] * s * 1.1, ar[2] * s * 1.08, o.trimMat || M.GOLD, { bias: bias, hi: 6, flatEnd: 1 });
  }
  if (o.elbowSpike) { r.commit(); r.cap(e[0], e[1], e[0] + cos(ang + PI + .5) * 3 * s, e[1] + sin(ang + PI + .5) * 3 * s, .8 * s, .15 * s, o.elbowSpike, { bias: bias, hi: .7 }); }
  if (o.pad !== false) { r.commit(); var sp = A.sh; pauldron(r, P, sp[0] + (near ? .4 : -.2) * s, sp[1] - .9 * s, near, o.pad || 'plate', { mat: o.padMat, trim: o.padTrim, spikeMat: o.spikeMat, scale: near ? 1 : .88, gem: o.padGem }); }
}
/* 건틀릿(손) */
function plateHand(r, P, C, A, near, o) {
  o = o || {};
  var s = P.sc * (o.handScale || 1), h = A.hand, e = A.el, ang = atan2(h[1] - e[1], h[0] - e[0]);
  r.part(function () { fist(r, h, ang, s, o.handMat || o.mat || M.METAL, near ? 0 : -.1, { claws: o.claws }); });
}

/* ---------------- 보스 합성 (인간형) ----------------
 *  순서: 망토 → 먼 팔(몸 뒤) → [무기가 뒤일 때 무기+먼 손] → 다리 → 몸통 → 머리 → [무기가 앞일 때 무기+먼 손] → 가까운 팔(맨 앞) */
function renderGiant(B, G, el, elite, anim, f, variant) {
  var ws = workSize(B), r = new Raster(ws[0], ws[1], { big: 1 });
  r.ox = ws[2] + round(B.cx || 0); r.oy = ws[3];
  var P = poseBiped(B, G, anim, f);
  var C = { B: B, G: G, el: el, elite: elite, P: P, anim: anim, f: f, variant: variant | 0, glowGear: 1 };
  var hasW = G.weapon && G.weapon !== 'none';
  function weapon() { var info = drawWeapon(r, G.weapon, P.armW.hand, P.wAng, P.sc * (B.wScale || 1), { glow: 1 }); P.tip = info.tip; P.wmid = info.mid; }
  function armOf(A, near) { return function () { B.armDraw(r, P, C, A, near, atan2(A.hand[1] - A.el[1], A.hand[0] - A.el[0])); }; }
  if (B.back) r.part(function () { B.back(r, P, C); });
  r.part(armOf(P.armW, false));
  if (!P.wFront) { if (hasW) weapon(); B.handDraw(r, P, C, P.armW, false); }
  if (B.legs !== false) { drawLeg(r, P, C, 0); drawLeg(r, P, C, 1); }
  r.part(function () { B.torso(r, P, C); });
  if (B.mid) B.mid(r, P, C);
  B.head(r, P, C);
  if (P.wFront) { if (hasW) weapon(); B.handDraw(r, P, C, P.armW, false); }
  r.part(armOf(P.armS, true));
  B.handDraw(r, P, C, P.armS, true);
  if (B.front) r.part(function () { B.front(r, P, C); });
  if (!P.tip) P.tip = P.armW.hand;
  finishSprite(r, P, C);
  return { r: r, P: P };
}

/* 갑옷 다리: 허벅지 판 · 무릎 덮개 · 정강이 · 철 신발 */
function plateLeg(r, P, C, i, L, near, o) {
  o = o || {};
  var B = C.B, s = P.sc, bias = near ? 0 : -.14, mt = o.mat || M.METAL, lr = B.legR;
  var hip = L.hip, kn = L.knee, an = L.ankle, ang = atan2(an[1] - kn[1], an[0] - kn[0]);
  limb(r, hip, kn, lr[0] * s, lr[1] * s, o.thighMat || mt, { bias: bias, hi: o.stone ? 0 : 6, tex: o.thighTex });
  r.commit();
  limb(r, kn, an, lr[1] * s * 1.04, lr[2] * s, o.shinMat || mt, { bias: bias, hi: o.stone ? 0 : 6, tex: o.shinTex });
  r.commit();
  /* 무릎 덮개: 앞으로 뾰족한 판 */
  var km = o.kneeMat || mt, ca = cos(ang), sa = sin(ang);
  var kp = [kn[0] - .8 * s, kn[1] - 1.5 * s, kn[0] + 1.2 * s, kn[1] - 1.2 * s, kn[0] + 1.1 * s, kn[1] + 1 * s, kn[0] - .4 * s, kn[1] + 1.6 * s, kn[0] - 2.1 * s, kn[1] + .1 * s];
  r.poly(kp, km, { n: [-.5, -.5, .7], bevel: 1, bias: bias });
  if (o.kneeSpike) r.cap(kn[0] - 2 * s, kn[1], kn[0] - 4 * s, kn[1] - .8 * s, .8 * s, .15 * s, o.kneeSpike, { bias: bias, hi: .7 });
  r.commit();
  var ax = an[0], ay = an[1], fm = o.footMat || mt;
  if (o.foot === 'stone') {
    r.poly([ax + 1.8 * s, ay - 1 * s, ax + 2 * s, ay + 1.9 * s, ax - 4 * s, ay + 1.9 * s, ax - 4.2 * s, ay + .6 * s, ax - 2.2 * s, ay - .6 * s], fm, { n: [-.3, -.6, .75], bevel: 1, bias: bias, tex: o.footTex });
    for (var k = 0; k < 3; k++) r.line(round(ax - 4 * s + k * 1.3 * s), round(ay + 1 * s), round(ax - 4 * s + k * 1.3 * s), round(ay + 1.8 * s), fm, 1, { only: 1 });
  } else {
    r.poly([ax + 1.6 * s, ay - 1.2 * s, ax + 1.8 * s, ay + 1.9 * s, ax - 3.8 * s, ay + 1.9 * s, ax - 4.6 * s, ay + 1.3 * s, ax - 2.2 * s, ay - .3 * s, ax - .6 * s, ay - 1.2 * s], fm, { n: [-.3, -.55, .78], bevel: 1, bias: bias, tex: bandTex(4, 1, 1) });
  }
}

/* 허리띠 + 버클 */
function bossBelt(r, T, P, o) {
  o = o || {};
  var s = P.sc;
  tpoly(r, T, [-5.6, .86, 5.2, .84, 5.4, .98, -5.8, 1.0], o.mat || M.LEATHER, { n: [0, -.2, 1], bevel: 1 });
  r.commit();
  var c = T(-1.6, .92);
  if (o.buckle === 'skull') {
    var cx = c[0], cy = c[1] - .3 * s;
    r.ell(cx, cy - .2 * s, 1.75 * s, 1.45 * s, M.BONE, { n: [-.25, -.35, .9] });
    r.poly([cx - 1.15 * s, cy + .5 * s, cx + 1.15 * s, cy + .5 * s, cx + .8 * s, cy + 1.9 * s, cx - .8 * s, cy + 1.9 * s], M.BONE, { n: [-.1, .2, .95] });
    r.commit();
    [-.72, .72].forEach(function (dx) {
      r.ell(cx + dx * s, cy + .05 * s, .55 * s, .48 * s, M.DARK, { flat: .2 });
      r.put(round(cx + dx * s), round(cy + .05 * s), M.GLOW, 6);
    });
    r.put(round(cx), round(cy + .75 * s), M.DARK, 1);
    for (var tk = -1; tk <= 1; tk++) r.put(round(cx + tk * .55 * s), round(cy + 1.45 * s), M.OUT, 0);
  } else {
    r.poly([c[0] - 2 * s, c[1] - 1.5 * s, c[0] + 1.8 * s, c[1] - 1.5 * s, c[0] + 1.8 * s, c[1] + 1.5 * s, c[0] - 2 * s, c[1] + 1.5 * s], o.buckleMat || M.GOLD, { n: [-.2, -.3, .9], bevel: 1, spec: .9 });
    r.ell(c[0] - .1 * s, c[1], .9 * s, .9 * s, M.GEM, { flat: .5 });
    r.put(round(c[0] - .5 * s), round(c[1] - .4 * s), M.WHITE, 7);
  }
}
/* 앞치마 천(태바드) — 허리에서 무릎까지, 걸음에 흔들림 */
function tabard(r, T, P, mat, o) {
  o = o || {};
  var s = P.sc, sway = P.anim === 'walk' ? sin(TAU * P.ph) * .9 : P.anim === 'attack' ? ([0, .4, .8, .8, -.6, -1.4, -1.2, -.4][P.f] || 0) : 0;
  var top = T(-3.6, .96), top2 = T(.2, .96), L = o.len || 7.4;
  var bl = [top[0] + sway * s - .4 * s, top[1] + L * s], br = [top2[0] + sway * s * .7, top2[1] + L * s * .96];
  r.poly([top[0], top[1], top2[0], top2[1], br[0], br[1], lerp(bl[0], br[0], .5), bl[1] + 1.2 * s, bl[0], bl[1]], mat, { n: [-.2, -.2, .95], grad: [0, 1, 1], tex: function (u, v, sh, X, Y) { return (X - round(sway * s)) % 6 === 0 ? sh - 1 : sh; } });
  r.commit();
  if (o.trim != null) {
    r.line(round(bl[0]), round(bl[1]), round(lerp(bl[0], br[0], .5)), round(bl[1] + 1.2 * s), o.trim, 5);
    r.line(round(lerp(bl[0], br[0], .5)), round(bl[1] + 1.2 * s), round(br[0]), round(br[1]), o.trim, 4);
    if (o.sigil) { var c = [lerp(top[0], br[0], .45), lerp(top[1], br[1], .45)]; o.sigil(r, c[0], c[1], s); }
  }
}
/* 허리 아래 겹판 치마(태싯) */
function tassets(r, T, P, mat, o) {
  o = o || {};
  var s = P.sc, sw = P.anim === 'walk' ? sin(TAU * P.ph) * .5 : 0;
  r.part(function () {
    tpoly(r, T, [-1.2, .96, 5.4, .96, 6.2 + sw, 1.42, 1.2 + sw, 1.5], mat, plateOpt({ n: [.1, -.2, .95], bevel: 1, bias: -.08, tex: bandTex(11, 5, 1) }));
  });
  r.part(function () {
    tpoly(r, T, [-6, .96, -1.4, .98, -.8 - sw, 1.52, -6.6 - sw, 1.44], mat, plateOpt({ n: [-.3, -.2, .9], bevel: 1, tex: bandTex(11, 5, 1) }));
    if (o.trim != null) tline(r, T, [-6.5 - sw, 1.43, -.9 - sw, 1.51], o.trim, 5);
  });
}

/* ---------------- 대형 무기 (보스 전용) ---------------- */
var BOSS_WDRAW = {};
function bw(key, def, fn) { def.boss = 1; WEAPONS[key] = def; BOSS_WDRAW[key] = function (r, h, ang, s, o) { fn(r, h, ang, s, o || {}); return { tip: W2(h, ang, def.len * s, 0), mid: W2(h, ang, def.len * .6 * s, 0) }; }; }

/* 거신의 돌망치 */
bw('b_maul', { name: '거신의 룬 돌망치', style: 'swing', carry: 'rest2h', len: 21.6 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-6.8), 0, A(13.4), 0, A(.95), A(1.05), M.WOOD, { tex: function (u, v, sh) { return (floor(u / 3) % 2 && v > 0) ? sh - 1 : sh; } });
    [-5.6, -.4, 5.6, 11.4].forEach(function (a) { wcap(r, h, ang, A(a), 0, A(a + .9), 0, A(1.3), A(1.3), M.GOLD, plateOpt()); });
    var p = W2(h, ang, A(-7.2), 0); r.ell(p[0], p[1], A(1.5), A(1.5), M.GOLD, plateOpt());
  });
  r.part(function () {
    wpoly(r, h, ang, [A(12.8), A(-5.2), A(21), A(-5.8), A(21.8), A(-4.8), A(21.8), A(4.6), A(21), A(5.6), A(12.8), A(5.2), A(12.2), A(4.2), A(12.2), A(-4.2)], M.STONE, { n: [-.35, -.55, .75], bevel: 1, grad: [cos(ang), sin(ang), .6], tex: stoneTex(17) });
  });
  r.part(function () {
    [14.4, 19.2].forEach(function (a) { wpoly(r, h, ang, [A(a), A(-5.6), A(a + 1.2), A(-5.7), A(a + 1.2), A(5.7), A(a), A(5.6)], M.GOLD, plateOpt({ n: [-.3, -.5, .8], bevel: 1 })); });
  });
  r.part(function () {
    /* 룬: 지그재그 빛 */
    var pts = [15.8, -4, 17.4, -2.4, 16.2, -.8, 17.8, .8, 16.4, 2.4, 17.6, 3.8];
    for (var i = 0; i + 3 < pts.length; i += 2) wline(r, h, ang, A(pts[i]), A(pts[i + 1]), A(pts[i + 2]), A(pts[i + 3]), M.GLOW, 6, { only: 0 });
    wline(r, h, ang, A(13), A(-3), A(14), A(-1.4), M.STONE, 1); wline(r, h, ang, A(20.4), A(1.2), A(21.4), A(3.6), M.STONE, 1);
  }, { noLine: 1 });
});
/* 흑철의 철퇴 */
bw('b_greatmace', { name: '흑철 대철퇴', style: 'swing', carry: 'rest2h', len: 21 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-6.4), 0, A(13), 0, A(.85), A(.85), M.DARK, { hi: .8 });
    wcap(r, h, ang, A(-5.4), 0, A(1.2), 0, A(.95), A(.95), M.LEATHER, { tex: function (u, v, sh) { return (floor(u * 1.2) + (v > 0 ? 1 : 0)) % 3 === 0 ? sh - 1 : sh; } });
    var p = W2(h, ang, A(-6.8), 0); r.ell(p[0], p[1], A(1.3), A(1.3), M.STEEL, plateOpt());
    wcap(r, h, ang, A(1.4), 0, A(2.2), 0, A(1.25), A(1.25), M.GOLD, plateOpt());
  });
  r.part(function () {
    /* 날개형 날 6장 (보이는 4장) */
    var F = [[-1, 1], [1, 1], [-1, .55], [1, .55]];
    for (var i = 0; i < F.length; i++) {
      var sd = F[i][0], w = F[i][1];
      wpoly(r, h, ang, [A(12.2), A(sd * 1.6), A(13.4), A(sd * 4.6 * w), A(17.6), A(sd * 4.2 * w), A(19), A(sd * 1.4)], M.STEEL, plateOpt({ n: [-.3 * sd, -.5, .8], bevel: 1, bias: w < 1 ? -.12 : 0 }));
    }
    var c = W2(h, ang, A(15.6), 0); r.ell(c[0], c[1], A(2.1), A(2.1), M.STEEL, plateOpt());
    wcap(r, h, ang, A(17.6), 0, A(21.4), 0, A(1.2), A(.2), M.STEEL, plateOpt());
  });
  r.part(function () {
    wline(r, h, ang, A(13.6), A(-4.3), A(17.2), A(-4), M.GLOW, 6); wline(r, h, ang, A(13.6), A(4.3), A(17.2), A(4), M.GLOW, 4);
    wdot(r, h, ang, A(15.6), 0, M.GLOW, 7);
  }, { noLine: 1 });
});
/* 망령왕의 톱날 대검 */
bw('b_grimblade', { name: '망령왕의 톱날 대검', style: 'swing', carry: 'rest2h', len: 23.4 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-5.2), 0, A(.8), 0, A(.85), A(.85), M.DARK, { tex: function (u, v, sh) { return floor(u) % 2 ? sh - 1 : sh; } });
    var p = W2(h, ang, A(-6), 0); r.ell(p[0], p[1], A(1.25), A(1.1), M.BONE, { hi: .7 });
    wpoly(r, h, ang, [A(.6), A(-5), A(1.8), A(-4.2), A(1.8), A(4.2), A(.6), A(5), A(-.8), A(3.8), A(.2), A(0), A(-.8), A(-3.8)], M.STEEL, plateOpt({ n: [-.3, -.5, .8], bevel: 1 }));
  });
  r.part(function () {
    wpoly(r, h, ang, [A(1.8), A(-2), A(9), A(-2.1), A(16), A(-1.8), A(21.4), A(-1.1), A(23.6), 0, A(22), A(1), A(19.6), A(1.2), A(18.8), A(2.4), A(17.4), A(1.5), A(14.6), A(1.7), A(13.8), A(2.8), A(12.4), A(1.8), A(9.6), A(1.9), A(8.8), A(3), A(7.4), A(2), A(1.8), A(2)], M.STEEL, plateOpt({ n: [-.25, -.5, .82], bevel: 1, grad: [cos(ang), sin(ang), .5] }));
  });
  r.part(function () {
    wline(r, h, ang, A(2.6), A(-.2), A(19.6), A(-.1), M.STEEL, 1, { only: 1 });
    wline(r, h, ang, A(2.6), A(-1.6), A(20.6), A(-.9), M.STEEL, 7, { only: 1 });
    for (var a = 4; a < 19; a += 2.6) { wdot(r, h, ang, A(a), A(.5), M.GLOW, 6); wdot(r, h, ang, A(a + .5), A(.5), M.GLOW, 5); }
  }, { noLine: 1 });
});
/* 염왕의 불꽃 대검 (물결 날) */
bw('b_flameblade', { name: '염왕의 화염 대검', style: 'swing', carry: 'rest2h', len: 22.4 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-5.4), 0, A(.8), 0, A(.85), A(.85), M.LEATHER, { tex: function (u, v, sh) { return floor(u * 1.4) % 2 ? sh - 1 : sh; } });
    var p = W2(h, ang, A(-6.2), 0); r.ell(p[0], p[1], A(1.3), A(1.3), M.GOLD, plateOpt());
    wpoly(r, h, ang, [A(.6), A(-4.6), A(2), A(-3.2), A(1.8), A(3.2), A(.6), A(4.6), A(-.4), A(2.8), A(-.4), A(-2.8)], M.GOLD, plateOpt({ n: [-.3, -.5, .8], bevel: 1 }));
  });
  r.part(function () {
    var pts = [], i, N = 10;
    for (i = 0; i <= N; i++) { var a = 2 + i * 1.9, w = 2.1 - i * .12; pts.push(A(a), A(-w - (i % 2 ? .6 : 0))); }
    pts.push(A(22.6), 0);
    for (i = N; i >= 0; i--) { a = 2 + i * 1.9; w = 2.1 - i * .12; pts.push(A(a + .9), A(w + (i % 2 ? 0 : .6))); }
    wpoly(r, h, ang, pts, M.STEEL, plateOpt({ n: [-.25, -.5, .82], bevel: 1 }));
  });
  r.part(function () {
    wline(r, h, ang, A(2.6), 0, A(20.8), 0, M.GLOW, 6, { only: 1 });
    wline(r, h, ang, A(3), A(.6), A(19), A(.5), M.GLOW, 4, { only: 1 });
    wline(r, h, ang, A(3), A(-.6), A(19), A(-.5), M.GLOW, 4, { only: 1 });
  }, { noLine: 1 });
});
/* 빙왕의 서리 언월도(장병기) */
bw('b_iceglaive', { name: '빙왕의 서리 언월도', style: 'thrust', carry: 'polearm', len: 25 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-10.5), 0, A(15.4), 0, A(.75), A(.75), M.STEEL, plateOpt({ tex: function (u, v, sh) { return floor(u / 2.2) % 4 === 0 ? sh - 2 : sh; } }));
    [-9.4, 6, 14.2].forEach(function (a) { wcap(r, h, ang, A(a), 0, A(a + .9), 0, A(1.15), A(1.15), M.TRIM, plateOpt()); });
  });
  r.part(function () {
    wpoly(r, h, ang, [A(14.8), A(1.4), A(14.8), A(-1.6), A(18), A(-3.8), A(22.4), A(-3.4), A(25.2), A(-.6), A(23.6), A(.9), A(19), A(1.6)], M.GLOW, { n: [-.3, -.5, .8], bevel: 1, flat: .35, tex: function (u, v, sh, X, Y) { return (X + Y * 2) % 7 === 0 ? sh + 1 : (X - Y) % 9 === 0 ? sh - 1 : sh; } });
    wpoly(r, h, ang, [A(14.4), A(-1.4), A(16.8), A(-1.6), A(16.8), A(1.6), A(14.4), A(1.5)], M.STEEL, plateOpt({ bevel: 1 }));
  });
  r.part(function () {
    wline(r, h, ang, A(17.8), A(-3.6), A(24.8), A(-.7), M.WHITE, 7, { only: 1 });
    wcap(r, h, ang, A(14.6), A(-1.2), A(12.6), A(-3.4), A(.6), A(.2), M.GLOW, { flat: .6 });
  }, { noLine: 1 });
});
/* 뇌왕의 천둥 망치 */
bw('b_stormhammer', { name: '뇌왕의 천둥 망치', style: 'swing', carry: 'rest2h', len: 18.4 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-6.4), 0, A(12.4), 0, A(.85), A(.85), M.DARK, { hi: .8 });
    wcap(r, h, ang, A(-5.4), 0, A(1), 0, A(.95), A(.95), M.LEATHER, { tex: function (u, v, sh) { return floor(u * 1.3) % 2 ? sh - 1 : sh; } });
    var p = W2(h, ang, A(-6.8), 0); r.ell(p[0], p[1], A(1.2), A(1.2), M.GOLD, plateOpt());
  });
  r.part(function () {
    wpoly(r, h, ang, [A(11.4), A(-6.2), A(17.6), A(-6.4), A(18.4), A(-5.6), A(18.4), A(5.6), A(17.6), A(6.4), A(11.4), A(6.2), A(10.8), A(5.2), A(10.8), A(-5.2)], M.STEEL, plateOpt({ n: [-.35, -.55, .75], bevel: 1, tex: bandTex(9, 3, 1) }));
  });
  r.part(function () {
    /* 날개 장식 */
    wpoly(r, h, ang, [A(12.2), A(6.2), A(11.4), A(9.6), A(13.6), A(8.4), A(15), A(10.6), A(16.2), A(6.4)], M.GOLD, plateOpt({ bevel: 1 }));
    wpoly(r, h, ang, [A(12.2), A(-6.2), A(11.4), A(-9.4), A(13.6), A(-8.2), A(15), A(-10.2), A(16.2), A(-6.4)], M.GOLD, plateOpt({ bevel: 1, bias: -.08 }));
  });
  r.part(function () {
    var z = [12.4, -3.6, 15, -1.2, 13.4, -.4, 16.2, 3.4];
    for (var i = 0; i + 3 < z.length; i += 2) wline(r, h, ang, A(z[i]), A(z[i + 1]), A(z[i + 2]), A(z[i + 3]), M.GLOW, 7);
  }, { noLine: 1 });
});
/* 독왕의 가시 대낫 */
bw('b_venomscythe', { name: '독왕의 가시 대낫', style: 'swing', carry: 'rest2h', len: 17 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-8.6), 0, A(16), 0, A(.8), A(.8), M.WOOD, { tex: function (u, v, sh) { return (floor(u / 2.4) % 2) ? sh - 1 : sh; } });
    for (var a = -7; a < 14; a += 3.1) wcap(r, h, ang, A(a), A(.6), A(a + .8), A(1.9), A(.35), A(.12), M.BONE, {});
  });
  r.part(function () {
    var C = [[15.6, .6, 1.9], [16.6, -3, 2.2], [16, -7.4, 1.9], [13.8, -11.4, 1.4], [10.4, -14, .7], [7.4, -14.6, .2]];
    for (var i = 0; i < C.length - 1; i++) wcap(r, h, ang, A(C[i][0]), A(C[i][1]), A(C[i + 1][0]), A(C[i + 1][1]), A(C[i][2]), A(C[i + 1][2]), M.STEEL, plateOpt());
    wcap(r, h, ang, A(15.4), A(.8), A(15.4), A(.8), A(1.6), A(1.6), M.STEEL, plateOpt());
  });
  r.part(function () {
    var C = [[15.6, .6, 1.9], [16.6, -3, 2.2], [16, -7.4, 1.9], [13.8, -11.4, 1.4], [10.4, -14, .7]];
    for (var i = 0; i < C.length - 1; i++) wline(r, h, ang, A(C[i][0] - C[i][2] * .75), A(C[i][1]), A(C[i + 1][0] - C[i + 1][2] * .75), A(C[i + 1][1]), M.GLOW, 6, { only: 1 });
  }, { noLine: 1 });
});
/* 골왕의 척추 도끼 */
bw('b_boneaxe', { name: '골왕의 척추 대도끼', style: 'swing', carry: 'rest2h', len: 19.6 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    for (var a = -6.8; a < 13.6; a += 1.7) { var p = W2(h, ang, A(a), 0); r.ell(p[0], p[1], A(1.05), A(.9), M.BONE, { rot: ang, hi: .75 }); }
  });
  r.part(function () {
    wpoly(r, h, ang, [A(10.6), A(-.8), A(17.4), A(-.8), A(19.8), A(-4.4), A(19), A(-9.6), A(15.6), A(-7.8), A(12.2), A(-9.8), A(10.4), A(-4.8)], M.STEEL, plateOpt({ n: [-.25, -.6, .78], bevel: 1, tex: function (u, v, sh, X, Y) { return hash2(X >> 1, Y >> 1, 9) < .12 ? sh - 2 : sh; } }));
    wpoly(r, h, ang, [A(12), A(.8), A(16.4), A(.8), A(15.6), A(4.4), A(13), A(4.6)], M.STEEL, plateOpt({ bevel: 1, bias: -.06 }));
  });
  r.part(function () {
    var c = W2(h, ang, A(14.2), A(-.6)); r.ell(c[0], c[1], A(2), A(1.8), M.BONE, { hi: .7 });
    r.put(round(c[0] - A(.7)), round(c[1]), M.GLOW, 7); r.put(round(c[0] + A(.5)), round(c[1]), M.GLOW, 6);
    r.line(round(c[0] - A(.6)), round(c[1] + A(1)), round(c[0] + A(.6)), round(c[1] + A(1)), M.OUT, 0);
    wline(r, h, ang, A(19.6), A(-4.6), A(18.8), A(-9.4), M.STEEL, 7, { only: 1 });
  });
});
/* 혈왕의 톱니 대검 */
bw('b_bloodsaw', { name: '혈왕의 톱니 대검', style: 'swing', carry: 'rest2h', len: 22.2 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-5.4), 0, A(.8), 0, A(.85), A(.85), M.DARK, { tex: function (u, v, sh) { return floor(u * 1.3) % 2 ? sh - 1 : sh; } });
    var p = W2(h, ang, A(-6.2), 0); r.ell(p[0], p[1], A(1.2), A(1.2), M.GEM, { flat: .5 });
    wpoly(r, h, ang, [A(.4), A(-4.4), A(2.6), A(-6.2), A(1.8), A(-3), A(1.8), A(3), A(2.6), A(6.2), A(.4), A(4.4), A(-.6), A(0)], M.GOLD, plateOpt({ n: [-.3, -.5, .8], bevel: 1 }));
  });
  r.part(function () {
    var pts = [A(1.8), A(-2.3)], a;
    for (a = 3; a < 20; a += 1.7) { pts.push(A(a), A(-2.3 + (a - 3) * .04), A(a + .85), A(-3.3 + (a - 3) * .05)); }
    pts.push(A(22.4), 0, A(20), A(1.9), A(1.8), A(2.2));
    wpoly(r, h, ang, pts, M.STEEL, plateOpt({ n: [-.25, -.5, .82], bevel: 1 }));
  });
  r.part(function () {
    wline(r, h, ang, A(2.4), A(.3), A(19.6), A(.4), M.GLOW, 6, { only: 1 });
    wline(r, h, ang, A(2.4), A(1), A(19), A(1), M.GLOW, 4, { only: 1 });
  }, { noLine: 1 });
});
/* 공허왕의 홀 */
bw('b_voidscepter', { name: '공허왕의 성좌 홀', style: 'cast', carry: 'scepter', len: 17.6 }, function (r, h, ang, s, o) {
  function A(v) { return v * s; }
  r.part(function () {
    wcap(r, h, ang, A(-7.4), 0, A(12.2), 0, A(.75), A(.75), M.DARK, { hi: .8 });
    [-6.6, -1.6, 5, 11.4].forEach(function (a) { wcap(r, h, ang, A(a), 0, A(a + .7), 0, A(1.05), A(1.05), M.GOLD, plateOpt()); });
  });
  r.part(function () {
    /* 초승달 받침 */
    var C = [[11.6, -3.6], [13.6, -4.8], [16.4, -4.2], [18, -2.2]], D = [[11.6, 3.6], [13.6, 4.8], [16.4, 4.2], [18, 2.2]];
    for (var i = 0; i < 3; i++) { wcap(r, h, ang, A(C[i][0]), A(C[i][1]), A(C[i + 1][0]), A(C[i + 1][1]), A(.75), A(.55), M.GOLD, plateOpt()); wcap(r, h, ang, A(D[i][0]), A(D[i][1]), A(D[i + 1][0]), A(D[i + 1][1]), A(.75), A(.55), M.GOLD, plateOpt({ bias: -.08 })); }
    wcap(r, h, ang, A(11.2), A(-3.6), A(11.2), A(3.6), A(.8), A(.8), M.GOLD, plateOpt());
  });
  r.part(function () {
    var c = W2(h, ang, A(15.2), 0); r.ell(c[0], c[1], A(2.6), A(2.6), M.DARK, { hi: .9 });
    r.ell(c[0] - A(.6), c[1] - A(.6), A(1.2), A(1.2), M.GLOW, { flat: .3 });
    r.put(round(c[0] - A(.9)), round(c[1] - A(.9)), M.WHITE, 7);
  });
});

/* ---------------- 보스 오라 · 공격 이펙트 ---------------- */
function bossAura(r, P, C) {
  var B = C.B, el = C.el, bb = P.bb, s = P.sc, k = s / BOSS_GEO, f = P.f, n = P.n, ph = f / n, i, q, x, y;
  if (!B.flying) {
    fxEll(r, (P.bx || 0) * .4, -.5, B.shadowW * .5, 4 * k, M.OUT, 0, 120, true);
    fxEll(r, (P.bx || 0) * .4, -.5, B.shadowW * .36, 2.8 * k, M.OUT, 0, 90, true);
  }
  if (!el || bb[2] < 0) return;
  var x0 = bb[0] - r.ox, y0 = bb[1] - r.oy, x1 = bb[2] - r.ox, y1 = bb[3] - r.oy, W = x1 - x0, H = y1 - y0, seed = B.seed * 3;
  var kind = B.auraKind || el.fx, N = round(10 * (B.auraDensity || 1));
  if (kind === 'flame' || kind === 'ember' || kind === 'drip') {
    for (i = 0; i < N; i++) {
      q = (ph + hash2(i, 1, seed)) % 1;
      x = round(lerp(x0 + 4, x1 - 4, hash2(i, 2, seed)) + sin(TAU * (q + i * .3)) * 3 * k);
      y = round(-2 - q * H * (.5 + hash2(i, 4, seed) * .5));
      var big = hash2(i, 3, seed) < .4, al = round(255 * (1 - q * .7));
      r.fx(x, y, M.GLOW, q < .4 ? 7 : 5, al, false); if (big) { r.fx(x + 1, y, M.GLOW, 5, al, false); r.fx(x, y + 1, M.GLOW, 4, al, false); r.fx(x + 1, y + 1, M.GLOW, 3, al, false); }
    }
    fxEll(r, (P.bx || 0) * .4, -.6, B.shadowW * .46, 3 * k, M.AURA, 2, 120, true, 'back');
  } else if (kind === 'smoke') {
    for (i = 0; i < 7; i++) {
      q = (ph + i / 7) % 1;
      x = lerp(-B.shadowW * .5, B.shadowW * .5, hash2(i, 7, seed)) + sin(TAU * q + i) * 3 * k;
      y = -2 * k - q * 10 * k;
      var rad = (2.2 + q * 3.2) * k;
      fxEll(r, x, y, rad, rad * .8, M.DARK, q < .5 ? 2 : 1, round(190 * (1 - q * .7)), true);
    }
    for (i = 0; i < 6; i++) { q = (ph + hash2(i, 5, seed)) % 1; r.fx(round(lerp(x0, x1, hash2(i, 6, seed))), round(-3 - q * H * .7), M.GLOW, 6, round(255 * (1 - q)), false); }
  } else if (kind === 'snow') {
    for (i = 0; i < N + 4; i++) {
      x = round(lerp(x0 - 6, x1 + 6, hash2(i, 5, seed))); y = round(lerp(y0, y1, hash2(i, 6, seed)) + ((f * 3 + i * 5) % 12));
      var st = (f + i) % 4;
      if (st === 0) { fxPlus(r, x, y, M.GLOW, 1, 255, false); } else if (st === 1) r.fx(x, y, M.WHITE, 7, 230, false); else if (st === 2) r.fx(x, y, M.GLOW, 5, 200, false);
    }
    fxEll(r, 0, -.6, B.shadowW * .5, 3 * k, M.GLOW, 4, 110, true, 'back');
  } else if (kind === 'spark') {
    for (var b = 0; b < 2 + (f % 2); b++) {
      var side = (b + f) % 2 ? 1 : -1, px = round(side > 0 ? x1 - 2 : x0 + 2), py = round(lerp(y0 + 10, y1 - 10, hash2(b, f, seed))), j;
      for (j = 0; j < 7; j++) {
        var nx = px + side * round((2 + hash2(j, f + b, seed) * 4) * k), ny = py + round(((j % 2 ? 3 : -3) + hash2(j, b, seed) * 2) * k);
        r.fxLine(px, py, nx, ny, M.GLOW, j < 3 ? 7 : 5, 255, false); r.fxLine(px, py + 1, nx, ny + 1, M.GLOW, 4, 160, false);
        px = nx; py = ny;
      }
    }
  } else if (kind === 'bubble' || kind === 'fly') {
    for (i = 0; i < N; i++) {
      q = (ph + i / N) % 1;
      x = round(lerp(x0 + 2, x1 - 2, hash2(i, 4, seed)) + sin(TAU * q + i) * 2 * k); y = round(-4 - q * H * .8);
      var rr = 1 + (i % 3);
      fxEll(r, x, y, rr + .5, rr + .5, M.GLOW, 4, 170, false, 'front'); fxEll(r, x, y, rr + .5, rr + .5, M.GLOW, 4, 120, false, 'back'); r.fx(x - 1, y - 1, M.WHITE, 7, 230, false);
    }
    fxEll(r, 0, -.6, B.shadowW * .55, 3.2 * k, M.AURA, 2, 140, true);
  } else if (kind === 'wisp') {
    for (i = 0; i < N; i++) {
      q = (ph + hash2(i, 1, seed)) % 1;
      x = round(lerp(x0 + 3, x1 - 3, hash2(i, 2, seed)) + sin(TAU * (q * 2 + i * .3)) * 3 * k); y = round(y1 - 6 * k - q * H * .9);
      var a2 = round(200 * (1 - q));
      r.fx(x, y, M.GLOW, 6, a2, false); r.fx(x, y + 1, M.GLOW, 4, a2, false); r.fx(x, y + 2, M.GLOW, 3, round(a2 * .6), false);
    }
  } else if (kind === 'star') {
    for (i = 0; i < N + 6; i++) {
      var st2 = (f + i * 3) % 5;
      x = round(lerp(x0 - 8, x1 + 8, hash2(i, 11, seed))); y = round(lerp(y0 - 4, y1 - 4, hash2(i, 12, seed)));
      if (st2 === 0) fxPlus(r, x, y, M.GLOW, 1, 255, false); else if (st2 === 1) r.fx(x, y, M.WHITE, 7, 255, false); else if (st2 === 2) r.fx(x, y, M.GLOW, 4, 200, false);
    }
    fxEll(r, 0, -.6, B.shadowW * .6, 3.6 * k, M.DARK, 1, 170, true);
  } else if (kind === 'rune' || kind === 'rock' || kind === 'mote') {
    var G3 = [[0, -2, -2, 0, 2, 0, 0, 2, -1, -1, 1, 1], [-2, -2, 2, -2, 0, 0, 0, 2, -1, 2, 1, 2], [-2, 2, 2, 2, 0, -2, 0, 0, -2, -1, 2, -1]];
    for (i = 0; i < 4; i++) {
      var an = TAU * (ph + i / 4), R1 = B.shadowW * .62;
      x = round(cos(an) * R1); y = round(-H * .45 + sin(an) * 4 * k);
      var bk = sin(an) < -.2, g = G3[i % 3];
      if (kind === 'rock') { fxEll(r, x, y, 2.4 * k, 2 * k, M.STONE, bk ? 2 : 4, 255, bk); r.fx(x - 1, y - 1, M.STONE, 6, 255, bk); }
      else { for (var m = 0; m < g.length; m += 2) r.fx(x + g[m], y + g[m + 1], M.GLOW, 6, bk ? 150 : 255, bk); r.fx(x, y, M.WHITE, 7, bk ? 150 : 255, bk); }
    }
  }
}
/* 공격 순간 이펙트: 충격파·베기 잔상·관통·포효·기 모으기·발사·소멸 */
function bossPost(r, P, C) {
  var B = C.B, s = P.sc, k = s / BOSS_GEO, t = P.fxT, i, a, x, y, gm = C.el ? M.GLOW : M.WHITE;
  if (!P.fx) return;
  if (P.fx === 'impact') {
    var tip = P.tip || P.armW.hand, cx = tip[0], R = (14 + t * 56) * k, al = round(255 * (1 - t * .55));
    /* 바닥 충격 고리 (두께 2~3px) */
    for (var q2 = 0; q2 < 3; q2++) {
      fxEll(r, cx, -1, R - q2, R * .24 - q2 * .5, q2 ? gm : M.WHITE, q2 ? 6 : 7, al, false, 'front');
      fxEll(r, cx, -1, R - q2, R * .24 - q2 * .5, gm, 5, round(al * .8), true, 'back');
    }
    fxEll(r, cx, -1, R * .72, R * .17, gm, 5, round(al * .6), false, 'front');
    fxEll(r, cx, -1, R * .9, R * .2, gm, 3, round(al * .35), true);
    /* 먼지 구름 */
    for (i = 0; i < 9; i++) { a = PI * (i / 8); var dr = R * (.55 + .45 * hash2(i, 2, 3)); var pr = (5 + t * 7 + hash2(i, 4, 3) * 3) * k; fxEll(r, cx + cos(a) * dr, -1 - sin(a) * dr * .22 - pr * .6, pr, pr * .75, M.STONE, i % 2 ? 4 : 5, round(210 * (1 - t * .6)), i % 3 !== 0); }
    /* 파편 */
    for (i = 0; i < 14; i++) {
      a = -PI * (.1 + .8 * hash2(i, 6, 9)); var sp = (18 + hash2(i, 5, 9) * 30) * k, tt = .25 + t * .75;
      x = round(cx + cos(a) * sp * tt * 1.6); y = round(-2 + sin(a) * sp * 1.5 * tt + 34 * k * tt * tt);
      if (y > -1) continue;
      var big2 = i % 3 === 0;
      r.fx(x, y, M.STONE, 5, 255, false); r.fx(x + 1, y, M.STONE, 3, 255, false); r.fx(x, y + 1, M.STONE, 3, 255, false); r.fx(x + 1, y + 1, M.STONE, 2, 255, false);
      if (big2) { r.fx(x + 2, y, M.STONE, 3, 255, false); r.fx(x + 2, y + 1, M.STONE, 2, 255, false); r.fx(x, y + 2, M.OUT, 0, 255, false); r.fx(x + 1, y + 2, M.OUT, 0, 255, false); r.fx(x + 2, y + 2, M.OUT, 0, 255, false); }
      else { r.fx(x, y + 2, M.OUT, 0, 255, false); r.fx(x + 1, y + 2, M.OUT, 0, 255, false); }
    }
    /* 균열 */
    if (t > .3) for (i = 0; i < 5; i++) { a = (i - 2) * .5; var L = (6 + i % 2 * 5) * k * min(1, t * 1.4); r.fxLine(cx, -1, cx + cos(PI + a) * L * 1.8, -1 + abs(sin(a)) * 2 * k, M.OUT, 0, 230, false); r.fxLine(cx, 0, cx + cos(PI + a) * L * 1.2, 0, gm, 6, 200, false); }
    /* 섬광 */
    if (t < .1) { fxEll(r, cx, -4 * k, 7 * k, 5 * k, M.WHITE, 7, 230, false); fxEll(r, cx, -4 * k, 11 * k, 8 * k, gm, 6, 150, false); }
  } else if (P.fx === 'slash') {
    var tp = P.tip || P.armW.hand;
    for (i = 0; i < 6; i++) { a = PI + (i - 2.5) * .22; var l1 = (4 + i % 3 * 3) * k * (1 + t); r.fxLine(tp[0] - 2 * k, tp[1], tp[0] + cos(a) * l1 * 3, tp[1] + sin(a) * l1, i % 2 ? M.WHITE : gm, i % 2 ? 7 : 6, round(255 * (1 - t * .6)), false); }
  } else if (P.fx === 'pierce') {
    var tq = P.tip || P.armW.hand;
    for (i = -1; i <= 1; i++) r.fxLine(tq[0], tq[1] + i * 2 * k, tq[0] - (16 + t * 10) * k, tq[1] + i * 1.2 * k, i ? gm : M.WHITE, i ? 6 : 7, 230, false);
    fxEll(r, tq[0] - (4 + t * 12) * k, tq[1], (3 + t * 3) * k, (5 + t * 4) * k, gm, 6, round(230 * (1 - t * .5)), false, 'front');
    fxEll(r, tq[0] - (4 + t * 12) * k, tq[1], (3 + t * 3) * k, (5 + t * 4) * k, gm, 5, round(200 * (1 - t * .5)), false, 'back');
  } else if (P.fx === 'roar') {
    var hd = P.head, cx2 = hd[0] - B.headR * .8, cy2 = hd[1];
    for (i = 0; i < 3; i++) {
      var rr = (6 + (t * 3 - i * .6) * 14) * k;
      if (rr < 3 * k || t * 3 - i * .6 < 0) continue;
      var aa = round(230 * max(0, 1 - (t * 3 - i * .6) / 3));
      for (a = PI * .55; a <= PI * 1.45; a += .02) r.fx(round(cx2 + cos(a) * rr), round(cy2 + sin(a) * rr * 1.1), i ? gm : M.WHITE, i ? 6 : 7, aa, false);
    }
    for (i = 0; i < 10; i++) { a = TAU * hash2(i, 1, 4); var dd = (8 + t * 30 * hash2(i, 2, 4)) * k; r.fx(round(P.hip[0] + cos(a) * dd * 1.6), round(P.hip[1] * .6 + sin(a) * dd), gm, 7, round(255 * (1 - min(1, t))), false); }
  } else if (P.fx === 'charge') {
    var tc = P.tip || P.armW.hand, rad = (3 + t * 4) * k;
    fxEll(r, tc[0], tc[1], rad * 1.8, rad * 1.8, gm, 4, 110, false);
    fxEll(r, tc[0], tc[1], rad, rad, gm, 6, 230, false);
    fxEll(r, tc[0], tc[1], rad * .45, rad * .45, M.WHITE, 7, 255, false);
    for (i = 0; i < 10; i++) { a = TAU * i / 10 + t * 2; var d1 = (14 - t * 8) * k; r.fxLine(tc[0] + cos(a) * d1, tc[1] + sin(a) * d1, tc[0] + cos(a) * (d1 - 3 * k), tc[1] + sin(a) * (d1 - 3 * k), gm, 6, 220, false); }
  } else if (P.fx === 'blast') {
    var tb = P.tip || P.armW.hand, bxp = tb[0] - (6 + t * 34) * k, rb = (5 + t * 3) * k, ab = round(255 * (1 - t * .4));
    for (i = 0; i < 4; i++) { var tr2 = rb * (1 + i * .6); fxEll(r, bxp + i * 5 * k, tb[1], tr2, tr2 * .9, gm, 6 - i, round(ab * (1 - i * .22)), false); }
    fxEll(r, bxp, tb[1], rb * .55, rb * .5, M.WHITE, 7, ab, false);
    for (i = 0; i < 6; i++) r.fxLine(bxp + rb, tb[1] + (i - 2.5) * 2 * k, bxp + rb + (10 + i % 3 * 6) * k, tb[1] + (i - 2.5) * 2.6 * k, gm, 5, 180, false);
  } else if (P.fx === 'dissolve') {
    var bb = P.bb;
    for (i = 0; i < 40; i++) {
      x = round(lerp(bb[0], bb[2], hash2(i, 1, 6)) - r.ox); var y0 = lerp(bb[1], bb[3], hash2(i, 2, 6)) - r.oy;
      y = round(y0 - t * 20 * k * (.4 + hash2(i, 3, 6)));
      r.fx(x, y, i % 3 ? gm : M.WHITE, i % 3 ? 5 : 7, round(255 * (1 - t * .5)), false);
    }
  }
}

/* ---------------- 보스 굽기 ---------------- */

/* ---- 71-bosses-giants.js ---- */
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

/* ---- 72-bosses-dragon.js ---- */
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

/* ---- 90-api.js ---- */
/* ==========================================================================
 * 90-api : 굽기(bake)·프레임 자르기·크기 조절 (DOM 없이 RGBA 로 동작)
 *  - 프레임마다 그림이 있는 영역만 잘라 내고, 발 기준점(ax, ay)을 함께 기록한다.
 *  - 크기는 "도트를 키우는" 게 아니라 뼈대 길이를 키워 다시 찍는다(도트 굵기 그대로).
 * ========================================================================== */
var EXTENT_KEYS = ['hipY', 'hipW', 'thigh', 'shin', 'torsoH', 'shW', 'shDX', 'upper', 'fore', 'armReach', 'headDX', 'headDY', 'headR', 'stride', 'lift', 'ankleH', 'cx', 'shadowW', 'chestX', 'hipX', 'bodyY', 'neckX', 'neckY', 'hover'];
var DRAGON_KEYS = ['hipY', 'torsoH', 'headDY', 'headR', 'upper', 'fore', 'armReach', 'shadowW'];

/* 몸 비율은 그대로, 크기만 k 배 (정예·보스 크기 조절 공용) */
function scaleBody(B0, k) {
  k = round(k * 1000) / 1000;
  if (k === 1) return B0;
  var id = '_s' + k;
  if (B0[id]) return B0[id];
  var B = {}, p;
  for (p in B0) if (p.charAt(0) !== '_') B[p] = B0[p];
  (B0.rig === 'dragon' ? DRAGON_KEYS : EXTENT_KEYS).forEach(function (q) { if (B0[q] != null) B[q] = B0[q] * k; });
  B.sc = B0.sc * k; B.box = [round(B0.box[0] * k), round(B0.box[1] * k)]; B._ws = null;
  B0[id] = B;
  return B;
}
function eliteBody(B0, k) { return scaleBody(B0, k); }
function findBody(key) { for (var i = 0; i < BODIES.length; i++) if (BODIES[i].key === key || i === key) return BODIES[i]; return null; }
function findElement(key) { if (key == null || key === 'none') return null; if (typeof key === 'number') return ELEMENTS[key] || null; return ELEMENTS[ELEMENT_INDEX[key]] || null; }

/* spec 정규화: 그 몸에 없는 파츠는 '없음'으로 */
function normSpec(o) {
  var B = findBody(o.body == null ? 'goblin' : o.body) || BODIES[0];
  var g = B.gear || {};
  var w = o.weapon || (g.weapons ? g.weapons[0] : 'none');
  if (B.noWeapon || !WEAPONS[w] || w.indexOf('b_') === 0) w = B.noWeapon ? 'none' : (WEAPONS[w] && w.indexOf('b_') !== 0 ? w : 'none');
  var sh = o.shield || 'none', so = o.shoulder || 'none', hm = o.helm || 'none';
  return {
    body: B.key, weapon: w,
    shield: B.noShield || !SHIELDS[sh] ? 'none' : sh,
    shoulder: B.noShoulder || !SHOULDERS[so] ? 'none' : so,
    helm: B.helmAt && HELMS[hm] ? hm : 'none',
    element: findElement(o.element) ? findElement(o.element).key : 'none',
    elite: !!o.elite, variant: o.variant | 0
  };
}
function specKey(s) { return [s.body, s.weapon, s.shield, s.shoulder, s.helm, s.element, s.elite ? 1 : 0, s.variant].join('|'); }

/* 일반·정예 몬스터 한 조합 굽기 (한 번에) */
function bakeSpec(spec, opt) { return specJob(spec, opt).run(); }

/* 프레임 하나: 그림이 있는 영역만 잘라 기준점과 함께 */
function trimFrame(r, rgba) {
  var w = r.w, h = r.h, x0 = w, y0 = h, x1 = -1, y1 = -1, x, y;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (rgba[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = r.ox; y0 = r.oy; x1 = x0; y1 = y0; }
  var W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint8ClampedArray(W * H * 4);
  for (y = 0; y < H; y++) {
    var si = ((y0 + y) * w + x0) * 4;
    d.set(rgba.subarray(si, si + W * 4), y * W * 4);
  }
  /* 몸(이펙트 제외) 꼭대기: 체력바 위치용 */
  var top = r.oy, px = r.px;
  for (y = 0; y < h && top === r.oy; y++) for (x = 0; x < w; x++) if (px[y * w + x]) { top = y; break; }
  return { w: W, h: H, ax: r.ox - x0, ay: r.oy - y0, d: d, top: r.oy - top };
}

/* 한 조합을 프레임 단위로 굽는 작업 (화면이 멈추지 않게 조금씩 나눠 굽기 가능) */
function BakeJob(B0, B, G, el, elite, variant, opt) {
  opt = opt || {};
  var Wd = WEAPONS[G.weapon] || WEAPONS.none; G.style = B.attackStyle || Wd.style; G.carry = B.carry || Wd.carry;
  var anims = opt.anims || B0.anims || ANIM_ORDER, todo = [], out;
  this.B = B; this.G = G; this.el = el; this.elite = elite; this.variant = variant | 0;
  this.pal = buildPalette(B0, el, { elite: elite });
  this.render = B0.render || renderBiped;
  out = this.out = { name: B0.name, anims: anims.slice(), counts: {}, frames: {}, stand: 0, l: 0, r: 0, t: 0, b: 0 };
  anims.forEach(function (an) {
    var n = (B0.frames && B0.frames[an]) || ANIMS[an] || 0;
    out.frames[an] = []; out.counts[an] = n;
    for (var f = 0; f < n; f++) todo.push([an, f]);
  });
  this.todo = todo; this.i = 0; this.done = !todo.length;
}
BakeJob.prototype.step = function () {
  if (this.done) return true;
  var it = this.todo[this.i++], an = it[0], o = this.out;
  var res = this.render(this.B, this.G, this.el, this.elite, an, it[1], this.variant);
  var fr = trimFrame(res.r, rasterToRGBA(res.r, this.pal, res.P.alpha));
  if (!o.stand && (an === 'idle' || an === 'walk')) o.stand = fr.top;
  o.l = max(o.l, fr.ax); o.r = max(o.r, fr.w - fr.ax); o.t = max(o.t, fr.ay); o.b = max(o.b, fr.h - fr.ay);
  o.frames[an].push(fr);
  if (this.i >= this.todo.length) { this.done = true; if (!o.stand) o.stand = o.t; }
  return this.done;
};
BakeJob.prototype.run = function () { while (!this.done) this.step(); return this.out; };
function bakeBody(B0, B, G, el, elite, variant, opt) { return new BakeJob(B0, B, G, el, elite, variant, opt).run(); }

/* 작업 만들기: 몬스터 spec / 보스 key */
function specJob(spec, opt) {
  opt = opt || {};
  var B0 = findBody(spec.body), el = findElement(spec.element), elite = spec.elite;
  var k = (opt.size || 1) * (elite ? (opt.eliteScale || B0.eliteScale || 1.18) : 1);
  var j = new BakeJob(B0, scaleBody(B0, k), { weapon: spec.weapon, shield: spec.shield, shoulder: spec.shoulder, helm: spec.helm }, el, elite, spec.variant, opt);
  j.out.key = specKey(spec); j.out.spec = spec;
  return j;
}
function bossJob(key, opt) {
  opt = opt || {};
  var B0 = findBoss(key);
  if (!B0) throw new Error('보스 없음: ' + key);
  var j = new BakeJob(B0, scaleBody(B0, opt.size || 1), { weapon: B0.weapon || 'none', shield: 'none', shoulder: 'none', helm: 'none' }, findElement(B0.element), false, 0, opt);
  j.out.key = B0.key; j.out.title = B0.title; j.out.boss = true;
  return j;
}

/* 같은 칸 크기로 맞추기(시트·미리보기용): 기준점이 모든 칸에서 같은 자리 */
function uniformFrames(baked, anims) {
  anims = anims || baked.anims;
  var l = 0, r = 0, t = 0, b = 0;
  anims.forEach(function (an) { (baked.frames[an] || []).forEach(function (fr) { l = max(l, fr.ax); r = max(r, fr.w - fr.ax); t = max(t, fr.ay); b = max(b, fr.h - fr.ay); }); });
  var half = max(l, r), W = half * 2, H = t + b, out = { w: W, h: H, ax: half, ay: t, frames: {}, anims: anims.slice(), counts: {} };
  anims.forEach(function (an) {
    out.frames[an] = (baked.frames[an] || []).map(function (fr) { return padFrame(fr, W, H, half, t); });
    out.counts[an] = out.frames[an].length;
  });
  return out;
}
function padFrame(fr, W, H, ax, ay) {
  var d = new Uint8ClampedArray(W * H * 4), ox = ax - fr.ax, oy = ay - fr.ay;
  for (var y = 0; y < fr.h; y++) {
    var Y = oy + y; if (Y < 0 || Y >= H) continue;
    var x0 = max(0, -ox), x1 = min(fr.w, W - ox);
    if (x1 > x0) d.set(fr.d.subarray((y * fr.w + x0) * 4, (y * fr.w + x1) * 4), (Y * W + ox + x0) * 4);
  }
  return d;
}

/* 보스 굽기 (크기 조절 가능: size 1 = 화면 2배에서 약 370~480px 키) */
function bakeBoss(key, opt) { return bossJob(key, opt).run(); }

/* ---- 95-catalog.js ---- */
/* ==========================================================================
 * 95-catalog : 3,000종+ 이름 붙은 몬스터 목록 + R10 칸 배치표
 *  - 체형 25 × (체형마다 무기·방패·어깨·투구 장비 조합 최대 12) × 속성 15(무속성+14)
 *  - 같은 조합에 정예 표시를 붙이면 두 배.
 * ========================================================================== */
var ROLE_BY_WEAPON = {
  none: '', dagger: '척후병', sword: '검사', scimitar: '약탈자', axe: '도끼병', mace: '철퇴병', club: '몽둥이꾼', spear: '창병',
  scythe: '낫잡이', hammer: '망치병', cleaver: '도살자', staff: '주술사', flail: '도리깨병', greatsword: '대검사', trident: '작살꾼', boneclub: '뼈몽둥이꾼'
};
var BARE_ROLE = { demon: '파괴자', gargoyle: '석상 파수꾼', golem: '바위 거인', ghoul: '시체 사냥꾼', werewolf: '사냥꾼', zombie: '떠돌이', mummy: '왕릉 수호자', hellhound: '', spider: '', harpy: '사냥꾼', batdemon: '흡혈 박쥐' };
var QUAD_ARMOR = { none: '', round: '가죽 갑주', spiked: '가시 갑주', tower: '철갑' };
var SIZE_TIER = { S: 1, M: 2, L: 3, XL: 4 };
var HEAVY = { greatsword: 1, hammer: 1, flail: 1, scythe: 1, tower: 1 };
var ELEMENT_KEYS = ['none'].concat(ELEMENTS.map(function (e) { return e.key; }));
var NUMERAL = ['', ' Ⅱ', ' Ⅲ', ' Ⅳ', ' Ⅴ', ' Ⅵ'];

function sortedBodies() {
  return BODIES.slice().sort(function (a, b) { return (a.order || BODIES.indexOf(a) + 1) - (b.order || BODIES.indexOf(b) + 1); });
}
function uniq(a) { var o = [], s = {}; (a || []).forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }

/* 체형 하나의 모든 장비 모양(중복 없는) */
function bodyLooks(B) {
  var g = B.gear || {};
  var W = B.noWeapon ? ['none'] : uniq(g.weapons && g.weapons.length ? g.weapons : ['none']);
  var S = B.noShield ? ['none'] : uniq(g.shields || ['none']);
  var SH = B.noShoulder ? ['none'] : uniq(g.shoulders || ['none']);
  var H = B.helmAt ? uniq(g.helms || ['none']) : ['none'];
  var out = [];
  W.forEach(function (w) {
    (w === 'staff' ? [0, 1] : [0]).forEach(function (v) {
      S.forEach(function (s) { SH.forEach(function (sh) { H.forEach(function (h) { out.push({ weapon: w, shield: s, shoulder: sh, helm: h, variant: v }); }); }); });
    });
  });
  return out;
}
/* 고르게 섞이도록 덜 쓴 장비부터 골라 최대 n개 */
function pickLoadouts(B, n) {
  var all = bodyLooks(B), used = {}, out = [];
  function u(k) { return used[k] || 0; }
  while (out.length < n && all.length) {
    var best = -1, bs = 1e9;
    for (var i = 0; i < all.length; i++) {
      var L = all[i], sc = u('w' + L.weapon + L.variant) * 8 + u('s' + L.shield) * 3 + u('o' + L.shoulder) * 2 + u('h' + L.helm);
      if (sc < bs) { bs = sc; best = i; }
    }
    var p = all.splice(best, 1)[0];
    used['w' + p.weapon + p.variant] = u('w' + p.weapon + p.variant) + 1; used['s' + p.shield] = u('s' + p.shield) + 1;
    used['o' + p.shoulder] = u('o' + p.shoulder) + 1; used['h' + p.helm] = u('h' + p.helm) + 1;
    out.push(p);
  }
  return out;
}
function roleName(B, L) {
  if (B.rig === 'quad') return QUAD_ARMOR[L.shield] || '';
  var r = L.weapon === 'none' ? (BARE_ROLE[B.key] || '') : ROLE_BY_WEAPON[L.weapon] || '';
  if (L.shield !== 'none' && r) r = '방패 ' + r;
  if (L.weapon === 'staff' && L.variant) r = '해골 ' + r;
  return r;
}

var CATALOG = null, CATALOG_STATS = null;
function buildCatalog(perBody) {
  if (CATALOG && !perBody) return CATALOG;
  perBody = perBody || 12;
  var list = [], combos = 0, looksTotal = 0;
  sortedBodies().forEach(function (B) {
    var looks = bodyLooks(B).length;
    looksTotal += looks; combos += looks * ELEMENT_KEYS.length * 2;
    var lo = pickLoadouts(B, perBody), seen = {};
    lo.forEach(function (L, li) {
      var role = roleName(B, L);
      ELEMENT_KEYS.forEach(function (ek) {
        var el = findElement(ek), base = (el ? el.name + ' ' : '') + B.name + (role ? ' ' + role : '');
        var k = seen[base] = (seen[base] || 0) + 1;
        var tier = min(5, (SIZE_TIER[B.size] || 2) + (HEAVY[L.weapon] || HEAVY[L.shield] ? 1 : 0) + (el ? 1 : 0));
        list.push({
          id: list.length, name: base + (k > 1 ? NUMERAL[k - 1] || ' ' + k : ''), body: B.key, bodyName: B.name, size: B.size,
          weapon: L.weapon, shield: L.shield, shoulder: L.shoulder, helm: L.helm, variant: L.variant,
          element: ek, elementName: el ? el.name : '무속성', loadout: li, tier: tier,
          code: [B.key, L.weapon, L.shield, L.shoulder, L.helm, ek].join('.') + (L.variant ? '.v' + L.variant : '')
        });
      });
    });
  });
  CATALOG = list;
  CATALOG_STATS = { bodies: BODIES.length, elements: ELEMENTS.length, looks: looksTotal, catalog: list.length, catalogWithElite: list.length * 2, combos: combos };
  return list;
}

/* ---------------- R10 몬스터 칸 배치표 (10줄 × 10칸 = skin 0~99) ----------------
 * R10: skin = 줄*10 + 칸. 줄 = 종족(고블린·비행수·오크·공성대·타이탄·흑마법사·돌진수·저격수·해골병·심연 기사),
 * 칸이 클수록 뒤 웨이브. 앞 칸은 무속성, 뒤로 갈수록 속성이 붙는다. */
function R(body, weapon, shield, shoulder, helm, element, variant) { return { body: body, weapon: weapon || 'none', shield: shield || 'none', shoulder: shoulder || 'none', helm: helm || 'none', element: element || 'none', variant: variant | 0 }; }
function RB(key) { return { boss: key }; }
var R10_ROWS = [
  [R('goblin', 'dagger', 0, 0, 'cap'), R('goblin', 'club', 'buckler', 'leather'), R('goblin', 'spear', 'round', 0, 'hood', 'earth'), R('goblin', 'scimitar', 0, 'fur', 'hood', 'fire'), R('goblin', 'axe', 'round', 'leather', 'cap', 'venom'),
   R('goblin', 'cleaver', 'buckler', 'fur', 0, 'frost'), R('goblin', 'sword', 'round', 'leather', 'hood', 'storm'), R('goblin', 'flail', 'buckler', 'fur', 'cap', 'plague'), R('goblin', 'scimitar', 'round', 'leather', 'hood', 'shadow'), R('goblin', 'cleaver', 'round', 'fur', 'cap', 'magma')],
  [R('harpy'), R('batdemon'), R('harpy', 'spear', 0, 0, 0, 'wind'), R('batdemon', 'dagger', 0, 0, 0, 'blood'), R('harpy', 'dagger', 0, 0, 0, 'storm'),
   R('batdemon', 0, 0, 0, 0, 'shadow'), R('harpy', 'trident', 0, 0, 0, 'frost'), R('batdemon', 'dagger', 0, 0, 0, 'fire'), R('harpy', 'spear', 0, 0, 0, 'arcane'), R('batdemon', 0, 0, 0, 0, 'void')],
  [R('orc', 'axe', 'round', 'iron'), R('orc', 'club', 'round', 'leather', 'cap'), R('orc', 'mace', 'spiked', 'iron', 'horned', 'fire'), R('orc', 'cleaver', 'round', 'fur', 'cap', 'earth'), R('orc', 'hammer', 'tower', 'iron', 'horned', 'frost'),
   R('orc', 'spear', 'spiked', 'spiked', 'cap', 'venom'), R('orc', 'flail', 'tower', 'bone', 'horned', 'blood'), R('orc', 'axe', 'spiked', 'spiked', 'horned', 'magma'), R('orc', 'mace', 'tower', 'iron', 'cap', 'storm'), R('orc', 'flail', 'spiked', 'bone', 'horned', 'shadow')],
  [R('ogre', 'club', 0, 'fur'), R('troll', 'club', 'round', 'fur'), R('ogre', 'hammer', 0, 'iron', 0, 'earth'), R('golem', 0, 0, 0, 0, 'earth'), R('troll', 'spear', 'round', 'bone', 0, 'venom'),
   R('ogre', 'boneclub', 0, 'bone', 0, 'blood'), R('golem', 'hammer', 0, 0, 0, 'magma'), R('troll', 'hammer', 0, 'fur', 0, 'frost'), R('ogre', 'cleaver', 0, 'iron', 0, 'fire'), R('golem', 'club', 0, 0, 0, 'arcane')],
  [RB('titan'), RB('tyrant'), RB('king_flame'), RB('king_frost'), RB('king_storm'), RB('king_venom'), RB('king_bone'), RB('king_blood'), RB('wraithlord'), RB('king_void')],
  [R('necromancer', 'staff'), R('cultist', 'dagger'), R('necromancer', 'staff', 0, 0, 0, 'shadow', 1), R('cultist', 'staff', 0, 0, 0, 'fire'), R('devil', 'staff', 0, 0, 0, 'blood'),
   R('necromancer', 'scythe', 0, 'bone', 0, 'soul'), R('cultist', 'scythe', 0, 'bone', 0, 'arcane'), R('mummy', 'staff', 0, 0, 0, 'plague'), R('sporefiend', 'staff', 0, 'leather', 0, 'venom'), R('necromancer', 'staff', 0, 'bone', 0, 'void', 1)],
  [R('hellhound'), R('hellhound', 0, 'round', 0, 0, 'fire'), R('werewolf'), R('hellhound', 0, 'spiked', 0, 0, 'magma'), R('werewolf', 'axe', 0, 'leather', 0, 'blood'),
   R('hellhound', 0, 'tower', 0, 0, 'shadow'), R('minotaur', 'axe', 0, 'iron', 0, 'earth'), R('werewolf', 'scimitar', 0, 'spiked', 0, 'frost'), R('hellhound', 0, 'spiked', 'bone', 0, 'soul'), R('minotaur', 'greatsword', 0, 'spiked', 0, 'storm')],
  [R('lizardman', 'spear'), R('lizardman', 'trident', 'buckler'), R('devil', 'trident', 0, 0, 0, 'fire'), R('lizardman', 'spear', 'round', 'leather', 0, 'venom'), R('spider', 0, 0, 0, 0, 'venom'),
   R('devil', 'spear', 0, 'spiked', 0, 'storm'), R('lizardman', 'trident', 'kite', 'bone', 0, 'frost'), R('spider', 0, 0, 'spiked', 0, 'shadow'), R('devil', 'dagger', 'buckler', 'bone', 0, 'arcane'), R('lizardman', 'spear', 'kite', 'leather', 0, 'wind')],
  [R('skeleton', 'sword'), R('zombie'), R('skeleton', 'spear', 'round', 'bone', 'cap'), R('ghoul', 'cleaver', 0, 0, 0, 'blood'), R('skeleton', 'axe', 'kite', 'iron', 'horned', 'frost'),
   R('mummy', 0, 0, 0, 0, 'plague'), R('skeleton', 'scythe', 'skull', 'bone', 'crown', 'soul'), R('zombie', 'cleaver', 0, 0, 0, 'venom'), R('skeleton', 'greatsword', 0, 'spiked', 'horned', 'shadow'), R('ghoul', 'scimitar', 0, 0, 0, 'void')],
  [R('darkknight', 'sword', 'kite', 'iron'), R('wraith', 'sword', 'kite', 'spiked', 0, 'soul'), R('darkknight', 'mace', 'tower', 'spiked', 0, 'fire'), R('demon', 'axe', 'spiked', 'spiked', 0, 'magma'), R('wraith', 'greatsword', 0, 'iron', 0, 'shadow'),
   R('gargoyle', 'spear', 0, 0, 0, 'earth'), R('darkknight', 'greatsword', 0, 'iron', 0, 'blood'), R('abomination', 'cleaver', 0, 'bone', 0, 'plague'), R('demon', 'scythe', 'skull', 'bone', 0, 'void'), R('darkknight', 'flail', 'spiked', 'spiked', 0, 'arcane')]
];
/* R10 보스(시련) 순서: 보통 시련 / 15웨이브마다 큰 보스 */
var R10_BOSSES = { normal: ['titan', 'king_flame', 'king_frost', 'king_storm', 'king_venom', 'king_bone', 'king_blood', 'king_void', 'wraithlord', 'tyrant'], big: ['firedragon', 'tyrant', 'darkdragon', 'titan'] };

/* ---- 97-pack.js ---- */
/* ==========================================================================
 * 97-pack : 브라우저용 — 캔버스·캐시·그리기·시트·백그라운드 굽기
 *  - 캔버스는 1도트=1px 원본으로 보관하고, 그릴 때 정수배(기본 2배)로 키운다.
 *  - 그릴 때는 항상 imageSmoothingEnabled=false, 좌표는 정수로 반올림 → 절대 뭉개지지 않음.
 * ========================================================================== */
var HAS_DOM = typeof document !== 'undefined' && !!document.createElement;
var FPS = { walk: 10, idle: 6, attack: 12, block: 8, hurt: 10, die: 8, special: 10 };
var CACHE = {};
var FACTORY_REF = null; /* 빌드 래퍼가 넣어 줌(워커 생성용) */

function nowMs() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); }
function makeCanvas(w, h) {
  if (HAS_DOM) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  return null;
}
function rgbaToCanvas(d, w, h, k) {
  k = k || 1;
  var W = w * k, H = h * k, c = makeCanvas(W, H);
  if (!c) return null;
  var x = c.getContext('2d'), data = k === 1 ? d : scaleRGBA(d, w, h, k), img;
  try { img = new ImageData(data, W, H); } catch (e) { img = x.createImageData(W, H); img.data.set(data); }
  x.putImageData(img, 0, 0);
  return c;
}
function noSmooth(ctx) {
  ctx.imageSmoothingEnabled = false;
  if ('mozImageSmoothingEnabled' in ctx) ctx.mozImageSmoothingEnabled = false;
  if ('webkitImageSmoothingEnabled' in ctx) ctx.webkitImageSmoothingEnabled = false;
}

/* ---------------- 스프라이트 ---------------- */
function Sprite(baked, opt) {
  opt = opt || {};
  this.key = baked.key; this.name = baked.name; this.title = baked.title || ''; this.boss = !!baked.boss;
  this.spec = baked.spec || null; this.size = opt.size || 1;
  this.scale = opt.scale || 2;
  this.anims = {}; this.counts = {}; this.list = [];
  this.stand = 0; this.l = 0; this.r = 0; this.t = 0; this.b = 0;
  this.keepRGBA = !!opt.keepRGBA;
  this.add(baked);
}
Sprite.prototype.add = function (baked) {
  var self = this;
  baked.anims.forEach(function (an) {
    if (self.anims[an]) return;
    self.anims[an] = (baked.frames[an] || []).map(function (fr) {
      return { c: rgbaToCanvas(fr.d, fr.w, fr.h, 1), w: fr.w, h: fr.h, ax: fr.ax, ay: fr.ay, d: self.keepRGBA || !HAS_DOM ? fr.d : null };
    });
    self.counts[an] = self.anims[an].length; self.list.push(an);
  });
  if (!this.stand || baked.anims.indexOf('walk') >= 0 || baked.anims.indexOf('idle') >= 0) this.stand = max(this.stand, baked.stand || 0);
  this.l = max(this.l, baked.l); this.r = max(this.r, baked.r); this.t = max(this.t, baked.t); this.b = max(this.b, baked.b);
  this.height = this.stand * this.scale;
  return this;
};
Sprite.prototype.has = function (anim) { return !!this.anims[anim]; };
Sprite.prototype.frame = function (anim, i) {
  var a = this.anims[anim] || this.anims.idle || this.anims.walk || this.anims[this.list[0]];
  if (!a || !a.length) return null;
  i = i | 0; i %= a.length; if (i < 0) i += a.length;
  return a[i];
};
/* t초 시점의 프레임 번호 (loop=false 면 마지막 프레임에서 멈춤) */
Sprite.prototype.frameAt = function (anim, t, loop, fps) {
  var n = this.counts[anim] || 1, f = floor(max(0, t) * (fps || FPS[anim] || 8));
  return loop === false ? min(n - 1, f) : f % n;
};
Sprite.prototype.duration = function (anim, fps) { return (this.counts[anim] || 0) / (fps || FPS[anim] || 8); };
Sprite.prototype.draw = function (ctx, anim, i, x, y, opt) { drawSprite(ctx, this, anim, i, x, y, opt); return this; };
/* 흰 실루엣(피격 번쩍임) */
Sprite.prototype.white = function (fr) {
  if (fr.white || !fr.c || !HAS_DOM) return fr.white || null;
  var c = makeCanvas(fr.w, fr.h), x = c.getContext('2d');
  x.drawImage(fr.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, fr.w, fr.h);
  return (fr.white = c);
};
/* 미리 k배 키운 캔버스 (원본 엔진이 그림을 그대로 1:1로 그리는 경우용) */
Sprite.prototype.scaled = function (anim, k, pad) {
  var id = '_k' + k + '_' + (pad == null ? 'n' : pad), a = this.anims[anim];
  if (!a) return null;
  if (a[id]) return a[id];
  return (a[id] = a.map(function (fr) { return padScaled(fr, k, pad); }));
};
/* 발 기준점이 가로 가운데·아래에서 pad px 위에 오도록 정수배로 키운 캔버스 */
function padScaled(fr, k, pad) {
  var ax = fr.ax * k, ay = fr.ay * k, w = fr.w * k, h = fr.h * k;
  var half = max(ax, w - ax), W = half * 2, H = pad == null ? h : ay + pad;
  var c = makeCanvas(max(2, W), max(2, H)), x = c.getContext('2d');
  noSmooth(x);
  x.drawImage(fr.c, half - ax, 0, w, h);
  c.ax = half; c.ay = pad == null ? ay : H - pad;
  return c;
}

/* ---------------- 그리기 ---------------- */
/* (x, y) = 발 위치(화면 px). opt: { scale:정수배, flip:true면 오른쪽 보기, alpha, flash:0~1 흰 번쩍임 } */
function drawSprite(ctx, sp, anim, i, x, y, opt) {
  opt = opt || {};
  var fr = sp.frame(anim, i);
  if (!fr || !fr.c) return false;
  var k = max(1, round(opt.scale || sp.scale)), flip = !!opt.flip;
  var sm = ctx.imageSmoothingEnabled, a0 = ctx.globalAlpha;
  noSmooth(ctx);
  if (opt.alpha != null) ctx.globalAlpha = a0 * opt.alpha;
  x = round(x); y = round(y);
  var w = fr.w * k, h = fr.h * k, dx = -fr.ax * k, dy = y - fr.ay * k;
  if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); x = 0; }
  ctx.drawImage(fr.c, x + dx, dy, w, h);
  if (opt.flash > 0) { var wh = sp.white(fr); if (wh) { ctx.globalAlpha = (opt.alpha != null ? a0 * opt.alpha : a0) * min(1, opt.flash); ctx.drawImage(wh, x + dx, dy, w, h); } }
  if (flip) ctx.restore();
  ctx.globalAlpha = a0; ctx.imageSmoothingEnabled = sm;
  return true;
}

/* ---------------- 시트 (한 장짜리 스프라이트 시트 + 좌표표) ---------------- */
function makeSheet(sp, opt) {
  opt = opt || {};
  var k = max(1, round(opt.scale || 1)), pad = opt.pad == null ? 2 : opt.pad, anims = opt.anims || sp.list;
  var half = max(sp.l, sp.r), cw = half * 2 * k + pad * 2, ch = (sp.t + sp.b) * k + pad * 2, cols = 0;
  anims.forEach(function (an) { cols = max(cols, sp.counts[an] || 0); });
  var c = makeCanvas(cols * cw, anims.length * ch), x = c.getContext('2d'), meta = { name: sp.name, key: sp.key, scale: k, cell: [cw, ch], anchor: [pad + half * k, pad + sp.t * k], anims: {} };
  noSmooth(x);
  if (opt.bg) { x.fillStyle = opt.bg; x.fillRect(0, 0, c.width, c.height); }
  anims.forEach(function (an, row) {
    meta.anims[an] = { row: row, count: sp.counts[an] || 0, fps: FPS[an] || 8 };
    for (var i = 0; i < (sp.counts[an] || 0); i++) drawSprite(x, sp, an, i, i * cw + meta.anchor[0], row * ch + meta.anchor[1], { scale: k });
  });
  return { canvas: c, meta: meta };
}

/* ---------------- spec 찾기 ---------------- */
function resolveSpec(x) {
  if (x == null) return normSpec({});
  if (typeof x === 'number') { var c = buildCatalog()[x]; if (!c) throw new Error('목록 번호 없음: ' + x); return normSpec(c); }
  if (typeof x === 'string') {
    var L = buildCatalog();
    for (var i = 0; i < L.length; i++) if (L[i].code === x || L[i].name === x) return normSpec(L[i]);
    if (findBody(x)) return normSpec({ body: x });
    throw new Error('몬스터를 찾을 수 없음: ' + x);
  }
  var o = x, el = x.elite;
  if (x.id != null && x.body == null) o = buildCatalog()[x.id];
  var s = normSpec(o); if (el != null) s.elite = !!el;
  return s;
}
function optKey(o) { return '@' + (o.size || 1) + '/' + (o.eliteScale || '') + '/' + (o.anims ? o.anims.join(',') : '*') + '/' + (o.scale || 2); }

/* 즉시 굽기 (몬스터는 1프레임 약 0.5ms, 보스는 약 15ms) */
function monster(x, opt) {
  opt = opt || {};
  var spec = resolveSpec(x), key = specKey(spec) + optKey(opt);
  if (CACHE[key]) return CACHE[key];
  return (CACHE[key] = new Sprite(bakeSpec(spec, opt), opt));
}
function boss(key, opt) {
  opt = opt || {};
  var id = 'boss:' + key + optKey(opt);
  if (CACHE[id]) return CACHE[id];
  return (CACHE[id] = new Sprite(bakeBoss(key, opt), opt));
}

/* ---------------- 백그라운드 굽기 (워커 → 안 되면 화면 틈틈이) ---------------- */
var Q = [], QBUSY = false, WORKER = null, WORKER_OK = null, WJOBS = {}, WID = 0, WWATCH = 0;
function workerOn() {
  if (WORKER_OK === false) return null;
  if (WORKER) return WORKER;
  try {
    if (!FACTORY_REF || !HAS_DOM || typeof Worker === 'undefined' || typeof Blob === 'undefined' || !root.URL) throw new Error('no worker');
    var src = '(' + FACTORY_REF.toString() + ')(self,null)._serve(self);';
    var url = root.URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    WORKER = new Worker(url);
    WORKER.onmessage = function (e) {
      var d = e.data, j = WJOBS[d.id];
      if (d.hello) { WORKER_OK = true; clearTimeout(WWATCH); return; }
      if (!j) return; delete WJOBS[d.id];
      if (d.err) j.fail(new Error(d.err)); else j.ok(d.baked);
    };
    WORKER.onerror = function () { workerDown(); };
    WWATCH = setTimeout(function () { if (WORKER_OK !== true) workerDown(); }, 6000);
  } catch (e) { WORKER_OK = false; WORKER = null; }
  return WORKER;
}
function workerDown() {
  WORKER_OK = false;
  try { if (WORKER) WORKER.terminate(); } catch (e) { }
  WORKER = null;
  var left = WJOBS; WJOBS = {};
  for (var id in left) { Q.push(left[id]); }
  pump();
}
function serveWorker(self) {
  self.onmessage = function (e) {
    var m = e.data, baked;
    try { baked = m.boss ? bakeBoss(m.boss, m.opt) : bakeSpec(normSpec(m.spec), m.opt); }
    catch (err) { self.postMessage({ id: m.id, err: String(err && err.message || err) }); return; }
    var tr = [];
    baked.anims.forEach(function (an) { baked.frames[an].forEach(function (fr) { tr.push(fr.d.buffer); }); });
    self.postMessage({ id: m.id, baked: baked }, tr);
  };
  self.postMessage({ hello: 1 });
}
/* 굽기 요청: { spec } 또는 { boss } + opt → Promise(baked RGBA) */
function enqueue(req) {
  return new Promise(function (resolve, reject) {
    var j = { req: req, ok: resolve, fail: reject, pri: req.pri || 0, job: null };
    var w = req.noWorker ? null : workerOn();
    if (w) {
      j.id = ++WID; WJOBS[j.id] = j;
      try { w.postMessage({ id: j.id, spec: req.spec || null, boss: req.boss || null, opt: req.opt || {} }); return; }
      catch (e) { delete WJOBS[j.id]; }
    }
    Q.push(j); Q.sort(function (a, b) { return a.pri - b.pri; });
    pump();
  });
}
function pump() {
  if (QBUSY || !Q.length) return;
  QBUSY = true;
  setTimeout(function slice() {
    var t0 = nowMs(), budget = PACK_API.budgetMs;
    while (Q.length && nowMs() - t0 < budget) {
      var j = Q[0];
      try {
        if (!j.job) j.job = j.req.boss ? bossJob(j.req.boss, j.req.opt) : specJob(normSpec(j.req.spec), j.req.opt);
        if (j.job.step()) { Q.shift(); j.ok(j.job.out); }
      } catch (e) { Q.shift(); j.fail(e); }
    }
    if (Q.length) setTimeout(slice, PACK_API.restMs); else QBUSY = false;
  }, 0);
}
/* 여러 개를 미리 굽기: list = [catalog 번호 | spec | {boss:'titan', size:1}] → Promise([Sprite]) */
function prepare(list, opt) {
  opt = opt || {};
  var done = 0, total = list.length;
  return Promise.all(list.map(function (x, i) {
    var o = {}, p; for (p in opt) o[p] = opt[p];
    if (x && x.boss) {
      if (x.size) o.size = x.size;
      var id = 'boss:' + x.boss + optKey(o);
      if (CACHE[id]) { done++; return Promise.resolve(CACHE[id]); }
      return enqueue({ boss: x.boss, opt: { anims: o.anims, size: o.size }, pri: i }).then(function (b) {
        CACHE[id] = CACHE[id] || new Sprite(b, o); done++; if (opt.progress) opt.progress(done, total); return CACHE[id];
      });
    }
    var spec = resolveSpec(x), key = specKey(spec) + optKey(o);
    if (CACHE[key]) { done++; return Promise.resolve(CACHE[key]); }
    return enqueue({ spec: spec, opt: { anims: o.anims, size: o.size, eliteScale: o.eliteScale }, pri: i }).then(function (b) {
      CACHE[key] = CACHE[key] || new Sprite(b, o); done++; if (opt.progress) opt.progress(done, total); return CACHE[key];
    });
  }));
}
function clearCache() { CACHE = {}; }

/* ---------------- 목록 도우미 ---------------- */
function catalogFilter(f) {
  var L = buildCatalog();
  if (!f) return L.slice();
  return L.filter(function (c) {
    for (var k in f) { var v = f[k]; if (v == null) continue; if (Object.prototype.toString.call(v) === '[object Array]' ? v.indexOf(c[k]) < 0 : c[k] !== v) return false; }
    return true;
  });
}
function catalogRandom(seed, f) {
  var L = f ? catalogFilter(f) : buildCatalog();
  if (!L.length) return null;
  var h = hash2(seed | 0, 977, 31);
  return L[floor(h * L.length) % L.length];
}

/* ---- 98-r10.js ---- */
/* ==========================================================================
 * 98-r10 : SIEGE R10.x 자동 연결 (게임 파일 맨 끝에 이 팩 하나만 붙이면 동작)
 *  1) bestiary102 의 몬스터 100칸(10종족 × 10단계)을 팩 도트로 교체 (걷기 8프레임, 왼쪽 보기, 발=아래 가운데)
 *  2) drawArmy 를 살짝 고쳐서 상태에 따라 대기·공격(준비→휘두르기)·방패 막기·피격 프레임을 고름
 *  3) boss101 을 살짝 고쳐서 시련 보스를 팩 레이드 보스로 그림 (준비 동작→내려찍기/돌진)
 *  고칠 자리를 못 찾으면 그 부분만 건너뛰고 원래 그림을 그대로 둔다(게임이 멈추지 않음).
 * ========================================================================== */
var R10_PAD = 6; /* R10 규칙: 그림 아래 6px 위가 발 */
var R10 = { on: false, skins: [], orig: {}, origSkins: [], patched: {}, bosses: {}, bossWant: {}, opt: null, tries: 0, timer: 0, ready: 0, log: [] };
var R10_DEFAULT = { pose: true, boss: true, titanSize: .62, bossSize: 1, bigBossSize: 1.15, dragonSize: 1, eliteScale: 1.27 };

function r10Present() { return HAS_DOM && typeof bestiary102 !== 'undefined'; }

/* 함수 원문을 찾아 바꾼 뒤 같은 이름으로 다시 등록 (고칠 자리 못 찾으면 0) */
function r10Patch(name, reps) {
  var fn = root[name];
  if (typeof fn !== 'function') { R10.log.push(name + ': 함수 없음'); return 0; }
  var src = Function.prototype.toString.call(fn), n = 0, tags = [];
  reps.forEach(function (r) {
    if (src.indexOf(r[0]) >= 0) { src = src.split(r[0]).join(r[1]); n++; tags.push(r[2]); }
    else R10.log.push(name + ': "' + r[2] + '" 자리 없음(건너뜀)');
  });
  if (!n) return 0;
  var nf;
  try { nf = (0, eval)('"use strict";(' + src + ')'); }
  catch (e) { R10.log.push(name + ': 다시 등록 실패 ' + e.message); return 0; }
  R10.orig[name] = fn; root[name] = nf;
  if (root[name] !== nf) { R10.log.push(name + ': 교체 안 됨'); return 0; }
  tags.forEach(function (t) { R10.patched[t] = true; });
  return n;
}

function r10Install(opt) {
  if (R10.on) return R10;
  if (!r10Present()) return null;
  var o = {}, p;
  for (p in R10_DEFAULT) o[p] = R10_DEFAULT[p];
  for (p in (opt || {})) o[p] = opt[p];
  R10.on = true; R10.opt = o; R10.tries = 0;
  r10Start();
  return R10;
}
function r10Start() {
  if (!R10.on) return;
  var B = bestiary102;
  if (!(B.length >= 100 && B[99] && B[99].frames && B[99].frames.length >= 8)) {
    if (++R10.tries < 600) R10.timer = setTimeout(r10Start, 250);
    else R10.log.push('bestiary102 가 채워지지 않아 중단');
    return;
  }
  var o = R10.opt;
  if (o.pose) r10Patch('drawArmy', [
    ['const pic=b.frames[Math.floor(q*1.27324)&7]', 'const pic=b.pack?SiegeDotPack.r10.pick(b,a,q):b.frames[Math.floor(q*1.27324)&7]', 'pose'],
    ['w=round(pic.width*k),h=round(pic.height*k)', 'w=pic.pk?pic.width:round(pic.width*k),h=pic.pk?pic.height:round(pic.height*k)', 'size']
  ]);
  if (o.boss) r10Patch('boss101', [
    ['c.drawImage(aura101[i][Math.floor(m.t/4)%12],-225,-372);', 'if(!SiegeDotPack.r10.bossReady(m.wave))c.drawImage(aura101[i][Math.floor(m.t/4)%12],-225,-372);', 'bossAura'],
    ['c.drawImage(a,-part.ax,-part.ay+bob);', 'if(!SiegeDotPack.r10.drawBoss(c,e,sign,m.wave,Math.round(tr.e+e.x*1.2),Math.round(tr.f+(e.y+2)*1.2),typeof softFlash!=="undefined"&&softFlash))c.drawImage(a,-part.ax,-part.ay+bob);', 'boss'],
    ['c.drawImage(part.white,-part.ax,-part.ay+bob)', 'SiegeDotPack.r10.bossReady(m.wave)||c.drawImage(part.white,-part.ax,-part.ay+bob)', 'bossFlash']
  ]);
  if (o.boss && o.names !== false) ['begin9', 'fieldHUD', 'prep9'].forEach(function (fn) {
    r10Patch(fn, [['bossName101()', '(SiegeDotPack.r10.bossName(m.wave)||bossName101())', 'name:' + fn]]);
  });
  var rows = o.rows || R10_ROWS;
  for (var skin = 0; skin < 100; skin++) {
    var def = rows[floor(skin / 10)] && rows[floor(skin / 10)][skin % 10];
    if (!def) continue;
    var E = { skin: skin, def: def, orig: B[skin], sets: {}, want: {} };
    R10.skins[skin] = E; R10.origSkins[skin] = B[skin];
    r10Want(E, false, ['walk', 'idle'], (skin % 10) * 10 + floor(skin / 10));
  }
  /* 첫 시련 보스 2명 + 15웨이브 큰 보스 미리 굽기 */
  if (o.boss) [5, 10, 15].forEach(function (w) { r10BossSprite(w, true, 200 + w); });
}
function r10Spec(def, elite) { var s = normSpec(def); s.elite = !!elite; return s; }
function r10Want(E, elite, anims, pri) {
  var k = elite ? 'e' : 'n', S = E.sets[k], need = anims.filter(function (an) { return !(S && S.has(an)) && !E.want[k + an]; });
  if (!need.length) return;
  need.forEach(function (an) { E.want[k + an] = 1; });
  var o = R10.opt, req = E.def.boss
    ? { boss: E.def.boss, opt: { anims: need, size: o.titanSize * (elite ? o.eliteScale : 1) }, pri: pri }
    : { spec: r10Spec(E.def, elite), opt: { anims: need, eliteScale: o.eliteScale }, pri: pri };
  enqueue(req).then(function (baked) {
    if (!R10.on) return;
    if (E.sets[k]) E.sets[k].add(baked); else E.sets[k] = new Sprite(baked, { scale: 2 });
    if (!elite && !E.entry && E.sets.n.has('walk')) r10Swap(E);
  }, function (err) { R10.log.push('굽기 실패 skin ' + E.skin + ': ' + (err && err.message)); });
}
function walk8(list) { var n = list.length, o = []; for (var i = 0; i < 8; i++) o.push(list[floor(i * n / 8)]); return o; }
function r10Swap(E) {
  var S = E.sets.n, o = E.orig || {};
  var nb = { frames: walk8(S.scaled('walk', 2, R10_PAD)), h: round(S.stand * 2), name: o.name, step: o.step || .126, pack: E, packName: E.def.boss ? findBoss(E.def.boss).name : catalogName(E.def) };
  bestiary102[E.skin] = nb; E.entry = nb; R10.ready++;
}
function catalogName(def) {
  var el = findElement(def.element), B = findBody(def.body);
  return (el ? el.name + ' ' : '') + B.name;
}

/* drawArmy 안에서: 몬스터 상태에 맞는 그림 고르기 (R10 크기 규칙 맞춘 2배 캔버스) */
function r10Pick(b, a, q) {
  var E = b.pack, t = nowMs(), elite = !!a.elite && !!R10.patched.size, k = elite ? 'e' : 'n', S = E.sets[k];
  if (!S || !S.has('walk')) { if (elite) r10Want(E, true, ['walk', 'idle', 'attack', 'block', 'hurt'], -1); S = E.sets.n; elite = false; k = 'n'; }
  if (!S.has('attack') && !E.want[k + 'attack']) r10Want(E, elite, ['attack', 'block', 'hurt'], -1);
  var anim = 'walk', i = Math.floor(q * 1.27324) & 7, W = a.wind | 0;
  /* 공격 준비(wind) 추적: 0 이 되는 순간이 실제 타격 */
  if (W > 0) { if (!(a._dpW > 0) || W > a._dpW) a._dpW0 = W + 1; a._dpW = W; }
  else if (a._dpW > 0) { a._dpW = 0; a._dpHit = t; }
  if (a.block > 0) { a._dpBlk = t; a.block = 0; } /* R10.4 에서 block 은 그림용 표시값(다른 곳에서 안 읽음) */
  if (a.flash && !a._dpFl) a._dpHurt = t;
  a._dpFl = a.flash;
  var n = S.counts.attack || 6, hit = n >= 8 ? 5 : 4;
  if (W > 0) { anim = 'attack'; i = min(hit - 1, floor((1 - W / (a._dpW0 || 24)) * hit)); }
  else if (a.rush > 0) { anim = 'attack'; i = hit - 1 + ((t / 90) & 1); }
  else if (a._dpHit && t - a._dpHit < (n - hit) * 110) { anim = 'attack'; i = hit + floor((t - a._dpHit) / 110); }
  else if (a._dpBlk && t - a._dpBlk < 380) { anim = 'block'; i = t - a._dpBlk < 190 ? 0 : 1; }
  else if (a.stun > 0 || a.sleep > 0) { anim = 'hurt'; i = 1; }
  else if (a._dpHurt && t - a._dpHurt < 130) { anim = 'hurt'; i = 0; }
  else if (!(a.dx || a.dy) && a.k !== 1 && !a.wind) { anim = 'idle'; i = floor((t + (a.id | 0) * 37) / 170); }
  if (!S.has(anim)) { anim = 'walk'; i = Math.floor(q * 1.27324) & 7; }
  var L = S.scaled(anim, 2, R10_PAD), c = L[((i % L.length) + L.length) % L.length];
  if (elite) c.pk = 1;
  return c;
}

/* ---------------- 시련 보스 ---------------- */
function r10BossKey(wave) {
  wave = wave | 0;
  var L;
  if (wave > 0 && wave % 15 === 0) { L = R10_BOSSES.big; return [L[(wave / 15 - 1) % L.length], 1]; }
  L = R10_BOSSES.normal;
  /* 15의 배수(큰 보스)를 뺀 보통 시련 순번: 5→0, 10→1, 20→2, 25→3, 35→4 … */
  return [L[max(0, floor(wave / 5) - floor(wave / 15) - 1) % L.length], 0];
}
function r10BossName(wave) { if (!R10.on) return ''; var B = findBoss(r10BossKey(wave)[0]); return B ? B.name : ''; }
function r10BossSprite(wave, want, pri) {
  var kk = r10BossKey(wave), key = kk[0], o = R10.opt, B = findBoss(key);
  if (!B) return null;
  var size = kk[1] ? (B.rig === 'dragon' ? o.dragonSize : o.bigBossSize) : o.bossSize, id = key + '@' + size, S = R10.bosses[id];
  if (!S && want !== false && !R10.bossWant[id]) {
    R10.bossWant[id] = 1;
    enqueue({ boss: key, opt: { size: size }, pri: pri == null ? -5 : pri }).then(function (b) { R10.bosses[id] = new Sprite(b, { scale: 2 }); },
      function (err) { R10.log.push('보스 굽기 실패 ' + key + ': ' + (err && err.message)); });
  }
  return S || null;
}
function r10BossReady(wave) { return !!(R10.on && r10BossSprite(wave)); }
function r10DrawBoss(c, e, sign, wave, X, Y, soft) {
  if (!R10.on) return false;
  var S = r10BossSprite(wave);
  r10BossSprite((floor(wave / 5) + 1) * 5, true, 50); /* 다음 보스 미리 */
  if (!S) return false;
  var t = nowMs(), anim = 'idle', i = floor(t / 170), W = e.wind | 0;
  var mv = e._dpX != null && abs(e.x - e._dpX) + abs(e.y - e._dpY) > .35;
  e._dpX = e.x; e._dpY = e.y;
  if (W > 0) { if (!(e._dpW > 0) || W > e._dpW) { e._dpW0 = W + 1; e._dpSlam = e.step === 1 || !e.step; } e._dpW = W; }
  else if (e._dpW > 0) { e._dpW = 0; e._dpHit = t; }
  var na = S.counts.attack || 8, ns = S.counts.special || 6;
  if (e.weak > 0) { anim = 'hurt'; i = 1; }
  else if (W > 0) {
    var u = 1 - W / (e._dpW0 || 60);
    if (e._dpSlam) { anim = 'attack'; i = min(4, floor(u * 5)); }
    else { anim = 'special'; i = min(ns - 3, floor(u * (ns - 2))); }
  }
  else if (e.rush > 0) { anim = 'special'; i = ns - 2 + ((t / 110) & 1); }
  else if (e._dpHit && t - e._dpHit < 460) {
    if (e._dpSlam) { anim = 'attack'; i = min(na - 1, 5 + floor((t - e._dpHit) / 150)); }
    else { anim = 'special'; i = ns - 1; }
  }
  else if (mv) { anim = 'walk'; i = floor(t / 105); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  drawSprite(c, S, anim, i, X, Y, { scale: 2, flip: sign < 0, flash: e.flash > 0 && !soft ? .29 : 0 });
  c.restore();
  return true;
}

function r10Uninstall() {
  if (!R10.on) return;
  R10.on = false; clearTimeout(R10.timer);
  for (var name in R10.orig) root[name] = R10.orig[name];
  R10.origSkins.forEach(function (o, i) { if (o && typeof bestiary102 !== 'undefined') bestiary102[i] = o; });
  R10.orig = {}; R10.patched = {}; R10.skins = []; R10.origSkins = []; R10.ready = 0;
}
function r10Status() {
  return { on: R10.on, skinsReady: R10.ready, patched: Object.keys(R10.patched), bosses: Object.keys(R10.bosses), worker: WORKER_OK, log: R10.log.slice() };
}

/* ---- 98b-host.js ---- */
/* ==========================================================================
 * 98b-host : 게임 코드가 직접 부르는 연결 (SIEGE R10.8-dotpack 합본용)
 *  - 98-r10 은 완성된 게임 파일에 끼워 넣는 "자동 연결"(문자열 고치기)이고,
 *    이 파일은 게임 쪽 코드가 처음부터 팩을 알고 부르는 방식이다. 고치기 실패가 없다.
 *  - 몬스터 한 마리마다 3,420종 목록에서 그 종족 줄(row)에 맞는 조합을 웨이브마다 골라 준다.
 *  - 그림은 1배 원본을 조합마다 아틀라스 한 장에 모아 두고, 그릴 때 정수배(2배)로 키운다.
 *    (미리 키운 캔버스를 쌓아 두지 않아 메모리가 1/4)
 *  - 아직 안 구워진 조합은 null 을 돌려주고, 게임은 원래 그림으로 그린다(멈추지 않음).
 * ========================================================================== */
var HOST_DEFAULT = {
  scale: 2, eliteScale: 1.27, titanSize: .52, bossSize: 1, bigBossSize: 1.15, dragonSize: 1,
  perRow: 6, keepWaves: 2, anims: ['walk', 'idle', 'attack', 'block', 'hurt', 'die'],
  titanAnims: ['walk', 'idle', 'attack', 'hurt']
};
/* R10 종족 줄 → 쓸 체형 (4줄은 타이탄: 보스 몸을 작게) */
var HOST_POOLS = [
  { bodies: ['goblin', 'sporefiend'] },                                   /* 0 공병·산적귀 */
  { bodies: ['harpy', 'batdemon', 'gargoyle'] },                          /* 1 비행수 */
  { bodies: ['orc', 'lizardman'], shield: true },                         /* 2 방패병·철갑 오크 */
  { bodies: ['ogre', 'troll', 'golem', 'abomination'] },                  /* 3 공성대·살점 거인 */
  null,                                                                   /* 4 타이탄 */
  { bodies: ['necromancer', 'cultist', 'mummy', 'devil'], weapons: ['staff', 'scythe', 'dagger', 'none'] }, /* 5 흑마법사 */
  { bodies: ['hellhound', 'werewolf', 'minotaur', 'spider'] },            /* 6 돌진수·지옥 사냥개 */
  { bodies: ['devil', 'lizardman'], weapons: ['spear', 'trident', 'dagger'] }, /* 7 저격수·마족 궁병 */
  { bodies: ['skeleton', 'zombie', 'ghoul', 'mummy'] },                   /* 8 해골병 */
  { bodies: ['darkknight', 'wraith', 'demon', 'abomination'] }            /* 9 심연 기사·망령 기사 */
];
var HOST = { on: false, opt: null, rows: null, base: null, picks: {}, sets: {}, bosses: {}, bossWant: {}, wave: 0, seen: {}, kinds: 0, baked: 0, fails: 0, log: [] };

function hostInstall(opt) {
  if (HOST.on) return HOST;
  var o = {}, p;
  for (p in HOST_DEFAULT) o[p] = HOST_DEFAULT[p];
  for (p in (opt || {})) o[p] = opt[p];
  HOST.opt = o; HOST.on = true;
  var L = buildCatalog();
  HOST.rows = HOST_POOLS.map(function (P) {
    if (!P) return null;
    var all = L.filter(function (e) { return P.bodies.indexOf(e.body) >= 0; }), f = all;
    if (P.shield) f = all.filter(function (e) { return e.shield !== 'none' || findBody(e.body).noShield; });
    if (P.weapons) f = f.filter(function (e) { return P.weapons.indexOf(e.weapon) >= 0; });
    return f.length >= 12 ? f : all;
  });
  HOST.base = HOST.rows.map(function (R) { return R ? R.reduce(function (a, e) { return min(a, e.tier); }, 9) : 0; });
  hostWave(1, true); hostWave(2, false);
  return HOST;
}
/* 웨이브 n 의 줄별 조합 (같은 웨이브면 항상 같은 결과) */
function hostPicks(n) {
  n = max(1, n | 0);
  if (HOST.picks[n]) return HOST.picks[n];
  var out = [], k = min(HOST.opt.perRow, 2 + floor(n / 3));
  for (var r = 0; r < 10; r++) {
    var R = HOST.rows[r];
    if (!R) { out.push(null); continue; }
    var cap = min(5, HOST.base[r] + floor(n / 8)), pool = R.filter(function (e) { return e.tier <= cap && (n >= 3 || e.element === 'none'); });
    if (pool.length < k) pool = R.filter(function (e) { return e.tier <= cap; });
    if (pool.length < k) pool = R;
    var picks = [], used = {};
    for (var j = 0; j < k; j++) {
      var h = floor(hash2(n * 977 + j * 131, r * 7919 + 17, 3) * pool.length) % pool.length;
      for (var g = 0; g < pool.length && used[pool[h].id]; g++) h = (h + 1) % pool.length;
      used[pool[h].id] = 1; picks.push(pool[h]);
    }
    out.push(picks);
  }
  HOST.picks[n] = out;
  return out;
}
/* 웨이브 준비: 그 웨이브 조합·타이탄·시련 보스를 미리 굽고, 오래 안 쓴 그림은 버린다 */
function hostWave(n, now) {
  if (!HOST.on) return;
  n = max(1, n | 0);
  var P = hostPicks(n), pri = now === false ? 50 : 0;
  P.forEach(function (picks, r) { if (picks) picks.forEach(function (e, j) { hostSet(e.id + 'n', { spec: e }, pri + j); }); });
  var reach = min(10, 2 + floor(n / 3));
  for (var j = 0; j < reach && n >= 2; j++) { var col = (floor((n - 1) / 3) + j) % 10; hostSet('T' + col + 'n', { titan: R10_ROWS[4][col].boss }, pri + 20 + j); }
  if (now !== false) {
    HOST.wave = n;
    hostBossSprite(n % 5 ? (floor(n / 5) + 1) * 5 : n, true, -5);
    for (var id in HOST.sets) { var S = HOST.sets[id]; if (S.used < n - HOST.opt.keepWaves && S.made < n - HOST.opt.keepWaves) delete HOST.sets[id]; }
    for (var b in HOST.bosses) if (HOST.bosses[b].made < n - 6 && b !== hostBossId(n) && b !== hostBossId((floor(n / 5) + 1) * 5)) { delete HOST.bosses[b]; delete HOST.bossWant[b]; }
    if (!HOST.picks[n + 1]) setTimeout(function () { hostWave(n + 1, false); }, 1500);
    for (var w in HOST.picks) if (+w < n - 1) delete HOST.picks[w];
  }
}
function hostSet(id, what, pri) {
  var S = HOST.sets[id];
  if (S) { S.made = max(S.made, HOST.wave); return S; }
  S = HOST.sets[id] = { id: id, A: null, made: HOST.wave, used: HOST.wave, elite: id.charAt(id.length - 1) === 'e' };
  var o = HOST.opt, req = what.titan
    ? { boss: what.titan, opt: { anims: o.titanAnims, size: o.titanSize * (S.elite ? o.eliteScale : 1) }, pri: pri }
    : { spec: r10Spec(what.spec, S.elite), opt: { anims: o.anims, eliteScale: o.eliteScale }, pri: pri };
  enqueue(req).then(function (baked) {
    if (!HOST.on || HOST.sets[id] !== S) return;
    S.A = hostAtlas(baked); HOST.baked++;
  }, function (err) { HOST.fails++; HOST.log.push('굽기 실패 ' + id + ': ' + (err && err.message)); });
  return S;
}
/* 굽힌 RGBA 프레임들을 캔버스 한 장(아틀라스)으로: 프레임마다 {sx,sy,w,h,ax,ay} */
function hostAtlas(baked) {
  var W = 1, H = 0, rows = [], k = HOST.opt.scale;
  baked.anims.forEach(function (an) {
    var fr = baked.frames[an] || [], w = 0, h = 0;
    fr.forEach(function (f) { w += f.w + 1; h = max(h, f.h); });
    if (fr.length) { rows.push([an, fr, h]); W = max(W, w); H += h + 1; }
  });
  var c = makeCanvas(W, max(1, H)), x = c.getContext('2d'), y = 0, A = { img: c, anims: {}, counts: {}, st: round((baked.stand || baked.t) * k) };
  rows.forEach(function (r) {
    var X = 0, list = A.anims[r[0]] = [];
    r[1].forEach(function (f) {
      var img;
      try { img = new ImageData(f.d, f.w, f.h); } catch (e) { img = x.createImageData(f.w, f.h); img.data.set(f.d); }
      x.putImageData(img, X, y);
      list.push({ img: c, sx: X, sy: y, w: f.w, h: f.h, ax: f.ax, ay: f.ay, dw: f.w * k, dh: f.h * k, k: k, st: A.st });
      X += f.w + 1;
    });
    A.counts[r[0]] = list.length; y += r[2] + 1;
  });
  hostBitmap(c, function (bm) { for (var an in A.anims) A.anims[an].forEach(function (f) { f.img = bm; }); A.img = bm; });
  return A;
}
/* 캔버스 → ImageBitmap (그릴 때마다 캔버스를 복사(snapshot)하지 않아 훨씬 빠름). 안 되면 캔버스 그대로 */
function hostBitmap(c, done) {
  if (typeof createImageBitmap !== 'function' || !c) return;
  try { createImageBitmap(c).then(done, function () { }); } catch (e) { }
}
/* 몬스터 한 마리 → 조합 정하기 (웨이브마다 다시) */
function hostAssign(a, wave) {
  var row = floor(a.skin / 10), col = a.skin % 10, d = a._dp || (a._dp = {});
  if (d.wave === wave && d.skin === a.skin && d.elite === !!a.elite) return d;
  d.wave = wave; d.skin = a.skin; d.elite = !!a.elite;
  if (row === 4 || !HOST.rows[row]) {
    var def = R10_ROWS[4][col] || R10_ROWS[4][0];
    d.id = 'T' + col; d.what = { titan: def.boss }; d.name = ((findBoss(def.boss) || {}).name || '거신') + '의 분신';
  } else {
    var P = hostPicks(wave)[row], e = P[(Math.imul(a.id | 0, 2654435761) >>> 0) % P.length];
    d.id = String(e.id); d.what = { spec: e }; d.name = e.name.replace(/ [ⅡⅢⅣⅤⅥ]$/, ''); d.entry = e.id;
  }
  return d;
}
/* drawArmy 안에서 부름: 상태에 맞는 프레임 (없으면 null → 원래 그림) */
function hostFrame(a, q, wave, tick, guard) {
  if (!HOST.on || a.skin == null) return null;
  var d = hostAssign(a, wave), S = null;
  if (d.elite) { S = HOST.sets[d.id + 'e'] || hostSet(d.id + 'e', d.what, -1); if (!S.A) S = null; }
  if (!S) { S = HOST.sets[d.id + 'n'] || hostSet(d.id + 'n', d.what, -1); if (!S.A) return null; }
  S.used = wave;
  if (d.entry != null && !HOST.seen[d.entry]) { HOST.seen[d.entry] = 1; HOST.kinds++; }
  var A = S.A, anim = 'walk', i = Math.floor(q * 1.27324) & 7, W = a.wind | 0, t = tick;
  if (W > 0) { if (!(a._dpW > 0) || W > a._dpW) a._dpW0 = W + 1; a._dpW = W; }
  else if (a._dpW > 0) { a._dpW = 0; a._dpHit = t; }
  if (a.flash && !a._dpFl) a._dpHurt = t;
  a._dpFl = a.flash;
  var n = A.counts.attack || 6, hit = n >= 8 ? 5 : 4;
  if (guard > 0) { anim = 'block'; i = guard > 17 ? 0 : 1; }
  else if (W > 0) { anim = 'attack'; i = min(hit - 1, floor((1 - W / (a._dpW0 || 24)) * hit)); }
  else if (a.rush > 0) { anim = 'attack'; i = hit - 1 + ((t >> 3) & 1); }
  else if (a._dpHit != null && t - a._dpHit < (n - hit) * 7) { anim = 'attack'; i = hit + floor((t - a._dpHit) / 7); }
  else if (a.stun > 0 || a.sleep > 0) { anim = 'hurt'; i = 1; }
  else if (a._dpHurt != null && t - a._dpHurt < 8) { anim = 'hurt'; i = 0; }
  else if (!(a.dx || a.dy) && a.k !== 1 && !a.rush) { anim = 'idle'; i = floor((t + (a.id | 0) * 7) / 10); }
  var L = A.anims[anim];
  if (!L || !L.length) { L = A.anims.walk; i = Math.floor(q * 1.27324) & 7; }
  return L[((i % L.length) + L.length) % L.length];
}
/* 죽을 때 쓰러짐 프레임 (fx 용): {list, k, flip} */
function hostDeath(a) {
  var d = a && a._dp; if (!HOST.on || !d) return null;
  var S = (d.elite && HOST.sets[d.id + 'e']) || HOST.sets[d.id + 'n'];
  if (!S || !S.A) return null;
  var L = S.A.anims.die || S.A.anims.hurt;
  return L && L.length ? { die: L, k: HOST.opt.scale, flip: a.facing > 0 } : null;
}
function hostName(a) { return a && a._dp && a._dp.name || ''; }

/* ---------------- 시련 보스 (5의 배수 웨이브) ---------------- */
function hostBossId(wave) {
  var kk = r10BossKey(wave), B = findBoss(kk[0]), o = HOST.opt;
  if (!B) return '';
  return kk[0] + '@' + (kk[1] ? (B.rig === 'dragon' ? o.dragonSize : o.bigBossSize) : o.bossSize);
}
function hostBossSprite(wave, want, pri) {
  if (!HOST.on || !(wave > 0)) return null;
  var kk = r10BossKey(wave), key = kk[0], B = findBoss(key), id = hostBossId(wave);
  if (!B) return null;
  var S = HOST.bosses[id];
  if (!S && want !== false && !HOST.bossWant[id]) {
    HOST.bossWant[id] = 1;
    enqueue({ boss: key, opt: { size: +id.split('@')[1] }, pri: pri == null ? -5 : pri }).then(function (b) {
      if (!HOST.on) return;
      var sp = new Sprite(b, { scale: HOST.opt.scale }); sp.made = HOST.wave; HOST.bosses[id] = sp;
      sp.list.forEach(function (an) { sp.anims[an].forEach(function (fr) { hostBitmap(fr.c, function (bm) { fr.c = bm; }); }); });
    }, function (err) { HOST.bossWant[id] = 0; HOST.log.push('보스 굽기 실패 ' + key + ': ' + (err && err.message)); });
  }
  return S || null;
}
function hostBossName(wave) { var B = findBoss(r10BossKey(wave)[0]); return B ? B.name : ''; }
function hostBossReady(wave) { return !!hostBossSprite(wave); }
/* 시련 보스 그리기 (화면 좌표 X,Y = 발). 그렸으면 true */
function hostDrawBoss(c, e, sign, wave, X, Y, soft, tick) {
  var S = hostBossSprite(wave);
  if (!S) return false;
  S.made = HOST.wave;
  var t = tick, anim = 'idle', i = floor(t / 10), W = e.wind | 0;
  var mv = e._dpX != null && abs(e.x - e._dpX) + abs(e.y - e._dpY) > .35;
  e._dpX = e.x; e._dpY = e.y;
  if (W > 0) { if (!(e._dpW > 0) || W > e._dpW) { e._dpW0 = W + 1; e._dpSlam = e.step === 1 || !e.step; } e._dpW = W; }
  else if (e._dpW > 0) { e._dpW = 0; e._dpHit = t; }
  var na = S.counts.attack || 8, ns = S.counts.special || 6;
  if (e.weak > 0) { anim = 'hurt'; i = 1; }
  else if (W > 0) {
    var u = 1 - W / (e._dpW0 || 60);
    if (e._dpSlam) { anim = 'attack'; i = min(4, floor(u * 5)); }
    else { anim = 'special'; i = min(ns - 3, floor(u * (ns - 2))); }
  }
  else if (e.rush > 0) { anim = 'special'; i = ns - 2 + ((t >> 3) & 1); }
  else if (e._dpHit != null && t - e._dpHit < 28) {
    if (e._dpSlam) { anim = 'attack'; i = min(na - 1, 5 + floor((t - e._dpHit) / 9)); }
    else { anim = 'special'; i = ns - 1; }
  }
  else if (mv) { anim = 'walk'; i = floor(t / 6); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  drawSprite(c, S, anim, i, X, Y, { scale: HOST.opt.scale, flip: sign < 0, flash: e.flash > 0 && !soft ? .29 : 0 });
  c.restore();
  return true;
}
function hostStatus() {
  var n = 0, ready = 0;
  for (var id in HOST.sets) { n++; if (HOST.sets[id].A) ready++; }
  return { on: HOST.on, wave: HOST.wave, sets: n, ready: ready, baked: HOST.baked, fails: HOST.fails, kindsSeen: HOST.kinds, bosses: Object.keys(HOST.bosses), worker: WORKER_OK, log: HOST.log.slice(-8) };
}

/* ---- 99-export.js ---- */
/* ==========================================================================
 * 99-export : 바깥에 보이는 이름표 (window.SiegeDotPack)
 * ========================================================================== */
var PACK_VERSION = '1.1.0';
function listBodies() {
  return sortedBodies().map(function (B) {
    return { key: B.key, name: B.name, size: B.size, order: B.order || BODIES.indexOf(B) + 1, rig: B.rig, flying: !!B.flying, gear: B.gear, looks: bodyLooks(B).length };
  });
}
function nameTable(T, skipBoss) { var o = {}; for (var k in T) if (!skipBoss || k.indexOf('b_') !== 0) o[k] = T[k].name; return o; }
var PACK_API = {
  version: PACK_VERSION,
  /* 화면 틈틈이 굽기(워커가 안 될 때): 한 번에 쓰는 시간·쉬는 시간(ms) */
  budgetMs: 6, restMs: 4,
  FPS: FPS,
  bodies: listBodies(),
  elements: ELEMENTS.map(function (e) { return { key: e.key, name: e.name, glow: e.glow, aura: e.aura }; }),
  parts: { weapons: nameTable(WEAPONS, true), shields: nameTable(SHIELDS), shoulders: nameTable(SHOULDERS), helms: nameTable(HELMS) },
  anims: { monster: ANIM_ORDER.slice(), boss: BOSS_ORDER.slice() },
  bosses: BOSSES.map(function (B) { return { key: B.key, name: B.name, title: B.title || '', element: B.element, weapon: B.weapon ? WEAPONS[B.weapon].name : '', rig: B.rig }; }),
  /* 목록 */
  catalog: function () { return buildCatalog(); },
  stats: function () { buildCatalog(); return CATALOG_STATS; },
  entry: function (x) { var s = resolveSpec(x); var L = buildCatalog(); for (var i = 0; i < L.length; i++) if (L[i].body === s.body && L[i].weapon === s.weapon && L[i].shield === s.shield && L[i].shoulder === s.shoulder && L[i].helm === s.helm && L[i].element === s.element && L[i].variant === s.variant) return L[i]; return null; },
  filter: catalogFilter,
  random: catalogRandom,
  spec: resolveSpec,
  /* 굽기·그리기 */
  monster: monster,
  boss: boss,
  prepare: prepare,
  draw: drawSprite,
  sheet: makeSheet,
  clearCache: clearCache,
  workerState: function () { return WORKER_OK; },
  /* DOM 없이 RGBA 로 (node·워커) */
  bake: { monster: function (x, opt) { return bakeSpec(resolveSpec(x), opt); }, boss: bakeBoss, uniform: uniformFrames },
  /* SIEGE R10.x 연결 */
  /* 게임이 직접 부르는 연결 (R10.8-dotpack 합본) */
  host: { install: hostInstall, wave: hostWave, picks: hostPicks, frame: hostFrame, death: hostDeath, name: hostName, bossName: hostBossName, bossReady: hostBossReady, bossKey: r10BossKey, drawBoss: hostDrawBoss, status: hostStatus, pools: HOST_POOLS, defaults: HOST_DEFAULT },
  r10: { install: r10Install, uninstall: r10Uninstall, status: r10Status, pick: r10Pick, drawBoss: r10DrawBoss, bossReady: r10BossReady, bossName: r10BossName, bossKey: r10BossKey, rows: R10_ROWS, bosses: R10_BOSSES, defaults: R10_DEFAULT },
  _serve: serveWorker
};
/* R10 게임 안에 붙었으면 자동 연결 (끄려면 이 파일보다 먼저 window.SIEGE_DOT_PACK_MANUAL = true) */
if (HAS_DOM && root && root.addEventListener) {
  var autoR10 = function () { if (!root.SIEGE_DOT_PACK_MANUAL && r10Present()) r10Install(root.SIEGE_DOT_PACK_R10 || null); };
  if (document.readyState === 'complete') setTimeout(autoR10, 0);
  else root.addEventListener('load', function () { setTimeout(autoR10, 0); });
}

FACTORY_REF = FACTORY;
return PACK_API;
});
