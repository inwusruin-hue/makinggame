/* ==========================================================================
 * 90-api : 굽기(bake)·자르기·캐시·캔버스·카탈로그 (DOM 없이도 RGBA 로 동작)
 * ========================================================================== */
var EXTENT_KEYS = ['hipY', 'hipW', 'thigh', 'shin', 'torsoH', 'shW', 'shDX', 'upper', 'fore', 'armReach', 'headDX', 'headDY', 'headR', 'stride', 'lift', 'ankleH', 'cx', 'shadowW', 'chestX', 'hipX', 'bodyY', 'neckX', 'neckY', 'hover'];
function eliteBody(B0, k) {
  if (B0['_elite' + k]) return B0['_elite' + k];
  var B = {}, p;
  for (p in B0) B[p] = B0[p];
  EXTENT_KEYS.forEach(function (q) { if (B0[q] != null) B[q] = B0[q] * k; });
  B.sc = B0.sc * k; B.box = [round(B0.box[0] * k), round(B0.box[1] * k)]; B._ws = null;
  B0['_elite' + k] = B;
  return B;
}
function findBody(key) { for (var i = 0; i < BODIES.length; i++) if (BODIES[i].key === key || i === key) return BODIES[i]; return null; }
function findElement(key) { if (key == null || key === 'none') return null; if (typeof key === 'number') return ELEMENTS[key] || null; return ELEMENTS[ELEMENT_INDEX[key]] || null; }

/* spec 정규화 */
function normSpec(o) {
  var B = findBody(o.body == null ? 'goblin' : o.body) || BODIES[0];
  var g = B.gear || {};
  var w = o.weapon || (g.weapons ? g.weapons[0] : 'none');
  if (B.noWeapon) w = 'none';
  return {
    body: B.key, weapon: w, shield: B.noShield ? 'none' : (o.shield || 'none'), shoulder: B.noShoulder ? 'none' : (o.shoulder || 'none'),
    helm: B.helmAt ? (o.helm || 'none') : 'none', element: findElement(o.element) ? findElement(o.element).key : 'none',
    elite: !!o.elite, variant: o.variant | 0
  };
}
function specKey(s) { return [s.body, s.weapon, s.shield, s.shoulder, s.helm, s.element, s.elite ? 1 : 0, s.variant].join('|'); }

/* 한 조합의 모든 애니메이션을 굽고, 합집합 영역으로 잘라 RGBA 프레임 묶음을 만든다 */
function bakeSpec(spec, opt) {
  var B0 = findBody(spec.body), el = findElement(spec.element), elite = spec.elite;
  var B = elite ? eliteBody(B0, B0.eliteScale || 1.18) : B0;
  var G = { weapon: spec.weapon, shield: spec.shield, shoulder: spec.shoulder, helm: spec.helm };
  return bakeBody(B0, B, G, el, elite, spec.variant, opt);
}
function bakeBody(B0, B, G, el, elite, variant, opt) {
  opt = opt || {};
  var spec = { variant: variant | 0 };
  var Wd = WEAPONS[G.weapon] || WEAPONS.none; G.style = B.attackStyle || Wd.style; G.carry = B.carry || Wd.carry;
  var pal = buildPalette(B0, el, { elite: elite });
  var anims = opt.anims || B0.anims || ANIM_ORDER, list = [], x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, ox = 0, oy = 0, rw = 0, rh = 0;
  var renderFn = B0.render || renderBiped;
  for (var a = 0; a < anims.length; a++) {
    var an = anims[a], n = (B0.frames && B0.frames[an]) || ANIMS[an];
    for (var f = 0; f < n; f++) {
      var res = renderFn(B, G, el, elite, an, f, spec.variant);
      var r = res.r, rgba = rasterToRGBA(r, pal, res.P.alpha);
      ox = r.ox; oy = r.oy; rw = r.w; rh = r.h;
      for (var y = 0; y < r.h; y++) for (var x = 0; x < r.w; x++) if (rgba[(y * r.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      list.push({ anim: an, f: f, rgba: rgba });
    }
  }
  /* 가로는 발 중심 기준 좌우 대칭, 세로는 발 아래 여백 고정 */
  var half = max(ox - x0, x1 - ox) + 1, top = y0, pad = opt.footPad == null ? (B0.boss ? max(3, y1 - oy) : 3) : opt.footPad;
  var W = half * 2, H = (oy + pad) - top + 1, sx = ox - half, sy = top;
  var out = { w: W, h: H, ax: half, ay: oy - top, frames: {}, anims: anims.slice(), counts: {} };
  for (var i = 0; i < list.length; i++) {
    var it = list[i], d = new Uint8ClampedArray(W * H * 4);
    for (var yy = 0; yy < H; yy++) {
      var Y = sy + yy; if (Y < 0 || Y >= rh) continue;
      for (var xx = 0; xx < W; xx++) {
        var X = sx + xx; if (X < 0 || X >= rw) continue;
        var si = (Y * rw + X) * 4, di = (yy * W + xx) * 4;
        d[di] = it.rgba[si]; d[di + 1] = it.rgba[si + 1]; d[di + 2] = it.rgba[si + 2]; d[di + 3] = it.rgba[si + 3];
      }
    }
    (out.frames[it.anim] = out.frames[it.anim] || []).push(d);
  }
  anims.forEach(function (an) { out.counts[an] = (out.frames[an] || []).length; });
  return out;
}
