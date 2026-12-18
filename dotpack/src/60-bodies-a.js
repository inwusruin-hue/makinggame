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
