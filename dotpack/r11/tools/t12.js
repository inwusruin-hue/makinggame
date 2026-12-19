// node t12.js <file> <role> <out> : 그림자 동료(저장된 직업만·추격·공격·큰 기술·벽 넘기) 확인
const { open } = require('./harness');
(async () => {
  const [file, role = '1', out = '/tmp/r11/shots/g', wave = '8'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  const r0 = await pg.evaluate(([r, w]) => {
    chooseRole(r); start(103); prepare9(w); begin9(); m.level = 25; boardStats(); p.inv = 1e6;
    // 저장 없음 → 그림자 0
    const keep = memory.heroes; memory.heroes = []; memory.heroes[r] = keep?.[r]; ghostStart(); const none = m.allies108.length;
    // 다른 두 직업 저장 → 그림자 2
    memory.heroes = [0, 1, 2].map(i => i === r ? keep?.[r] : { level: 30, visualTier: 2, skills: [6], power108: 2.2, base108: 70 });
    ghostStart();
    window.__g = { dmg: 0, own: 0, hits: 0, big: 0, shots: 0, vault: 0, atk: 0 };
    const D = damage; damage = function (e, d, t, f, mm) { const h = e && e.hp; const r2 = D.apply(this, arguments); if (e && h > e.hp) { if (m.ghost102) { __g.dmg += h - e.hp; __g.hits++ } else __g.own += h - e.hp } return r2 };
    const V = r11GVault; r11GVault = function () { __g.vault++; return V.apply(this, arguments) }; const B = r11GBig; r11GBig = function (a) { __g.big++; __g['b' + a.role] = (__g['b' + a.role] || 0) + 1; return B.apply(this, arguments) };
    return { none, two: m.allies108.map(a => a.role).join(','), pressure: r11ShadowPressure(), frames: party.map(a => a.length).join('/'), fr: [party[0][0].a.height, party[0][0].ay, party[0][9]?.a.height] };
  }, [+role, +wave]);
  console.log('start', JSON.stringify(r0));
  for (let k = 0; k < 5; k++) {
    await pg.waitForTimeout(2400);
    const info = await pg.evaluate(() => {
      for (const a of m.allies108) { if (a.vault && !a.__v) { __g.vault++; a.__v = 1 } if (!a.vault) a.__v = 0; if (a.atk0 > (a.__a || -1)) { __g.atk++; a.__a = a.atk0 } }
            __g.shots = Math.max(__g.shots, m.r11gShots.length);
      return { t: m.t, en: m.en.filter(e => e.hp > 0).length, g: m.allies108.map(a => ({ r: a.role, x: Math.round(a.x - O9), y: Math.round(a.y - O9), goal: a.goal ? Math.round(dist(a, a.goal)) : -1, out: m.walls.some(w => sd104(w.i, a) > 0) })), ...__g, dmg: Math.round(__g.dmg), own: Math.round(__g.own), fps: Math.round(fps || 0) };
    });
    console.log('t', k, JSON.stringify(info));
    await pg.screenshot({ path: out + '-' + k + '.png' });
  }
  // 그림자를 성 밖 적 쪽으로 보내 벽 넘기 확인
  const v = await pg.evaluate(async () => {
    const a = m.allies108[0]; a.x = O9; a.y = O9 + 40; const w = m.walls[2]; const e = m.en.find(e => e.hp > 0) || null;
    if (e) { e.x = O9 + 30; e.y = O9 + WY104 + 160; a.goal = e; a.target = e.id; a.pick = m.t + 999 }
    return { has: !!e, wallHp: w.hp };
  });
  await pg.waitForTimeout(1500);
  const v2 = await pg.evaluate(() => ({ vault: __g.vault, a0: { x: Math.round(m.allies108[0].x - O9), y: Math.round(m.allies108[0].y - O9), out: sd104(2, m.allies108[0]) > 0 } }));
  console.log('vault test', JSON.stringify(v), JSON.stringify(v2));
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
