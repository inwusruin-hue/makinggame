// node t7.js <file> <out> : 수성준비 화면(01 성벽과 시설·자동 배치·캐릭터 선택·무기/갑옷) 확인
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/p'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { chooseRole(0); start(103); });
  await pg.waitForTimeout(600);
  const st = await pg.evaluate(() => {
    m.scrap = 5000; m.walls[1].hp = Math.round(m.walls[1].max * .2); m.walls[3].hp = 0; m.bag = [5, 4, 3];
    return { mode, wave: m.wave, scrap: m.scrap };
  });
  console.log('state', JSON.stringify(st));
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: out + '-1.png' });
  // 자동 배치 켜기(N), 일괄 수리(G), 무기·갑옷 구매, 자동 출전 켜기
  await pg.keyboard.press('KeyN'); await pg.waitForTimeout(200);
  const a = await pg.evaluate(() => ({ auto: r11AutoRune(), board: m.board.join(','), bag: m.bag.join(','), note: m.note }));
  console.log('autoRune', JSON.stringify(a));
  await pg.keyboard.press('KeyG'); await pg.waitForTimeout(200);
  const g = await pg.evaluate(() => ({ hp: m.walls.map(w => Math.round(100 * w.hp / w.max)), note: m.note, scrap: m.scrap }));
  console.log('batch', JSON.stringify(g));
  await pg.evaluate(() => { r11PrepBuy(0); r11PrepBuy(1); r11PrepBuy(1); m.plan = 2000; });
  const s2 = await pg.evaluate(() => ({ gear: m.gearLevel, arm: m.r11arm, max: p.max, note: m.note }));
  console.log('buy', JSON.stringify(s2));
  await pg.waitForTimeout(500);
  await pg.mouse.move(400, 680);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: out + '-2.png' });
  // 캐릭터 선택 버튼(논리 1110,36,160,52 → 화면 ×1.2)
  await pg.mouse.click(1190 * 1.2, 62 * 1.2); await pg.waitForTimeout(500);
  console.log('after char btn mode', await pg.evaluate(() => mode));
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
