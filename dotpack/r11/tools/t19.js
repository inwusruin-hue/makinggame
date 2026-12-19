// node t19.js <file> : 최종 레이드(75웨이브) 등장·이름·체력·3막·운석·광폭화·처치 보상·FPS 확인
const { open } = require('./harness');
const OUT = '/tmp/r11/shots/r';
(async () => {
  const file = process.argv[2];
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { chooseRole(0); start(103); prepare9(75); begin9(); m.level = 60; boardStats(); p.inv = 0; p.hp = p.max = 60000; m.heart.max = m.heart.hp = 1e9; });
  for (let i = 0; i < 40; i++) { const ok = await pg.evaluate(() => !!(m.judge && m.judge.hp > 0)); if (ok) break; await pg.waitForTimeout(250); }
  const s0 = await pg.evaluate(() => { const e = m.judge; return { wave: m.wave, trial: m.trial, raid: e.r11raid, name: bossName101(), hp: e.hp, max: e.max, base: raidHP108(m.wave), rad: e.rad, key: e.r11 && e.r11.key, ph: e.r11 && e.r11.ph, hudKey: DP.bossKey(m.wave) } });
  console.log('spawn', JSON.stringify(s0));
  // 보스가 화면 안으로 오게 플레이어 옆으로
  await pg.evaluate(() => { const e = m.judge; e.x = p.x + 260; e.y = p.y - 40; });
  await pg.waitForTimeout(1500);
  const fps = async (ms) => pg.evaluate((ms) => new Promise(res => { let n = 0, t0 = performance.now(), worst = 0, last = t0; function f(t) { n++; worst = Math.max(worst, t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else res({ fps: +(n * 1000 / (t - t0)).toFixed(1), worst: +worst.toFixed(1) }) } requestAnimationFrame(f) }), ms);
  console.log('fps ph1', JSON.stringify(await fps(3000)));
  await pg.screenshot({ path: OUT + '-1.png' });
  // 2막
  await pg.evaluate(() => { const e = m.judge; e.hp = Math.round(e.max * .6); p.hp = p.max; m.heart.hp = m.heart.max });
  await pg.waitForTimeout(900);
  const s2 = await pg.evaluate(() => { const e = m.judge; return { mode, heart: m.heart.hp, ph: e.r11.ph, key: e.r11.key, en: m.en.length, walls: m.walls.map(w => Math.round(w.hp / w.max * 100)).join('/') } });
  console.log('phase2', JSON.stringify(s2));
  const sh = await pg.evaluate(() => new Promise(res => { const e = m.judge, B = e.r11, L = (B.shades || []).map(a => ({ hp: a.hp, max: a.max, elite: a.elite, in: m.en.includes(a) })); for (const a of B.shades || []) { a.hp = 1; a.inv = 0; try { damage(a, 1e7) } catch (z) { } } setTimeout(() => res({ L, weak: e.weak, left: B.shades }), 300) }));
  console.log('shades', JSON.stringify(sh));
  await pg.screenshot({ path: OUT + '-2.png' });
  // 기술 몇 번 돌게
  const keys = new Set();
  for (let k = 0; k < 16; k++) { await pg.waitForTimeout(400); const s = await pg.evaluate(() => { const e = m.judge, B = e.r11; if (B.next > m.t + 120) B.next = m.t + 30; p.hp = p.max; m.heart.hp = m.heart.max; return { key: B.key, s: B.s, n: B.n } }); keys.add(s.key + ':' + s.s); }
  console.log('rotation', [...keys].join(' '));
  // 3막 + 운석
  await pg.evaluate(() => { const e = m.judge; e.weak = 0; e.hp = Math.round(e.max * .3); p.hp = p.max; m.heart.hp = m.heart.max; p.x = O9; p.y = O9 + 30; });
  await pg.waitForTimeout(1200);
  let met = 0;
  for (let k = 0; k < 12; k++) { await pg.waitForTimeout(250); met = Math.max(met, await pg.evaluate(() => r11Hz.filter(h => h.meteor).length)); if (met) break; }
  await pg.waitForTimeout(350);
  await pg.screenshot({ path: OUT + '-3.png' });
  for (let k = 0; k < 24; k++) { await pg.waitForTimeout(300); const d = await pg.evaluate(() => { p.x = O9; p.y = O9 + 30; p.hp = p.max; m.heart.hp = m.heart.max; const e = m.judge; if (e.r11.met > m.t + 30) e.r11.met = m.t + 5; return { abs: e.r11.abs, weak: e.weak } }); if (d.weak > 100) { console.log('rune reflect', JSON.stringify(d)); break } }
  const s3 = await pg.evaluate(() => { const e = m.judge; return { ph: e.r11.ph, abs: e.r11.abs, absorbHz: r11Hz.filter(h => h.absorb).length, hz: r11Hz.length, meteors: r11Hz.filter(h => h.meteor).length } });
  console.log('phase3', JSON.stringify(s3), 'maxMeteors', met);
  console.log('fps ph3', JSON.stringify(await fps(3000)));
  // 광폭화
  const s4 = await pg.evaluate(() => { m.heart.hp = m.heart.max; const e = m.judge, sp = e.speed; e.birth108 = m.t - 60 * 151; return new Promise(r => setTimeout(() => r({ mode, enr: e.r11.enr, sp0: sp, sp1: e.speed }), 400)) });
  console.log('enrage', JSON.stringify(s4));
  // 처치
  const s5 = await pg.evaluate(() => new Promise(res => {
    m.heart.hp = m.heart.max; const M = r11Meta(), st0 = M.asc.stars, raid0 = M.st.raid || 0, g0 = m.scrap, ess0 = Object.values(M.ess).reduce((a, b) => a + b, 0);
    const e = m.judge; e.hp = 1; e.weak = 0; e.inv = 0;
    try { damage(e, 99999) } catch (z) { res({ err: String(z) }); return }
    setTimeout(() => { const ess1 = Object.values(M.ess).reduce((a, b) => a + b, 0); res({ mode, hp: e.hp, raid: (M.st.raid || 0) - raid0, stars: M.asc.stars - st0, gold: m.scrap - g0, ess: ess1 - ess0, ach: !!M.ach.r1, title: M.unl.t_raid || null }) }, 600);
  }));
  console.log('kill', JSON.stringify(s5));
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: OUT + '-4.png' });
  console.log('errors', errs.length ? errs.slice(0, 8).join('\n') : 'none');
  await b.close();
})();
