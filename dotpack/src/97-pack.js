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
