// node t18.js <file> : V2~V8 볼륨(출석·방치·업적·의뢰·승천·별 특성·각인·장 보상·결과 요약·수첩) 확인
const { open } = require('./harness');
const OUT = '/tmp/r11/shots/v';
(async () => {
  const file = process.argv[2];
  const init = () => { try { if (!sessionStorage.getItem('t18')) { sessionStorage.setItem('t18', '1'); localStorage.setItem('siege.r11.meta', JSON.stringify({ v: 1, off: { t: Date.now() - 3 * 3600e3 }, att: { n: 3, last: '2000-1-1' }, st: { wave: 20 } })) } } catch (e) { } };
  const { b, pg, errs } = await open(file, { init });
  await pg.waitForTimeout(2500);
  const s0 = await pg.evaluate(() => ({ mode, pop: r11J.pop, shards: memory.shards, tg: r11Meta().tg, att: r11Meta().att, dq: r11DQToday().list.map(o => R11_DQ[o.i][0]) }));
  console.log('welcome', JSON.stringify(s0));
  await pg.screenshot({ path: OUT + '-pop.png' });
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: OUT + '-title.png' });
  await pg.keyboard.press('KeyJ'); await pg.waitForTimeout(300);
  for (let t = 1; t <= 6; t++) { await pg.keyboard.press('Digit' + t); await pg.waitForTimeout(250); await pg.screenshot({ path: OUT + '-j' + t + '.png' }) }
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  // 새 판
  const s1 = await pg.evaluate(() => {
    chooseRole(0); new10(); const M = r11Meta();
    const out = { mode, asc: m.r11asc, run: M.run[role], scrap0: m.scrap, K: { ...r11K } };
    r11Stat('kills', 150); out.k1 = !!M.ach.k1; out.scrap1 = m.scrap;
    r11OnWave(15); out.camp1 = !!M.camp[1]; out.unlAsc = !!M.unl.asc; out.ascMax = M.asc.max; out.stars = M.asc.stars;
    const fake = { k: 4, raid108: 0, machine: true, hp: 0, max: 100, x: O9, y: O9, r11: { key: 'king_flame' } }; m.judge = fake; r11OnBoss(fake); out.ess = M.ess.king_flame; out.unlEng = !!M.unl.eng; m.judge = null;
    M.ess.titan = 3; m.scrap += 2000; const w0 = m.walls[0].max; r11Craft('titan'); out.own = Object.keys(M.eng.own); out.eq = M.eng.eq.slice(); out.wallK = r11K.wall; out.wallMax = [w0, m.walls[0].max];
    M.asc.stars += 20; r11BuyPerk(0); out.perk0 = M.asc.perk[0]; out.dmgK = r11K.dmg;
    r11SetAsc(1); out.asc1 = m.r11asc; out.mobHP = r11K.mobHP;
    const a = { k: 1, max: 100, speed: 2 }; r11Spawned(a); out.spawn = [a.max, a.speed];
    const q = r11DQToday(); for (const o of q.list) { const D = R11_DQ[o.i]; r11Stat(D[0], D[1], !!D[4]) } out.dq = q.list.map(o => o.done); out.dqAll = q.all; out.dqCount = M.st.dq;
    return out;
  });
  console.log('run', JSON.stringify(s1));
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: OUT + '-prep.png' });
  // 결과 화면
  const s2 = await pg.evaluate(() => { m.wave = 16; const st0 = r11Meta().asc.stars; settleRun(true); return { mode, sum: m.r11sum, stars: r11Meta().asc.stars - st0, run: r11Meta().run[role], shards: memory.shards } });
  console.log('over', JSON.stringify(s2));
  await pg.waitForTimeout(900); await pg.screenshot({ path: OUT + '-over.png' });
  // 타이틀에서 골드 → 이어하기/새 판 동기
  const s3 = await pg.evaluate(() => { home(); const before = memory.shards; r11GiveGold(500); const tg = r11Meta().tg[role]; new10(); return { before, after: memory.shards, tg, scrap: m.scrap, tgAfter: r11Meta().tg[role], asc: m.r11asc } });
  console.log('titleGold', JSON.stringify(s3));
  // 수첩: 일시정지 중 J
  await pg.evaluate(() => { begin9(); p.inv = 1e6 });
  await pg.waitForTimeout(600);
  await pg.keyboard.press('KeyJ'); await pg.waitForTimeout(300);
  const s4 = await pg.evaluate(() => ({ mode, open: r11J.open }));
  console.log('pauseJ', JSON.stringify(s4));
  await pg.keyboard.press('Digit4'); await pg.waitForTimeout(200); await pg.screenshot({ path: OUT + '-asc.png' });
  await pg.keyboard.press('Digit5'); await pg.waitForTimeout(200); await pg.screenshot({ path: OUT + '-eng.png' });
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200); await pg.screenshot({ path: OUT + '-pause.png' });
  console.log('meta', await pg.evaluate(() => JSON.stringify({ st: r11Meta().st, ach: Object.keys(r11Meta().ach) })));
  console.log('errors', errs.length ? errs.slice(0, 8).join('\n') : 'none');
  await b.close();
})();
