// node t23.js <file> : 120마리 + 필살기(F) 실제 발동 FPS (R10.8 · R11 같은 방법). 직업마다 5.2초
const { open } = require('./harness');
(async () => {
  const file = process.argv[2];
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(1500);
  const rows = [];
  for (const r of [0, 1, 2]) {
    await pg.evaluate((r) => {
      chooseRole(r); start(103); prepare9(20); best9(); begin9(); m.level = 60; boardStats(); p.inv = 1e6; m.rankR = 3;
      for (let i = m.en.length; i < 120; i++) { let a = queue10(i % 8, types[i % 8]); if (!a) break; a.x = O9 + Math.cos(2.4 * i) * (188 + 3.95 * i); a.y = O9 + Math.sin(2.4 * i) * (118 + 2.05 * i) }
      for (let a of m.en) a.hp = a.max = 1e7; for (let w of m.walls) w.hp = w.max = 1e7; m.heart.hp = m.heart.max = 1e7;
    }, r);
    await pg.waitForTimeout(1000);
    const res = await pg.evaluate(() => new Promise(res => {
      const i = slot10[8]; p.cd[i] = 0; try { skill(i) } catch (z) { }
      const dts = []; let last = performance.now(), t0 = last, ultF = 0, n = 0, fxPeak = 0;
      const active = () => !!(m.storm || m.r11charge || (typeof r11Seq !== 'undefined' && r11Seq.some(s => s.kind !== 'flash')));
      function f(t) { dts.push(t - last); last = t; n++; if (active()) ultF++; fxPeak = Math.max(fxPeak, m.fx.length); if (t - t0 < 5200) requestAnimationFrame(f); else { const s = [...dts].sort((a, b) => b - a); const avg = a => a.reduce((x, y) => x + y, 0) / a.length; res({ role: roles[role], mobs: m.en.length, ultFrames: ultF, frames: n, fxPeak, mean: +(1000 / avg(dts)).toFixed(1), low1: +(1000 / avg(s.slice(0, Math.max(1, Math.ceil(s.length / 100))))).toFixed(1) }) } }
      requestAnimationFrame(f);
    }));
    rows.push(res);
  }
  console.table(rows);
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
