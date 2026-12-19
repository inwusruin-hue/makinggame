/* ==========================================================================
 * 98b-host : 게임 코드가 직접 부르는 연결 (SIEGE R10.8-dotpack 합본용)
 *  - 98-r10 은 완성된 게임 파일에 끼워 넣는 "자동 연결"(문자열 고치기)이고,
 *    이 파일은 게임 쪽 코드가 처음부터 팩을 알고 부르는 방식이다. 고치기 실패가 없다.
 *  - 몬스터 한 마리마다 3,420종 목록에서 그 종족 줄(row)에 맞는 조합을 웨이브마다 골라 준다.
 *  - 그림은 1배 원본을 조합마다 아틀라스 한 장에 모아 두고, 그릴 때 정수배(2배)로 키운다.
 *    (미리 키운 캔버스를 쌓아 두지 않아 메모리가 1/4)
 *  - 아직 안 구워진 조합은 null 을 돌려주고, 게임은 원래 그림으로 그린다(멈추지 않음).
 * ========================================================================== */
var HOST_DEFAULT = {
  scale: 2, eliteScale: 1.27, titanSize: .52, bossSize: 1, bigBossSize: 1.15, dragonSize: 1,
  perRow: 6, keepWaves: 2, anims: ['walk', 'idle', 'attack', 'block', 'hurt', 'die'],
  titanAnims: ['walk', 'idle', 'attack', 'hurt']
};
/* R10 종족 줄 → 쓸 체형 (4줄은 타이탄: 보스 몸을 작게) */
var HOST_POOLS = [
  { bodies: ['goblin', 'sporefiend'] },                                   /* 0 공병·산적귀 */
  { bodies: ['harpy', 'batdemon', 'gargoyle'] },                          /* 1 비행수 */
  { bodies: ['orc', 'lizardman'], shield: true },                         /* 2 방패병·철갑 오크 */
  { bodies: ['ogre', 'troll', 'golem', 'abomination'] },                  /* 3 공성대·살점 거인 */
  null,                                                                   /* 4 타이탄 */
  { bodies: ['necromancer', 'cultist', 'mummy', 'devil'], weapons: ['staff', 'scythe', 'dagger', 'none'] }, /* 5 흑마법사 */
  { bodies: ['hellhound', 'werewolf', 'minotaur', 'spider'] },            /* 6 돌진수·지옥 사냥개 */
  { bodies: ['devil', 'lizardman'], weapons: ['spear', 'trident', 'dagger'] }, /* 7 저격수·마족 궁병 */
  { bodies: ['skeleton', 'zombie', 'ghoul', 'mummy'] },                   /* 8 해골병 */
  { bodies: ['darkknight', 'wraith', 'demon', 'abomination'] }            /* 9 심연 기사·망령 기사 */
];
var HOST = { on: false, opt: null, rows: null, base: null, picks: {}, sets: {}, bosses: {}, bossWant: {}, wave: 0, seen: {}, kinds: 0, baked: 0, fails: 0, log: [] };

