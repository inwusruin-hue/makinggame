// node t4.js <file> <out> : 성벽 4단계 그림·위기 경고·벽 막기·대시 넘기 시험
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/t4'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(1200);
  await pg.evaluate(() => {
    chooseRole(0); start(103); prepare9(3); best9(); begin9(); p.inv = 1e6;
    const L = [5, 15, 40, 80]; m.walls.forEach((w, i) => { w.level = L[i]; syncWall(w); w.hp = w.max; }); base9state = -1;
    m.walls[1].hp = Math.round(m.walls[1].max * .25);  // 동벽 위기
    m.walls[2].hp = Math.round(m.walls[2].max * .5);   // 남벽 손상
    m.zoom = .8;
  });
  await pg.waitForTimeout(900);
  await pg.screenshot({ path: `${out}-walls.png` });
  // 벽으로 걸어가기(대시 없이) → 막혀야 함
  await pg.evaluate(() => { p.x = O9; p.y = O9 - 120; m.zoom = 1; });
  await pg.keyboard.down('ArrowUp'); await pg.waitForTimeout(1500);
  const walk = await pg.evaluate(() => ({ y: Math.round(p.y - O9), wall: -WY104 }));
  // 대시로 넘기
  await pg.keyboard.press('ShiftLeft'); await pg.waitForTimeout(160);
  await pg.screenshot({ path: `${out}-vault.png` });
  await pg.waitForTimeout(500); await pg.keyboard.up('ArrowUp');
  const vault = await pg.evaluate(() => ({ y: Math.round(p.y - O9), lift: p.lift, vaults: r11Mem().stats?.vaults || 0 }));
  // 다시 안으로(대시)
  await pg.keyboard.down('ArrowDown'); await pg.waitForTimeout(200); await pg.keyboard.press('ShiftLeft'); await pg.waitForTimeout(700); await pg.keyboard.up('ArrowDown');
  const back = await pg.evaluate(() => ({ y: Math.round(p.y - O9) }));
  // F 수리 25%
  const fix = await pg.evaluate(() => { const w = m.walls[1]; p.x = w.x - 40; p.y = O9; m.scrap = 99999; const h0 = w.hp / w.max; const ctx = wallCtx104(); fkey104(); return { ctx, before: +h0.toFixed(2), after: +(w.hp / w.max).toFixed(2), fee: quote10(w).fee }; });
  await pg.waitForTimeout(300); await pg.screenshot({ path: `${out}-fprompt.png` });
  // 붕괴 → Lv1
  const col = await pg.evaluate(() => { const w = m.walls[3]; w.hp = 0; return new Promise(r => setTimeout(() => r({ lv: w.level, tier: w.tier, max: w.max }), 300)); });
  await pg.waitForTimeout(500); await pg.evaluate(() => { p.x = O9 - 200; p.y = O9; m.zoom = .8 }); await pg.waitForTimeout(500);
  await pg.screenshot({ path: `${out}-broken.png` });
  console.log(JSON.stringify({ walk, vault, back, fix, col, errors: await pg.evaluate(() => siegeHealth.errors.slice(0, 4).map(e => JSON.stringify(e).slice(0, 400))) }));
  console.log('errors', errs.length ? errs.slice(0, 8).join('\n') : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
