// node t2.js <file> <role> <outPrefix> : 카발식 타격감 시험(연계 키 입력·콤보 크리티컬·역경직·FPS)
const { open } = require('./harness');
(async () => {
  const [file, role = '0', out = '/tmp/r11/shots/t2'] = process.argv.slice(2);
  const { b, pg, errs, readyMs } = await open(file);
  console.log('ready ms', readyMs);
  await pg.waitForTimeout(1200);
  await pg.evaluate(([r]) => {
    chooseRole(r); start(103); prepare9(12); best9(); begin9(); m.level = 30; boardStats(); p.inv = 1e6;
    for (let i = m.en.length; i < 90; i++) { let a = queue10(i % 8, types[i % 8]); a.x = O9 + Math.cos(2.4 * i) * (120 + 2.2 * i); a.y = O9 + Math.sin(2.4 * i) * (90 + 1.2 * i); }
  }, [+role]);
  await pg.waitForTimeout(600);
  const log = [];
  const st = () => pg.evaluate(() => ({ t: m.t, combo: r11hf.combo, chain: r11hf.chain, rate: r11hf.chainRate, bonus: +r11hf.chainBonus.toFixed(2), stop: r11hf.stop, budget: +r11hf.budget.toFixed(1), armed: r11hf.armed, cc: r11hf.ccShow, sparks: r11Sp.filter(s => s.on).length, stars: r11St.filter(s => s.on).length }));
  // 연계: Q → 0.45초 → W → 0.45초 → E
  for (const k of ['KeyQ', 'KeyW', 'KeyE']) {
    await pg.evaluate(() => { for (const i of [0, 1, 5, 7]) p.cd[i] = 0; });
    await pg.keyboard.press(k); await pg.waitForTimeout(80); log.push([k, await st()]);
    if (k === 'KeyW') await pg.screenshot({ path: `${out}-hit.png` });
    await pg.waitForTimeout(370);
  }
  await pg.waitForTimeout(40); await pg.screenshot({ path: `${out}-chain.png` }); log.push(['chain', await st()]);
  // 콤보 크리티컬
  await pg.evaluate(() => { r11hf.combo = Math.max(r11hf.combo, 30); r11hf.last = m.t; r11hf.armed = true; r11hf.ccCD = 0; p.cd[slot10[0]] = 0; });
  await pg.keyboard.press('KeyQ'); await pg.waitForTimeout(140); await pg.screenshot({ path: `${out}-cc.png` }); log.push(['cc', await st()]);
  // 5초 난전 FPS(기술 계속)
  const t0 = await pg.evaluate(() => m.t);
  for (let i = 0; i < 20; i++) { await pg.evaluate(() => { for (const i of [0, 1, 5, 7]) p.cd[i] = 0; const k = slot10[(m.t >> 3) % 4]; skill(k); if (m.en.length < 80) for (let j = 0; j < 10; j++) { let a = queue10(j % 8, types[j % 8]); a.x = p.x + Math.cos(j) * 260; a.y = p.y + Math.sin(j) * 160 } }); await pg.waitForTimeout(250); }
  const t1 = await pg.evaluate(() => m.t);
  log.push(['bench', await pg.evaluate(() => ({ fps: Math.round(fps), en: m.en.length, best: r11hf.best }))]);
  log.push(['ticks in 5s', t1 - t0]);
  const info = await pg.evaluate(() => ({ errors: siegeHealth.errors.slice(0, 5).map(e => JSON.stringify(e).slice(0, 500)) }));
  for (const l of log) console.log(JSON.stringify(l));
  console.log(JSON.stringify(info));
  console.log('errors', errs.length ? errs.slice(0, 10).join('\n') : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
