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
