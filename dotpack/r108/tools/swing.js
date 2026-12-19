const { open, freeze } = require('./harness');
(async () => {
  const { b, pg, errs } = await open(process.argv[2]);
  await pg.waitForTimeout(1200);
  await freeze(pg);
  const r = await pg.evaluate(() => {
    chooseRole(1); start(103); prepare9(5); best9(); begin9(); p.inv = 1e9; p.max = p.hp = 1e7;
    const e = m.judge; let sawWind = 0, swung = 0, errs = [];
    for (let i = 0; i < 4000 && !swung; i++) { try { tick(); if (i % 4 === 0) paint106(); } catch (z) { errs.push(z.message); break; } if (e.wind > 0) sawWind = 1; if (sawWind && e.swing108 > m.t) swung = i; }
    return { judge: !!e, sawWind, swung, buf: !!mix9.buf.bossSwing108, dur: mix9.buf.bossSwing108 && mix9.buf.bossSwing108.duration, voices: mix9.voices.filter(v => v.group && v.end > audio.currentTime).map(v => v.group).join(','), errs, boss: bossName101(), ready: DP.bossReady(5) };
  });
  console.log(JSON.stringify(r)); console.log('errors', errs.length ? errs.slice(0, 3).join('\n') : 'none');
  await b.close();
})();
