// node t14.js <file> <out> : 장별 바닥 테마 굽기 시간·화면 확인
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/land'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  const first = await pg.evaluate(() => ({ ...R11_LAND_STATE }));
  console.log('boot bake', JSON.stringify(first));
  for (const w of [3, 18, 33, 48, 63]) {
    await pg.evaluate((w) => { chooseRole(0); start(103); prepare9(w); begin9(); m.level = 25; boardStats(); p.inv = 1e6; m.en.length = 0; m.wave = w; }, w);
    await pg.waitForTimeout(1200);
    const s = await pg.evaluate(() => ({ ...R11_LAND_STATE, wave: m.wave, fps: Math.round(fps || 0) }));
    console.log('wave', w, JSON.stringify(s));
    await pg.screenshot({ path: `${out}-${w}.png` });
  }
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
