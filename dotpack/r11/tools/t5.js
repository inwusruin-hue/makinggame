// node t5.js <file> <out> : 네 벽 가까이서 보기(목·석·철·룬)
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/t5'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(1200);
  await pg.evaluate(() => {
    chooseRole(1); start(103); prepare9(2); best9(); begin9(); p.inv = 1e6;
    const L = [5, 15, 40, 80]; m.walls.forEach((w, i) => { w.level = L[i]; syncWall(w); w.hp = w.max; }); base9state = -1;
    m.walls[2].hp = Math.round(m.walls[2].max * .5);
    for (const e of m.en) e.hp = 0; m.en.length = 0; m.queue.length = 0; m.count = 0;
  });
  const spots = { N: [0, -150], S: [0, 120], E: [250, 0], W: [-250, 0] };
  for (const [k, [dx, dy]] of Object.entries(spots)) {
    await pg.evaluate(([dx, dy]) => { p.x = O9 + dx; p.y = O9 + dy; cam.x = p.x; cam.y = p.y; }, [dx, dy]);
    await pg.waitForTimeout(700); await pg.screenshot({ path: `${out}-${k}.png` });
  }
  console.log('errors', errs.length ? errs.slice(0, 8).join('\n') : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
