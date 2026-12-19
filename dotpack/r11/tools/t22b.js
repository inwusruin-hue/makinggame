// node t22b.js <file> <out-prefix> [gradeOff] : 20웨이브 시작 직후·6초 뒤 화면 (검은 실루엣 원인 찾기용 A/B)
const { open } = require('./harness');
(async () => {
  const [file, out, off] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate((off) => { if (off) window.r11GradeOn = false; chooseRole(0); start(123); prepare9(20); begin9(); m.level = 40; boardStats(); p.inv = 0; p.hp = p.max = 60000; m.heart.max = m.heart.hp = 1e9; }, !!off);
  await pg.waitForTimeout(1650);
  await pg.screenshot({ path: out + '-a.png' });
  const info = await pg.evaluate(() => { const L = m.en.slice(0, 400); let n = 0, packed = 0; for (const e of L) { n++; try { if (DP.host && DP.host.frame && DP.host.frame(e)) packed++ } catch (z) { } } return { en: m.en.length, n, packed, sets: Object.keys((window.SiegeDotPack && SiegeDotPack.host && SiegeDotPack.host.sets) || {}).length } });
  console.log('info', JSON.stringify(info));
  await pg.waitForTimeout(4500);
  await pg.evaluate(() => { p.hp = p.max });
  await pg.screenshot({ path: out + '-b.png' });
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
