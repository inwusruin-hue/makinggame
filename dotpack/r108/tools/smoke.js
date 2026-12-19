// node smoke.js <file> : load, start role, wave, spawn mobs, wait, screenshot, report host status
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r108/out/smoke', role = '0', wave = '12', mobs = '80', secs = '4'] = process.argv.slice(2);
  const { b, pg, errs, readyMs } = await open(file);
  console.log('ready ms', readyMs);
  await pg.waitForTimeout(1500);
  await pg.evaluate(([r, w, n]) => {
    chooseRole(r); start(103); prepare9(w); best9(); begin9(); m.level = 10; boardStats(); p.inv = 1e6;
    for (let i = m.en.length; i < n; i++) { let a = queue10(i % 8, types[i % 8]); a.x = O9 + Math.cos(2.4 * i) * (188 + 3.95 * i); a.y = O9 + Math.sin(2.4 * i) * (118 + 2.05 * i); }
  }, [+role, +wave, +mobs]);
  await pg.waitForTimeout(+secs * 1000);
  await pg.screenshot({ path: out + '.png' });
  const info = await pg.evaluate(() => ({ mode, wave: m.wave, en: m.en.length, ok: m.en.filter(e => e._dpOK).length, host: DP ? DP.status() : null, allies: (m.allies108 || []).length, boss: bossName101(), errors: siegeHealth.errors.slice(0,3).map(e=>JSON.stringify(e).slice(0,900)), fps, stopped: typeof stopped106!=="undefined"?stopped106:null }));
  console.log(JSON.stringify(info, null, 0));
  console.log('errors', errs.length ? errs.slice(0, 8).join('\n') : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
