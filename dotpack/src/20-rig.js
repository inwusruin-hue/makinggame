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
