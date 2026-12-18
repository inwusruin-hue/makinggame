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
