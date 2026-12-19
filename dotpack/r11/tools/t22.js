// node t22.js <file> : 시련 보스 기운·입자(46-bossfx) 화면 확인 + 켜고/끄고 FPS
const { open } = require('./harness');
const OUT = '/tmp/r11/shots/bfx';
(async () => {
  const file = process.argv[2];
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  const fps = async (ms) => pg.evaluate((ms) => new Promise(res => { let n = 0, t0 = performance.now(); function f(t) { n++; if (t - t0 < ms) requestAnimationFrame(f); else res(+(n * 1000 / (t - t0)).toFixed(1)) } requestAnimationFrame(f) }), ms);
  if (process.env.GEMOFF) await pg.evaluate(() => { r11GemOn = false });
  let first = true;
  for (const w of [15, 10, 20, 45]) {
    await pg.evaluate((w) => { chooseRole(0); start(103 + w); prepare9(w); begin9(); m.level = 40; boardStats(); p.inv = 0; p.hp = p.max = 60000; m.heart.max = m.heart.hp = 1e9; }, w);
    for (let i = 0; i < 40; i++) { const ok = await pg.evaluate(() => !!(m.judge && m.judge.hp > 0)); if (ok) break; await pg.waitForTimeout(250); }
    for (let i = 0; i < 60; i++) { const ok = await pg.evaluate(() => DP.bossReady(m.wave)); if (ok) break; await pg.waitForTimeout(250); await pg.evaluate(() => { p.hp = p.max }) }
    const s = await pg.evaluate(() => { const e = m.judge; if (!e) return null; e.x = p.x + 240; e.y = p.y - 30; return { wave: m.wave, name: bossName101(), key: DP.bossKey(m.wave), ready: DP.bossReady(m.wave) } });
    console.log('boss', JSON.stringify(s));
    await pg.waitForTimeout(1400);
    await pg.evaluate(() => { const e = m.judge; if (e) { e.x = p.x + 240; e.y = p.y - 30; } p.hp = p.max });
    await pg.waitForTimeout(250);
    await pg.screenshot({ path: OUT + '-' + w + '.png' });
    if (first) {
      first = false;
      const on1 = await fps(2500);
      await pg.evaluate(() => { r11BfxOn = false });
      const off1 = await fps(2500);
      await pg.evaluate(() => { r11BfxOn = true });
      const on2 = await fps(2500);
      console.log('fps bfx on/off/on', on1, off1, on2);
      await pg.evaluate(() => { r11BfxOn = false; const e = m.judge; if (e) { e.x = p.x + 240; e.y = p.y - 30; } });
      await pg.waitForTimeout(150);
      await pg.screenshot({ path: OUT + '-' + w + '-off.png' });
      await pg.evaluate(() => { r11BfxOn = true });
    }
  }
  console.log('errors', errs.length ? errs.slice(0, 8).join('\n') : 'none');
  await b.close();
})();
