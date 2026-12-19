const { open } = require('./harness');
(async () => {
  const { b, pg, errs } = await open(process.argv[2]);
  await pg.waitForTimeout(1200);
  await pg.evaluate(() => { chooseRole(0); start(103); prepare9(3); best9(); begin9(); p.inv = 1e6; m.en.length = 0; m.sent = m.count; });
  for (const lv of [1, 15, 45, 100, 180, 260]) {
    await pg.evaluate((lv) => { for (const w of m.walls) { w.level = lv; syncWall(w); w.hp = w.max; } base9state = -1; m.en.length = 0; p.x = O9 - 250; p.y = O9 + 10; cam.x = O9 - 250; cam.y = O9; }, lv);
    await pg.waitForTimeout(700);
    await pg.screenshot({ path: `/tmp/r108/out/wall-${lv}.png`, clip: { x: 0, y: 60, width: 960, height: 960 } });
  }
  console.log('errors', errs.length ? errs.slice(0, 4).join('\n') : 'none');
  await b.close();
})();