function hostInstall(opt) {
  if (HOST.on) return HOST;
  var o = {}, p;
  for (p in HOST_DEFAULT) o[p] = HOST_DEFAULT[p];
  for (p in (opt || {})) o[p] = opt[p];
  HOST.opt = o; HOST.on = true;
  var L = buildCatalog();
  HOST.rows = HOST_POOLS.map(function (P) {
    if (!P) return null;
    var all = L.filter(function (e) { return P.bodies.indexOf(e.body) >= 0; }), f = all;
    if (P.shield) f = all.filter(function (e) { return e.shield !== 'none' || findBody(e.body).noShield; });
    if (P.weapons) f = f.filter(function (e) { return P.weapons.indexOf(e.weapon) >= 0; });
    return f.length >= 12 ? f : all;
  });
  HOST.base = HOST.rows.map(function (R) { return R ? R.reduce(function (a, e) { return min(a, e.tier); }, 9) : 0; });
  hostWave(1, true); hostWave(2, false);
  return HOST;
}
/* 웨이브 n 의 줄별 조합 (같은 웨이브면 항상 같은 결과) */
function hostPicks(n) {
  n = max(1, n | 0);
  if (HOST.picks[n]) return HOST.picks[n];
  var out = [], k = min(HOST.opt.perRow, 2 + floor(n / 3));
  for (var r = 0; r < 10; r++) {
    var R = HOST.rows[r];
    if (!R) { out.push(null); continue; }
    var cap = min(5, HOST.base[r] + floor(n / 8)), pool = R.filter(function (e) { return e.tier <= cap && (n >= 3 || e.element === 'none'); });
    if (pool.length < k) pool = R.filter(function (e) { return e.tier <= cap; });
    if (pool.length < k) pool = R;
    var picks = [], used = {};
    for (var j = 0; j < k; j++) {
      var h = floor(hash2(n * 977 + j * 131, r * 7919 + 17, 3) * pool.length) % pool.length;
      for (var g = 0; g < pool.length && used[pool[h].id]; g++) h = (h + 1) % pool.length;
      used[pool[h].id] = 1; picks.push(pool[h]);
    }
    out.push(picks);
  }
  HOST.picks[n] = out;
  return out;
}
/* 웨이브 준비: 그 웨이브 조합·타이탄·시련 보스를 미리 굽고, 오래 안 쓴 그림은 버린다 */
function hostWave(n, now) {
  if (!HOST.on) return;
  n = max(1, n | 0);
  var P = hostPicks(n), pri = now === false ? 50 : 0;
  P.forEach(function (picks, r) { if (picks) picks.forEach(function (e, j) { hostSet(e.id + 'n', { spec: e }, pri + j); }); });
  var reach = min(10, 2 + floor(n / 3));
  for (var j = 0; j < reach && n >= 2; j++) { var col = (floor((n - 1) / 3) + j) % 10; hostSet('T' + col + 'n', { titan: R10_ROWS[4][col].boss }, pri + 20 + j); }
  if (now !== false) {
    HOST.wave = n;
    hostBossSprite(n % 5 ? (floor(n / 5) + 1) * 5 : n, true, -5);
    for (var id in HOST.sets) { var S = HOST.sets[id]; if (S.used < n - HOST.opt.keepWaves && S.made < n - HOST.opt.keepWaves) delete HOST.sets[id]; }
    for (var b in HOST.bosses) if (HOST.bosses[b].made < n - 6 && b !== hostBossId(n) && b !== hostBossId((floor(n / 5) + 1) * 5)) { delete HOST.bosses[b]; delete HOST.bossWant[b]; }
    if (!HOST.picks[n + 1]) setTimeout(function () { hostWave(n + 1, false); }, 1500);
    for (var w in HOST.picks) if (+w < n - 1) delete HOST.picks[w];
  }
}
function hostSet(id, what, pri) {
  var S = HOST.sets[id];
  if (S) { S.made = max(S.made, HOST.wave); return S; }
  S = HOST.sets[id] = { id: id, A: null, made: HOST.wave, used: HOST.wave, elite: id.charAt(id.length - 1) === 'e' };
  var o = HOST.opt, req = what.titan
    ? { boss: what.titan, opt: { anims: o.titanAnims, size: o.titanSize * (S.elite ? o.eliteScale : 1) }, pri: pri }
    : { spec: r10Spec(what.spec, S.elite), opt: { anims: o.anims, eliteScale: o.eliteScale }, pri: pri };
  enqueue(req).then(function (baked) {
    if (!HOST.on || HOST.sets[id] !== S) return;
    S.A = hostAtlas(baked); HOST.baked++;
  }, function (err) { HOST.fails++; HOST.log.push('굽기 실패 ' + id + ': ' + (err && err.message)); });
  return S;
}
/* 굽힌 RGBA 프레임들을 캔버스 한 장(아틀라스)으로: 프레임마다 {sx,sy,w,h,ax,ay} */
function hostAtlas(baked) {
  var W = 1, H = 0, rows = [], k = HOST.opt.scale;
  baked.anims.forEach(function (an) {
    var fr = baked.frames[an] || [], w = 0, h = 0;
    fr.forEach(function (f) { w += f.w + 1; h = max(h, f.h); });
    if (fr.length) { rows.push([an, fr, h]); W = max(W, w); H += h + 1; }
  });
  var c = makeCanvas(W, max(1, H)), x = c.getContext('2d'), y = 0, A = { img: c, anims: {}, counts: {}, st: round((baked.stand || baked.t) * k) };
  rows.forEach(function (r) {
    var X = 0, list = A.anims[r[0]] = [];
    r[1].forEach(function (f) {
      var img;
      try { img = new ImageData(f.d, f.w, f.h); } catch (e) { img = x.createImageData(f.w, f.h); img.data.set(f.d); }
      x.putImageData(img, X, y);
      list.push({ img: c, sx: X, sy: y, w: f.w, h: f.h, ax: f.ax, ay: f.ay, dw: f.w * k, dh: f.h * k, k: k, st: A.st });
      X += f.w + 1;
    });
    A.counts[r[0]] = list.length; y += r[2] + 1;
  });
  hostBitmap(c, function (bm) { for (var an in A.anims) A.anims[an].forEach(function (f) { f.img = bm; }); A.img = bm; });
  return A;
}
/* 캔버스 → ImageBitmap (그릴 때마다 캔버스를 복사(snapshot)하지 않아 훨씬 빠름). 안 되면 캔버스 그대로 */
function hostBitmap(c, done) {
  if (typeof createImageBitmap !== 'function' || !c) return;
  try { createImageBitmap(c).then(done, function () { }); } catch (e) { }
}
/* 몬스터 한 마리 → 조합 정하기 (웨이브마다 다시) */
function hostAssign(a, wave) {
  var row = floor(a.skin / 10), col = a.skin % 10, d = a._dp || (a._dp = {});
  if (d.wave === wave && d.skin === a.skin && d.elite === !!a.elite) return d;
  d.wave = wave; d.skin = a.skin; d.elite = !!a.elite;
  if (row === 4 || !HOST.rows[row]) {
    var def = R10_ROWS[4][col] || R10_ROWS[4][0];
    d.id = 'T' + col; d.what = { titan: def.boss }; d.name = ((findBoss(def.boss) || {}).name || '거신') + '의 분신';
  } else {
    var P = hostPicks(wave)[row], e = P[(Math.imul(a.id | 0, 2654435761) >>> 0) % P.length];
    d.id = String(e.id); d.what = { spec: e }; d.name = e.name.replace(/ [ⅡⅢⅣⅤⅥ]$/, ''); d.entry = e.id;
  }
  return d;
}
/* drawArmy 안에서 부름: 상태에 맞는 프레임 (없으면 null → 원래 그림) */
function hostFrame(a, q, wave, tick, guard) {
  if (!HOST.on || a.skin == null) return null;
  var d = hostAssign(a, wave), S = null;
  if (d.elite) { S = HOST.sets[d.id + 'e'] || hostSet(d.id + 'e', d.what, -1); if (!S.A) S = null; }
  if (!S) { S = HOST.sets[d.id + 'n'] || hostSet(d.id + 'n', d.what, -1); if (!S.A) return null; }
  S.used = wave;
  if (d.entry != null && !HOST.seen[d.entry]) { HOST.seen[d.entry] = 1; HOST.kinds++; }
  var A = S.A, anim = 'walk', i = Math.floor(q * 1.27324) & 7, W = a.wind | 0, t = tick;
  if (W > 0) { if (!(a._dpW > 0) || W > a._dpW) a._dpW0 = W + 1; a._dpW = W; }
  else if (a._dpW > 0) { a._dpW = 0; a._dpHit = t; }
  if (a.flash && !a._dpFl) a._dpHurt = t;
  a._dpFl = a.flash;
  var n = A.counts.attack || 6, hit = n >= 8 ? 5 : 4;
  if (guard > 0) { anim = 'block'; i = guard > 17 ? 0 : 1; }
  else if (W > 0) { anim = 'attack'; i = min(hit - 1, floor((1 - W / (a._dpW0 || 24)) * hit)); }
  else if (a.rush > 0) { anim = 'attack'; i = hit - 1 + ((t >> 3) & 1); }
  else if (a._dpHit != null && t - a._dpHit < (n - hit) * 7) { anim = 'attack'; i = hit + floor((t - a._dpHit) / 7); }
  else if (a.stun > 0 || a.sleep > 0) { anim = 'hurt'; i = 1; }
  else if (a._dpHurt != null && t - a._dpHurt < 8) { anim = 'hurt'; i = 0; }
  else if (!(a.dx || a.dy) && a.k !== 1 && !a.rush) { anim = 'idle'; i = floor((t + (a.id | 0) * 7) / 10); }
  var L = A.anims[anim];
  if (!L || !L.length) { L = A.anims.walk; i = Math.floor(q * 1.27324) & 7; }
  return L[((i % L.length) + L.length) % L.length];
}
/* 죽을 때 쓰러짐 프레임 (fx 용): {list, k, flip} */
function hostDeath(a) {
  var d = a && a._dp; if (!HOST.on || !d) return null;
  var S = (d.elite && HOST.sets[d.id + 'e']) || HOST.sets[d.id + 'n'];
  if (!S || !S.A) return null;
  var L = S.A.anims.die || S.A.anims.hurt;
  return L && L.length ? { die: L, k: HOST.opt.scale, flip: a.facing > 0 } : null;
}
function hostName(a) { return a && a._dp && a._dp.name || ''; }

