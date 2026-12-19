// node t23d.js <file> <role> : 필살기 구간 FPS, r11PerfOn 켬/끔을 번갈아 여러 번(흐름 차이 상쇄)
const { open } = require('./harness');
(async () => {
  const [file, roleS] = process.argv.slice(2); const R = +roleS || 0;
  const { b, pg } = await open(file);
  await pg.waitForTimeout(1500);
  const res = { on: [], off: [] };
  const seq = ['on', 'off', 'on', 'off', 'on', 'off', 'off', 'on'];
  for (let k = 0; k < seq.length; k++) {
    const cfg = seq[k];
    await pg.evaluate((on) => { r11PerfOn = on }, cfg === 'on');
    await pg.evaluate((r) => {
      chooseRole(r); start(103); prepare9(20); best9(); begin9(); m.level = 60; boardStats(); p.inv = 1e6; m.rankR = 3;
      for (let i = m.en.length; i < 120; i++) { let a = queue10(i % 8, types[i % 8]); if (!a) break; a.x = O9 + Math.cos(2.4 * i) * (188 + 3.95 * i); a.y = O9 + Math.sin(2.4 * i) * (118 + 2.05 * i) }
      for (let a of m.en) a.hp = a.max = 1e7; for (let w of m.walls) w.hp = w.max = 1e7; m.heart.hp = m.heart.max = 1e7;
    }, R);
    await pg.waitForTimeout(1200);
    const r = await pg.evaluate(() => new Promise(res => { const i = slot10[8]; p.cd[i] = 0; try { skill(i) } catch (z) { } let n = 0, t0 = performance.now(); function f(t) { n++; if (t - t0 < 5200) requestAnimationFrame(f); else res(+(n * 1000 / (t - t0)).toFixed(1)) } requestAnimationFrame(f) }));
    if (k > 0) res[cfg].push(r); else res.warm = r;
  }
  const avg = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  console.log(JSON.stringify(res), 'avg on', avg(res.on), 'off', avg(res.off));
  await b.close();
})();
