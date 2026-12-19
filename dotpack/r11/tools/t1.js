// node t1.js <file> <role> <outPrefix> : 전투 시작 → Q W E R T F 차례로 → 스크린샷·오류
const { open } = require('./harness');
(async () => {
  const [file, role = '0', out = '/tmp/r11/shots/t1', lvl = '30'] = process.argv.slice(2);
  const { b, pg, errs, readyMs } = await open(file);
  console.log('ready ms', readyMs);
  await pg.waitForTimeout(1200);
  await pg.evaluate(([r, L]) => {
    chooseRole(r); start(103); prepare9(12); best9(); begin9(); m.level = L; boardStats(); p.inv = 1e6;
    for (let i = m.en.length; i < 70; i++) { let a = queue10(i % 8, types[i % 8]); a.x = O9 + Math.cos(2.4 * i) * (250 + 3.95 * i); a.y = O9 + Math.sin(2.4 * i) * (150 + 2.05 * i); }
  }, [+role, +lvl]);
  const shots = [];
  const cast = async (label, fn, wait = 700) => { await pg.evaluate(fn); await pg.waitForTimeout(wait); const f = `${out}-${label}.png`; await pg.screenshot({ path: f }); shots.push(f); };
  await pg.waitForTimeout(800);
  await cast('Q', () => { p.cd[slot10[0]] = 0; skill(slot10[0]); }, 500);
  await cast('W', () => { p.cd[slot10[1]] = 0; skill(slot10[1]); }, 500);
  await cast('E', () => { p.cd[slot10[2]] = 0; skill(slot10[2]); }, 600);
  await cast('R', () => { p.cd[slot10[3]] = 0; skill(slot10[3]); }, 900);
  await cast('T', () => { m.r11cdT = 0; r11CastT(); }, 900);
  await cast('F1', () => { p.cd[slot10[8]] = 0; skill(slot10[8]); }, 1000);
  await pg.waitForTimeout(400); await pg.screenshot({ path: `${out}-F2.png` });
  await pg.waitForTimeout(900); await pg.screenshot({ path: `${out}-F3.png` });
  const info = await pg.evaluate(() => ({ mode, wave: m.wave, en: m.en.length, lv: m.level, seq: r11Seq.map(s => s.kind), beat: { on: r11a.on, bpm: r11a.bpm, beats: r11a.beats, wired: r11a.wired }, slv: r11SL().map(s => s.lv + ':' + s.xp), errors: siegeHealth.errors.slice(0, 5).map(e => JSON.stringify(e).slice(0, 600)), fps }));
  console.log(JSON.stringify(info));
  console.log('errors', errs.length ? errs.slice(0, 10).join('\n') : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
