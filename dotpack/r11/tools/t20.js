// node t20.js <file> : 3AI 반영(승천 단리·별 비용·방치 6시간·각인 탐험 칸·내부 쿨) + 등불 상자 확인
const { open } = require('./harness');
const OUT = '/tmp/r11/shots/c';
(async () => {
  const file = process.argv[2];
  const init = () => { try { if (!sessionStorage.getItem('t20')) { sessionStorage.setItem('t20', '1'); localStorage.setItem('siege.r11.meta', JSON.stringify({ v: 1, off: { t: Date.now() - 9 * 3600e3 }, att: { n: 0, last: '' }, st: { wave: 30, waves: 149, bosses: 3 }, unl: { asc: 1, eng: 1 }, asc: { sel: 0, max: 2, stars: 50, perk: [0, 0, 0, 0, 0, 0, 0, 0] }, ess: { king_bone: 3, titan: 3, darkdragon: 3 }, eng: { own: { darkdragon: 1 }, eq: ['darkdragon'] } })) } } catch (z) { } };
  const { b, pg, errs } = await open(file, { init });
  await pg.waitForTimeout(2500);
  const s0 = await pg.evaluate(() => { const M = r11Meta(); return { pop: r11J.pop, eq: M.eng.eq, ex: M.eng.ex, rate: r11OffRate(), dqGold: r11DQGold(), chest: r11ChestInfo() } });
  console.log('welcome', JSON.stringify(s0));
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
  const s1 = await pg.evaluate(() => {
    const M = r11Meta(), out = {};
    chooseRole(0); new10(); out.mode = mode;
    r11SetAsc(3); out.asc = m.r11asc; out.K3 = { mobHP: r11K.mobHP, bossHP: r11K.bossHP, hurt: +r11K.hurt.toFixed(3), wallDmg: r11K.wallDmg, mobSpd: r11K.mobSpd, gold: +r11K.gold.toFixed(3) };
    out.starMul = r11StarMul(3); out.req = [r11AscReq(0), r11AscReq(5), r11AscReq(6), r11AscReq(9)];
    const st0 = M.asc.stars; r11BuyPerk(3); r11BuyPerk(3); out.perkCost = st0 - M.asc.stars; out.wallRegen = r11K.wallRegen;
    const md = mode; mode = 'play'; const w = m.walls[0]; w.hp = w.max * .5; const h0 = w.hp; for (let i = 0; i < 60; i++) { m.t++; for (const f of r11Hooks.tick) f() } mode = md; out.regen = +(w.hp - h0).toFixed(1); out.regenExp = +(w.max * .0016).toFixed(1);
    m.scrap += 20000; const g0 = m.scrap; r11Craft('king_bone'); out.craftCost = g0 - m.scrap; out.ex = M.eng.ex; out.eq = M.eng.eq.slice();
    r11Craft('titan'); out.cost2 = g0 - m.scrap; out.eq2 = M.eng.eq.slice(); out.xpK = +r11K.xp.toFixed(3); out.goldK = +r11K.gold.toFixed(3);
    r11Equip('darkdragon'); out.ex2 = M.eng.ex;
    return out;
  });
  console.log('balance', JSON.stringify(s1));
  // 내부 쿨: 화염 폭발
  const s2 = await pg.evaluate(() => { const M = r11Meta(); M.eng.own.king_flame = 1; M.eng.own.king_venom = 1; M.eng.eq = ['king_flame', 'king_venom']; r11Recalc(); begin9(); let ev = 0; const e0 = event; event = (w, f) => { ev++; return e0(w, f) }; p.hp = p.max * .5; const hp0 = p.hp; for (let i = 0; i < 50; i++) r11OnKill({ x: O9, y: O9, k: 1 }); event = e0; return { flame: r11K.flame, explosions: ev, heal: Math.round(p.hp - hp0), cap: Math.round(p.max * .02) } });
  console.log('icd', JSON.stringify(s2));
  // 등불 상자: 웨이브 하나 더 막으면 150 → 상자 1개
  await pg.evaluate(() => { home(); }); await pg.waitForTimeout(200);
  const s3 = await pg.evaluate(() => { chooseRole(0); start(103); r11OnWave(m.wave); return { waves: r11Meta().st.waves, chest: r11ChestInfo(), mode } });
  console.log('chest', JSON.stringify(s3));
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: OUT + '-prep.png' });
  await pg.evaluate(() => r11ChestRoll()); await pg.waitForTimeout(700);
  await pg.screenshot({ path: OUT + '-spin.png' });
  await pg.waitForTimeout(1700);
  const s4 = await pg.evaluate(() => ({ C: { types: r11J.chest.types, jack: r11J.chest.jack, gold: r11J.chest.gold, ess: r11J.chest.ess, stars: r11J.chest.stars }, info: r11ChestInfo(), opened: r11Meta().chest }));
  console.log('roll', JSON.stringify(s4));
  await pg.screenshot({ path: OUT + '-open.png' });
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(200);
  console.log('closed', await pg.evaluate(() => !r11J.chest && mode));
  // 수첩 각인·승천 탭
  await pg.keyboard.press('KeyJ'); await pg.waitForTimeout(200);
  await pg.keyboard.press('Digit5'); await pg.waitForTimeout(250); await pg.screenshot({ path: OUT + '-eng.png' });
  await pg.keyboard.press('Digit4'); await pg.waitForTimeout(250); await pg.screenshot({ path: OUT + '-asc.png' });
  await pg.keyboard.press('Digit2'); await pg.waitForTimeout(250); await pg.screenshot({ path: OUT + '-att.png' });
  console.log('errors', errs.length ? errs.slice(0, 8).join('\n') : 'none');
  await b.close();
})();