/* ---------------- 시련 보스 (5의 배수 웨이브) ---------------- */
function hostBossId(wave) {
  var kk = r10BossKey(wave), B = findBoss(kk[0]), o = HOST.opt;
  if (!B) return '';
  return kk[0] + '@' + (kk[1] ? (B.rig === 'dragon' ? o.dragonSize : o.bigBossSize) : o.bossSize);
}
function hostBossSprite(wave, want, pri) {
  if (!HOST.on || !(wave > 0)) return null;
  var kk = r10BossKey(wave), key = kk[0], B = findBoss(key), id = hostBossId(wave);
  if (!B) return null;
  var S = HOST.bosses[id];
  if (!S && want !== false && !HOST.bossWant[id]) {
    HOST.bossWant[id] = 1;
    enqueue({ boss: key, opt: { size: +id.split('@')[1] }, pri: pri == null ? -5 : pri }).then(function (b) {
      if (!HOST.on) return;
      var sp = new Sprite(b, { scale: HOST.opt.scale }); sp.made = HOST.wave; HOST.bosses[id] = sp;
      sp.list.forEach(function (an) { sp.anims[an].forEach(function (fr) { hostBitmap(fr.c, function (bm) { fr.c = bm; }); }); });
    }, function (err) { HOST.bossWant[id] = 0; HOST.log.push('보스 굽기 실패 ' + key + ': ' + (err && err.message)); });
  }
  return S || null;
}
function hostBossName(wave) { var B = findBoss(r10BossKey(wave)[0]); return B ? B.name : ''; }
function hostBossReady(wave) { return !!hostBossSprite(wave); }
/* 시련 보스 그리기 (화면 좌표 X,Y = 발). 그렸으면 true */
function hostDrawBoss(c, e, sign, wave, X, Y, soft, tick) {
  var S = hostBossSprite(wave);
  if (!S) return false;
  S.made = HOST.wave;
  var t = tick, anim = 'idle', i = floor(t / 10), W = e.wind | 0;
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
  else if (e.rush > 0) { anim = 'special'; i = ns - 2 + ((t >> 3) & 1); }
  else if (e._dpHit != null && t - e._dpHit < 28) {
    if (e._dpSlam) { anim = 'attack'; i = min(na - 1, 5 + floor((t - e._dpHit) / 9)); }
    else { anim = 'special'; i = ns - 1; }
  }
  else if (mv) { anim = 'walk'; i = floor(t / 6); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  drawSprite(c, S, anim, i, X, Y, { scale: HOST.opt.scale, flip: sign < 0, flash: e.flash > 0 && !soft ? .29 : 0 });
  c.restore();
  return true;
}
function hostStatus() {
  var n = 0, ready = 0;
  for (var id in HOST.sets) { n++; if (HOST.sets[id].A) ready++; }
  return { on: HOST.on, wave: HOST.wave, sets: n, ready: ready, baked: HOST.baked, fails: HOST.fails, kindsSeen: HOST.kinds, bosses: Object.keys(HOST.bosses), worker: WORKER_OK, log: HOST.log.slice(-8) };
}
