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
    r.ell(c[0], c[1], 1.9 * s, 1.7 * s, M.BONE, { hi: .7 });
    r.put(round(c[0] - .8 * s), round(c[1] - .1 * s), M.OUT, 0); r.put(round(c[0] - .8 * s) + 1, round(c[1] - .1 * s), M.OUT, 0);
    r.put(round(c[0] + .5 * s), round(c[1] - .1 * s), M.OUT, 0); r.put(round(c[0] + .5 * s) + 1, round(c[1] - .1 * s), M.OUT, 0);
    r.line(round(c[0] - .8 * s), round(c[1] + .9 * s), round(c[0] + .8 * s), round(c[1] + .9 * s), M.OUT, 0);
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
function bakeBoss(key, opt) {
  var B = findBoss(key);
  if (!B) throw new Error('보스 없음: ' + key);
  var el = findElement(B.element);
  var G = { weapon: B.weapon || 'none', shield: 'none', shoulder: 'none', helm: 'none' };
  var out = bakeBody(B, B, G, el, false, 0, opt);
  out.key = B.key; out.name = B.name; out.title = B.title;
  return out;
}
