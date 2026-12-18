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
