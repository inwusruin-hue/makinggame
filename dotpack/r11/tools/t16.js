// node t16.js <file> <out> : 수성준비 03 전리품 카드(석공의 망치 포함)·그림자 줄 확인
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/rc'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { chooseRole(1); start(103); memory.heroes = [0, 1, 2].map(i => i === 1 ? memory.heroes?.[1] : { level: 30, visualTier: 2, skills: [6], power108: 2.2 }); ghostStart(); });
  await pg.waitForTimeout(500);
  await pg.evaluate(() => { m.hand = [5, 2, 9]; m.loot.rank[2] = 1; m.card = 0; });
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: out + '-1.png' });
  await pg.screenshot({ path: out + '-2.png', clip: { x: 1290, y: 270, width: 560, height: 540 } });
  console.log('errors', errs.length ? errs.slice(0, 4).join('\n') : 'none'); await b.close();
})();
