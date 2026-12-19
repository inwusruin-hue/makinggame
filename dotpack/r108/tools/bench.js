// node bench.js <file.html> [profile.json]
// Runs the game's own 120-mob benchmark (measure10) and prints per-role frame stats.
const { open } = require('./harness');
const fs = require('fs');
(async () => {
  const file = process.argv[2], prof = process.argv[3];
  const { b, pg, errs, readyMs } = await open(file);
  console.log('ready', readyMs, 'ms');
  await pg.waitForTimeout(1500);
  if (process.env.WARM) { await pg.evaluate(() => { if (typeof DP !== 'undefined' && DP) { DP.wave(20); } }); await pg.waitForTimeout(6000); }
  let cdp;
  if (prof) { cdp = await pg.context().newCDPSession(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
  await pg.evaluate(() => { if (typeof measure10 === 'function') measure10(); });
  await pg.waitForFunction(() => trial10.history.length >= 3 || (!trial10.active && trial10.history.length), null, { timeout: 120000, polling: 500 });
  if (prof) { const { profile } = await cdp.send('Profiler.stop'); fs.writeFileSync(prof, JSON.stringify(profile)); }
  const out = await pg.evaluate(() => trial10.history.map(v => {
    const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
    const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
    return { role: roles[v.role], mobs: v.low + '-' + v.hi, fx: v.peak, ult: v.ult, mean: +v.mean.toFixed(1), low1: +v.low1.toFixed(1), cpu: +avg(v.cpu).toFixed(2), cpu95: +q(v.cpu, .95).toFixed(2), logic: +avg(v.logic).toFixed(2), draw: +(avg(v.cpu) - avg(v.logic)).toFixed(2), frames: v.dt.length };
  }));
  console.table(out);
  console.log('errors', errs.length ? errs.slice(0, 8).join('\n') : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
