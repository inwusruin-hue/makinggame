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
