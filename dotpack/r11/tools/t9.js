// node t9.js <file> <role> <out> : 실제 웨이브 진행 → 투사체·근접 궤적·방패 막기·팩 도트 확인
const { open } = require('./harness');
(async () => {
  const [file, role = '0', out = '/tmp/r11/shots/m', wave = '12'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate(([r, w]) => { chooseRole(r); start(103); prepare9(w); begin9(); m.level = 25; boardStats(); p.inv = 1e6; }, [+role, +wave]);
  const shots = [];
  for (let k = 0; k < 4; k++) {
    await pg.waitForTimeout(2600);
    const info = await pg.evaluate(() => {
      // 방패 막기 하나 강제로 보여 주기
      const sh = m.en.find(e => e.hp > 0 && here(e) && (e.elite || e.k === 7));
      if (sh) { sh.guardAt = 0; sh.weak = 0; const r = guard108(sh); if (!r) { sh.taunt108 = m.t + 34; } }
      return {
        t: m.t, en: m.en.length, pack: m.en.filter(e => e._dpOK).length, proj: m.zones.filter(z => z.from && z.at >= m.t).map(z => z.r11k || '?').join(','),
        swing: m.en.filter(e => e.swing108 > m.t).length, guard: m.en.filter(e => e.taunt108 > m.t).length, count: m.count, fps: Math.round(fps || 0)
      };
    });
    console.log('t', k, JSON.stringify(info));
    const f = out + '-' + k + '.png'; await pg.screenshot({ path: f }); shots.push(f);
  }
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
