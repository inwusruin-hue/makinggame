const { open } = require('./harness');
(async () => {
  const [file] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => {
    chooseRole(1); start(103); prepare9(8); begin9(); m.level = 25; boardStats(); p.inv = 1e6;
    memory.heroes = [0, 1, 2].map(i => i === 1 ? memory.heroes?.[1] : { level: 30, visualTier: 2, skills: [6], power108: 2.2, base108: 70 });
    ghostStart(); loop = function () { };
    let vc = 0; const V = r11GVault; r11GVault = function () { vc++; return V.apply(this, arguments) };
    const a = m.allies108[0]; a.x = O9; a.y = O9 + 40; a.vault = null;
    const e = m.en.find(e => e.hp > 0); e.x = O9 + 30; e.y = O9 + WY104 + 160; e.hp = e.max = 1e7; e.speed = 0; a.goal = e; a.target = e.id; a.pick = m.t + 9999; a.spell = m.t + 9999;
    const log = [];
    for (let i = 0; i < 70; i++) { tick(); if (e.hp <= 0) break; e.x = O9 + 30; e.y = O9 + WY104 + 160; if (i % 5 === 0 || a.vault) log.push(i + ':' + Math.round(a.y - O9) + (a.vault ? 'V' : '') + '/' + Math.round(sd104(2, a))) }
    return { vc, log: log.join(' '), wall: m.walls[2].hp, DY: DY.join(','), WY104, R11_WT };
  });
  console.log(JSON.stringify(r));
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
