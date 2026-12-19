/* ==========================================================================
 * 99-export : 바깥에 보이는 이름표 (window.SiegeDotPack)
 * ========================================================================== */
var PACK_VERSION = '1.1.0';
function listBodies() {
  return sortedBodies().map(function (B) {
    return { key: B.key, name: B.name, size: B.size, order: B.order || BODIES.indexOf(B) + 1, rig: B.rig, flying: !!B.flying, gear: B.gear, looks: bodyLooks(B).length };
  });
}
function nameTable(T, skipBoss) { var o = {}; for (var k in T) if (!skipBoss || k.indexOf('b_') !== 0) o[k] = T[k].name; return o; }
var PACK_API = {
  version: PACK_VERSION,
  /* 화면 틈틈이 굽기(워커가 안 될 때): 한 번에 쓰는 시간·쉬는 시간(ms) */
  budgetMs: 6, restMs: 4,
  FPS: FPS,
  bodies: listBodies(),
  elements: ELEMENTS.map(function (e) { return { key: e.key, name: e.name, glow: e.glow, aura: e.aura }; }),
  parts: { weapons: nameTable(WEAPONS, true), shields: nameTable(SHIELDS), shoulders: nameTable(SHOULDERS), helms: nameTable(HELMS) },
  anims: { monster: ANIM_ORDER.slice(), boss: BOSS_ORDER.slice() },
  bosses: BOSSES.map(function (B) { return { key: B.key, name: B.name, title: B.title || '', element: B.element, weapon: B.weapon ? WEAPONS[B.weapon].name : '', rig: B.rig }; }),
  /* 목록 */
  catalog: function () { return buildCatalog(); },
  stats: function () { buildCatalog(); return CATALOG_STATS; },
  entry: function (x) { var s = resolveSpec(x); var L = buildCatalog(); for (var i = 0; i < L.length; i++) if (L[i].body === s.body && L[i].weapon === s.weapon && L[i].shield === s.shield && L[i].shoulder === s.shoulder && L[i].helm === s.helm && L[i].element === s.element && L[i].variant === s.variant) return L[i]; return null; },
  filter: catalogFilter,
  random: catalogRandom,
  spec: resolveSpec,
  /* 굽기·그리기 */
  monster: monster,
  boss: boss,
  prepare: prepare,
  draw: drawSprite,
  sheet: makeSheet,
  clearCache: clearCache,
  workerState: function () { return WORKER_OK; },
  /* DOM 없이 RGBA 로 (node·워커) */
  bake: { monster: function (x, opt) { return bakeSpec(resolveSpec(x), opt); }, boss: bakeBoss, uniform: uniformFrames },
  /* SIEGE R10.x 연결 */
  /* 게임이 직접 부르는 연결 (R10.8-dotpack 합본) */
  host: { install: hostInstall, wave: hostWave, picks: hostPicks, frame: hostFrame, death: hostDeath, name: hostName, bossName: hostBossName, bossReady: hostBossReady, bossKey: r10BossKey, drawBoss: hostDrawBoss, status: hostStatus, pools: HOST_POOLS, defaults: HOST_DEFAULT },
  r10: { install: r10Install, uninstall: r10Uninstall, status: r10Status, pick: r10Pick, drawBoss: r10DrawBoss, bossReady: r10BossReady, bossName: r10BossName, bossKey: r10BossKey, rows: R10_ROWS, bosses: R10_BOSSES, defaults: R10_DEFAULT },
  _serve: serveWorker
};
/* R10 게임 안에 붙었으면 자동 연결 (끄려면 이 파일보다 먼저 window.SIEGE_DOT_PACK_MANUAL = true) */
if (HAS_DOM && root && root.addEventListener) {
  var autoR10 = function () { if (!root.SIEGE_DOT_PACK_MANUAL && r10Present()) r10Install(root.SIEGE_DOT_PACK_R10 || null); };
  if (document.readyState === 'complete') setTimeout(autoR10, 0);
  else root.addEventListener('load', function () { setTimeout(autoR10, 0); });
}
