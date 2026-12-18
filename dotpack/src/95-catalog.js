/* ==========================================================================
 * 95-catalog : 3,000종+ 이름 붙은 몬스터 목록 + R10 칸 배치표
 *  - 체형 25 × (체형마다 무기·방패·어깨·투구 장비 조합 최대 12) × 속성 15(무속성+14)
 *  - 같은 조합에 정예 표시를 붙이면 두 배.
 * ========================================================================== */
var ROLE_BY_WEAPON = {
  none: '', dagger: '척후병', sword: '검사', scimitar: '약탈자', axe: '도끼병', mace: '철퇴병', club: '몽둥이꾼', spear: '창병',
  scythe: '낫잡이', hammer: '망치병', cleaver: '도살자', staff: '주술사', flail: '도리깨병', greatsword: '대검사', trident: '작살꾼', boneclub: '뼈몽둥이꾼'
};
var BARE_ROLE = { demon: '파괴자', gargoyle: '석상 파수꾼', golem: '바위 거인', ghoul: '시체 사냥꾼', werewolf: '사냥꾼', zombie: '떠돌이', mummy: '왕릉 수호자', hellhound: '', spider: '', harpy: '사냥꾼', batdemon: '흡혈 박쥐' };
var QUAD_ARMOR = { none: '', round: '가죽 갑주', spiked: '가시 갑주', tower: '철갑' };
var SIZE_TIER = { S: 1, M: 2, L: 3, XL: 4 };
var HEAVY = { greatsword: 1, hammer: 1, flail: 1, scythe: 1, tower: 1 };
var ELEMENT_KEYS = ['none'].concat(ELEMENTS.map(function (e) { return e.key; }));
var NUMERAL = ['', ' Ⅱ', ' Ⅲ', ' Ⅳ', ' Ⅴ', ' Ⅵ'];

function sortedBodies() {
  return BODIES.slice().sort(function (a, b) { return (a.order || BODIES.indexOf(a) + 1) - (b.order || BODIES.indexOf(b) + 1); });
}
function uniq(a) { var o = [], s = {}; (a || []).forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }

/* 체형 하나의 모든 장비 모양(중복 없는) */
function bodyLooks(B) {
  var g = B.gear || {};
  var W = B.noWeapon ? ['none'] : uniq(g.weapons && g.weapons.length ? g.weapons : ['none']);
  var S = B.noShield ? ['none'] : uniq(g.shields || ['none']);
  var SH = B.noShoulder ? ['none'] : uniq(g.shoulders || ['none']);
  var H = B.helmAt ? uniq(g.helms || ['none']) : ['none'];
  var out = [];
  W.forEach(function (w) {
    (w === 'staff' ? [0, 1] : [0]).forEach(function (v) {
      S.forEach(function (s) { SH.forEach(function (sh) { H.forEach(function (h) { out.push({ weapon: w, shield: s, shoulder: sh, helm: h, variant: v }); }); }); });
    });
  });
  return out;
}
/* 고르게 섞이도록 덜 쓴 장비부터 골라 최대 n개 */
function pickLoadouts(B, n) {
  var all = bodyLooks(B), used = {}, out = [];
  function u(k) { return used[k] || 0; }
  while (out.length < n && all.length) {
    var best = -1, bs = 1e9;
    for (var i = 0; i < all.length; i++) {
      var L = all[i], sc = u('w' + L.weapon + L.variant) * 8 + u('s' + L.shield) * 3 + u('o' + L.shoulder) * 2 + u('h' + L.helm);
      if (sc < bs) { bs = sc; best = i; }
    }
    var p = all.splice(best, 1)[0];
    used['w' + p.weapon + p.variant] = u('w' + p.weapon + p.variant) + 1; used['s' + p.shield] = u('s' + p.shield) + 1;
    used['o' + p.shoulder] = u('o' + p.shoulder) + 1; used['h' + p.helm] = u('h' + p.helm) + 1;
    out.push(p);
  }
  return out;
}
function roleName(B, L) {
  if (B.rig === 'quad') return QUAD_ARMOR[L.shield] || '';
  var r = L.weapon === 'none' ? (BARE_ROLE[B.key] || '') : ROLE_BY_WEAPON[L.weapon] || '';
  if (L.shield !== 'none' && r) r = '방패 ' + r;
  if (L.weapon === 'staff' && L.variant) r = '해골 ' + r;
  return r;
}

