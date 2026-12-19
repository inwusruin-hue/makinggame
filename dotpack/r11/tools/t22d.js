// node t22d.js <file> : 보스 발밑 효과 켜고/끄고 30프레임마다 번갈아 재기(흐름 차이 상쇄)
const { open } = require('./harness');
(async () => {
  const file = process.argv[2];
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { chooseRole(0); start(118); prepare9(15); begin9(); m.level = 40; boardStats(); p.inv = 0; p.hp = p.max = 60000; m.heart.max = m.heart.hp = 1e9; });
  for (let i = 0; i < 80; i++) { const ok = await pg.evaluate(() => !!(m.judge && m.judge.hp > 0 && DP.bossReady(m.wave))); if (ok) break; await pg.waitForTimeout(250); await pg.evaluate(() => { p.hp = p.max }) }
  await pg.waitForTimeout(1000);
  const r = await pg.evaluate(() => new Promise(res => {
    const S = { on: [], off: [] }; let last = performance.now(), n = 0, t0 = last;
    function f(t) { const dt = t - last; last = t; const e = m.judge; if (e) { e.x = p.x + 240; e.y = p.y - 30; } p.hp = p.max; (r11BfxOn ? S.on : S.off).push(dt); n++; if (n % 30 === 0) r11BfxOn = !r11BfxOn; if (t - t0 < 12000) requestAnimationFrame(f); else { const avg = a => a.slice(2).reduce((x, y) => x + y, 0) / Math.max(1, a.length - 2); res({ on: +(1000 / avg(S.on)).toFixed(1), off: +(1000 / avg(S.off)).toFixed(1), nOn: S.on.length, nOff: S.off.length }) } }
    requestAnimationFrame(f);
  }));
  console.log('interleaved', JSON.stringify(r));
  // 그리기 함수만 따로: boss101 를 200번 (효과 켬/끔)
  const micro = await pg.evaluate(() => { const e = m.judge; const T = (on) => { r11BfxOn = on; c.save(); const t0 = performance.now(); for (let i = 0; i < 200; i++) boss101(e); c.restore(); return +((performance.now() - t0) / 200).toFixed(3) }; T(true); T(false); return { onMs: T(true), offMs: T(false), on2: T(true), off2: T(false) } });
  console.log('boss101 ms/call', JSON.stringify(micro));
  console.log('errors', errs.filter(s => !/willReadFrequently/.test(s)).length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
