// node t8.js <file> <out> : 강화 제단(설명서·아이콘·툴팁·Lv 100) 확인
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/a'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  const s0 = await pg.evaluate(() => { forge(); memory.shards = 3000000; memory.bestWave = 35; delete (memory.r11 || {}).altarSeen; return { mode, lv: memory.lv.join(','), r11lv: (memory.r11lv || []).join(',') }; });
  console.log('start', JSON.stringify(s0));
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: out + '-1.png' });
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(200);
  const s1 = await pg.evaluate(() => { const r = []; for (let n = 0; n < 30; n++) upgrade10(2); for (let n = 0; n < 12; n++) upgrade10(6); for (let n = 0; n < 12; n++) upgrade10(7); for (let n = 0; n < 3; n++) upgrade10(0); upgrade10(1); return { mode, help: r11.altarHelp, r11lv: memory.r11lv.join(','), lv: memory.lv.join(','), shards: memory.shards, notice }; });
  console.log('after', JSON.stringify(s1));
  await pg.mouse.move(1180 * 1.2, 240 * 1.2); await pg.waitForTimeout(300);
  await pg.screenshot({ path: out + '-2.png' });
  // 저장 → 다시 불러오기(enrich) 해도 그대로인지
  const s2 = await pg.evaluate(() => { persist(); const raw = readMemory(); const a = enrich(raw); return { r11lv: a.r11lv.join(','), lv: a.lv.join(',') }; });
  console.log('reload', JSON.stringify(s2));
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