var CATALOG = null, CATALOG_STATS = null;
function buildCatalog(perBody) {
  if (CATALOG && !perBody) return CATALOG;
  perBody = perBody || 12;
  var list = [], combos = 0, looksTotal = 0;
  sortedBodies().forEach(function (B) {
    var looks = bodyLooks(B).length;
    looksTotal += looks; combos += looks * ELEMENT_KEYS.length * 2;
    var lo = pickLoadouts(B, perBody), seen = {};
    lo.forEach(function (L, li) {
      var role = roleName(B, L);
      ELEMENT_KEYS.forEach(function (ek) {
        var el = findElement(ek), base = (el ? el.name + ' ' : '') + B.name + (role ? ' ' + role : '');
        var k = seen[base] = (seen[base] || 0) + 1;
        var tier = min(5, (SIZE_TIER[B.size] || 2) + (HEAVY[L.weapon] || HEAVY[L.shield] ? 1 : 0) + (el ? 1 : 0));
        list.push({
          id: list.length, name: base + (k > 1 ? NUMERAL[k - 1] || ' ' + k : ''), body: B.key, bodyName: B.name, size: B.size,
          weapon: L.weapon, shield: L.shield, shoulder: L.shoulder, helm: L.helm, variant: L.variant,
          element: ek, elementName: el ? el.name : '무속성', loadout: li, tier: tier,
          code: [B.key, L.weapon, L.shield, L.shoulder, L.helm, ek].join('.') + (L.variant ? '.v' + L.variant : '')
        });
      });
    });
  });
  CATALOG = list;
  CATALOG_STATS = { bodies: BODIES.length, elements: ELEMENTS.length, looks: looksTotal, catalog: list.length, catalogWithElite: list.length * 2, combos: combos };
  return list;
}

/* ---------------- R10 몬스터 칸 배치표 (10줄 × 10칸 = skin 0~99) ----------------
 * R10: skin = 줄*10 + 칸. 줄 = 종족(고블린·비행수·오크·공성대·타이탄·흑마법사·돌진수·저격수·해골병·심연 기사),
 * 칸이 클수록 뒤 웨이브. 앞 칸은 무속성, 뒤로 갈수록 속성이 붙는다. */
