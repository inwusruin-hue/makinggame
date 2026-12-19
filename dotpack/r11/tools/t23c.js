// node t23c.js <file> <role> : 필살기 구간 FPS 를 R11 기능을 하나씩 끄며 비교(어디가 무거운지)
const { open } = require('./harness');
(async () => {
  const [file, roleS] = process.argv.slice(2); const R = +roleS || 0;
  const { b, pg } = await open(file);
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { window.__save = { world: r11World, hw: r11Hooks.world.slice(), over: r11Hooks.over.slice(), sf: softFlash } });
  const cfgs = (process.env.CFGS || 'warm,base,noWorldAll,noWorldHooks,noFlash,noOver,allOff,base2').split(',');
  const out = [];
  for (const cfg of cfgs) {
    await pg.evaluate((cfg) => {
      const S = window.__save; r11World = S.world; r11Hooks.world = S.hw.slice(); r11Hooks.over = S.over.slice(); softFlash = S.sf;
      if (cfg === 'noWorldAll' || cfg === 'allOff') r11World = function () { };
      if (cfg === 'noWorldHooks') r11Hooks.world = [];
      if (cfg === 'noFlash' || cfg === 'allOff') softFlash = true;
      if (cfg === 'noOver' || cfg === 'allOff') r11Hooks.over = [];
      if (cfg.startsWith('noHook')) { const k = +cfg.slice(6); r11Hooks.world = S.hw.filter((f, i) => i !== k) }
      if (cfg === 'listHooks') console.log('hooks', S.hw.map((f, i) => i + ':' + (f.name || String(f).slice(0, 60))).join(' || '));
    }, cfg);
    await pg.evaluate((r) => {
      chooseRole(r); start(103); prepare9(20); best9(); begin9(); m.level = 60; boardStats(); p.inv = 1e6; m.rankR = 3;
      for (let i = m.en.length; i < 120; i++) { let a = queue10(i % 8, types[i % 8]); if (!a) break; a.x = O9 + Math.cos(2.4 * i) * (188 + 3.95 * i); a.y = O9 + Math.sin(2.4 * i) * (118 + 2.05 * i) }
      for (let a of m.en) a.hp = a.max = 1e7; for (let w of m.walls) w.hp = w.max = 1e7; m.heart.hp = m.heart.max = 1e7;
    }, R);
    await pg.waitForTimeout(1200);
    const r = await pg.evaluate(() => new Promise(res => { const i = slot10[8]; p.cd[i] = 0; try { skill(i) } catch (z) { } let n = 0, t0 = performance.now(); function f(t) { n++; if (t - t0 < 5200) requestAnimationFrame(f); else res(+(n * 1000 / (t - t0)).toFixed(1)) } requestAnimationFrame(f) }));
    out.push(cfg + ' ' + r);
  }
  console.log(out.join(' | '));
  await b.close();
})();
