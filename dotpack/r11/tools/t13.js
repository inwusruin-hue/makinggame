// node t13.js <file> <out> : 3직업 B 각성 날개 그림 확인(앞·뒷모습), 오류 확인
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/w'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  for (const r of [0, 1, 2]) {
    await pg.evaluate((r) => { chooseRole(r); start(103); prepare9(3); begin9(); m.level = 25; boardStats(); p.inv = 1e6; m.en.length = 0; }, r);
    await pg.waitForTimeout(400);
    await pg.evaluate(() => { fever9(); });
    await pg.waitForTimeout(900);
    const info = await pg.evaluate(() => ({ berserk: !!p.berserk, wing: !!r11WingC[role], t0: r11.wingT0, t: m.t }));
    console.log('role', r, JSON.stringify(info));
    // 플레이어 주변만 잘라 찍기
    const box = await pg.evaluate(() => { const tr = stageMatrix10; return { x: tr.e + p.x * tr.a, y: tr.f + p.y * tr.d, a: tr.a } });
    const clip = { x: Math.max(0, box.x - 260), y: Math.max(0, box.y - 330), width: 520, height: 400 };
    await pg.screenshot({ path: `${out}-${r}.png`, clip });
    await pg.evaluate(() => { p.compass = 4; p.poseDir = 4; });
    await pg.evaluate(() => { const f = p.compass; tick = (function (T) { return function () { T(); p.compass = 4 } })(tick) });
    await pg.waitForTimeout(300);
    await pg.screenshot({ path: `${out}-${r}b.png`, clip });
  }
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