function R(body, weapon, shield, shoulder, helm, element, variant) { return { body: body, weapon: weapon || 'none', shield: shield || 'none', shoulder: shoulder || 'none', helm: helm || 'none', element: element || 'none', variant: variant | 0 }; }
function RB(key) { return { boss: key }; }
var R10_ROWS = [
  [R('goblin', 'dagger', 0, 0, 'cap'), R('goblin', 'club', 'buckler', 'leather'), R('goblin', 'spear', 'round', 0, 'hood', 'earth'), R('goblin', 'scimitar', 0, 'fur', 'hood', 'fire'), R('goblin', 'axe', 'round', 'leather', 'cap', 'venom'),
   R('goblin', 'cleaver', 'buckler', 'fur', 0, 'frost'), R('goblin', 'sword', 'round', 'leather', 'hood', 'storm'), R('goblin', 'flail', 'buckler', 'fur', 'cap', 'plague'), R('goblin', 'scimitar', 'round', 'leather', 'hood', 'shadow'), R('goblin', 'cleaver', 'round', 'fur', 'cap', 'magma')],
  [R('harpy'), R('batdemon'), R('harpy', 'spear', 0, 0, 0, 'wind'), R('batdemon', 'dagger', 0, 0, 0, 'blood'), R('harpy', 'dagger', 0, 0, 0, 'storm'),
   R('batdemon', 0, 0, 0, 0, 'shadow'), R('harpy', 'trident', 0, 0, 0, 'frost'), R('batdemon', 'dagger', 0, 0, 0, 'fire'), R('harpy', 'spear', 0, 0, 0, 'arcane'), R('batdemon', 0, 0, 0, 0, 'void')],
  [R('orc', 'axe', 'round', 'iron'), R('orc', 'club', 'round', 'leather', 'cap'), R('orc', 'mace', 'spiked', 'iron', 'horned', 'fire'), R('orc', 'cleaver', 'round', 'fur', 'cap', 'earth'), R('orc', 'hammer', 'tower', 'iron', 'horned', 'frost'),
   R('orc', 'spear', 'spiked', 'spiked', 'cap', 'venom'), R('orc', 'flail', 'tower', 'bone', 'horned', 'blood'), R('orc', 'axe', 'spiked', 'spiked', 'horned', 'magma'), R('orc', 'mace', 'tower', 'iron', 'cap', 'storm'), R('orc', 'flail', 'spiked', 'bone', 'horned', 'shadow')],
  [R('ogre', 'club', 0, 'fur'), R('troll', 'club', 'round', 'fur'), R('ogre', 'hammer', 0, 'iron', 0, 'earth'), R('golem', 0, 0, 0, 0, 'earth'), R('troll', 'spear', 'round', 'bone', 0, 'venom'),
   R('ogre', 'boneclub', 0, 'bone', 0, 'blood'), R('golem', 'hammer', 0, 0, 0, 'magma'), R('troll', 'hammer', 0, 'fur', 0, 'frost'), R('ogre', 'cleaver', 0, 'iron', 0, 'fire'), R('golem', 'club', 0, 0, 0, 'arcane')],
  [RB('titan'), RB('tyrant'), RB('king_flame'), RB('king_frost'), RB('king_storm'), RB('king_venom'), RB('king_bone'), RB('king_blood'), RB('wraithlord'), RB('king_void')],
  [R('necromancer', 'staff'), R('cultist', 'dagger'), R('necromancer', 'staff', 0, 0, 0, 'shadow', 1), R('cultist', 'staff', 0, 0, 0, 'fire'), R('devil', 'staff', 0, 0, 0, 'blood'),
   R('necromancer', 'scythe', 0, 'bone', 0, 'soul'), R('cultist', 'scythe', 0, 'bone', 0, 'arcane'), R('mummy', 'staff', 0, 0, 0, 'plague'), R('sporefiend', 'staff', 0, 'leather', 0, 'venom'), R('necromancer', 'staff', 0, 'bone', 0, 'void', 1)],
  [R('hellhound'), R('hellhound', 0, 'round', 0, 0, 'fire'), R('werewolf'), R('hellhound', 0, 'spiked', 0, 0, 'magma'), R('werewolf', 'axe', 0, 'leather', 0, 'blood'),
   R('hellhound', 0, 'tower', 0, 0, 'shadow'), R('minotaur', 'axe', 0, 'iron', 0, 'earth'), R('werewolf', 'scimitar', 0, 'spiked', 0, 'frost'), R('hellhound', 0, 'spiked', 'bone', 0, 'soul'), R('minotaur', 'greatsword', 0, 'spiked', 0, 'storm')],
  [R('lizardman', 'spear'), R('lizardman', 'trident', 'buckler'), R('devil', 'trident', 0, 0, 0, 'fire'), R('lizardman', 'spear', 'round', 'leather', 0, 'venom'), R('spider', 0, 0, 0, 0, 'venom'),
   R('devil', 'spear', 0, 'spiked', 0, 'storm'), R('lizardman', 'trident', 'kite', 'bone', 0, 'frost'), R('spider', 0, 0, 'spiked', 0, 'shadow'), R('devil', 'dagger', 'buckler', 'bone', 0, 'arcane'), R('lizardman', 'spear', 'kite', 'leather', 0, 'wind')],
  [R('skeleton', 'sword'), R('zombie'), R('skeleton', 'spear', 'round', 'bone', 'cap'), R('ghoul', 'cleaver', 0, 0, 0, 'blood'), R('skeleton', 'axe', 'kite', 'iron', 'horned', 'frost'),
   R('mummy', 0, 0, 0, 0, 'plague'), R('skeleton', 'scythe', 'skull', 'bone', 'crown', 'soul'), R('zombie', 'cleaver', 0, 0, 0, 'venom'), R('skeleton', 'greatsword', 0, 'spiked', 'horned', 'shadow'), R('ghoul', 'scimitar', 0, 0, 0, 'void')],
  [R('darkknight', 'sword', 'kite', 'iron'), R('wraith', 'sword', 'kite', 'spiked', 0, 'soul'), R('darkknight', 'mace', 'tower', 'spiked', 0, 'fire'), R('demon', 'axe', 'spiked', 'spiked', 0, 'magma'), R('wraith', 'greatsword', 0, 'iron', 0, 'shadow'),
   R('gargoyle', 'spear', 0, 0, 0, 'earth'), R('darkknight', 'greatsword', 0, 'iron', 0, 'blood'), R('abomination', 'cleaver', 0, 'bone', 0, 'plague'), R('demon', 'scythe', 'skull', 'bone', 0, 'void'), R('darkknight', 'flail', 'spiked', 'spiked', 0, 'arcane')]
];
/* R10 보스(시련) 순서: 보통 시련 / 15웨이브마다 큰 보스 */
var R10_BOSSES = { normal: ['titan', 'king_flame', 'king_frost', 'king_storm', 'king_venom', 'king_bone', 'king_blood', 'king_void', 'wraithlord', 'tyrant'], big: ['firedragon', 'tyrant', 'darkdragon', 'titan'] };
