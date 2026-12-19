// node t23b.js <file> <role> : 120마리 + 필살기 구간 CPU 프로파일 → 함수별 자체 시간 상위
const { open } = require('./harness');
(async () => {
  const [file, roleS] = process.argv.slice(2); const R = +roleS || 0;
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(1500);
  await pg.evaluate((r) => {
    chooseRole(r); start(103); prepare9(20); best9(); begin9(); m.level = 60; boardStats(); p.inv = 1e6; m.rankR = 3;
    for (let i = m.en.length; i < 120; i++) { let a = queue10(i % 8, types[i % 8]); if (!a) break; a.x = O9 + Math.cos(2.4 * i) * (188 + 3.95 * i); a.y = O9 + Math.sin(2.4 * i) * (118 + 2.05 * i) }
    for (let a of m.en) a.hp = a.max = 1e7; for (let w of m.walls) w.hp = w.max = 1e7; m.heart.hp = m.heart.max = 1e7;
  }, R);
  await pg.waitForTimeout(1000);
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 250 }); await cdp.send('Profiler.start');
  const res = await pg.evaluate(() => new Promise(res => { const i = slot10[8]; p.cd[i] = 0; try { skill(i) } catch (z) { } let n = 0, t0 = performance.now(); function f(t) { n++; if (t - t0 < 5200) requestAnimationFrame(f); else res({ fps: +(n * 1000 / (t - t0)).toFixed(1), fx: m.fx.length, seq: (typeof r11Seq !== 'undefined' ? r11Seq.length : -1), en: m.en.length }) } requestAnimationFrame(f) }));
  const { profile } = await cdp.send('Profiler.stop');
  const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n]));
  const dt = profile.timeDeltas; const cnt = new Map();
  profile.samples.forEach((id, k) => cnt.set(id, (cnt.get(id) || 0) + (dt[k] || 0)));
  for (const [id, us] of cnt) { const n = byId.get(id); const name = (n.callFrame.functionName || '(anon)') + ':' + n.callFrame.lineNumber; self.set(name, (self.get(name) || 0) + us) }
  const tot = [...self.values()].reduce((a, b) => a + b, 0);
  console.log('fps', JSON.stringify(res), 'total ms', (tot / 1000).toFixed(0));
  [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 28).forEach(([k, v]) => console.log((v / 1000).toFixed(0).padStart(6), 'ms', (v / tot * 100).toFixed(1).padStart(5) + '%', k));
  await b.close();
})();
