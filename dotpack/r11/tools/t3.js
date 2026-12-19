// node t3.js <file> <role> <off:0|1> : 기술 난사 FPS (off=1이면 타격감 끔)
const { open } = require('./harness');
(async () => {
  const [file, role = '2', off = '0'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(1200);
  await pg.evaluate(([r, off]) => {
    chooseRole(r); start(103); prepare9(12); best9(); begin9(); m.level = 30; boardStats(); p.inv = 1e6;
    if (off) { window.r11Impact = () => {}; r11Hooks.world = r11Hooks.world.filter(f => f !== r11HitArt); }
    for (let i = m.en.length; i < 110; i++) { let a = queue10(i % 8, types[i % 8]); a.x = O9 + Math.cos(2.4 * i) * (120 + 2.2 * i); a.y = O9 + Math.sin(2.4 * i) * (90 + 1.2 * i); }
  }, [+role, +off]);
  await pg.waitForTimeout(500);
  const res = [];
  for (let rep = 0; rep < 3; rep++) {
    for (let i = 0; i < 12; i++) { await pg.evaluate(() => { for (const i of [0, 1, 5, 7]) p.cd[i] = 0; skill(slot10[(m.t >> 3) % 4]); if (m.en.length < 100) for (let j = 0; j < 12; j++) { let a = queue10(j % 8, types[j % 8]); a.x = p.x + Math.cos(j) * 260; a.y = p.y + Math.sin(j) * 160 } }); await pg.waitForTimeout(250); }
    res.push(await pg.evaluate(() => Math.round(fps) + '/' + m.en.length + '/fx' + m.fx.length));
  }
  console.log('role', role, 'off', off, res.join('  '), errs.length ? 'ERR ' + errs[0] : '');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
