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
