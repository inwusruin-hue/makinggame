// node t11.js <file> <wave> <out> : 보스 등장 → 추격·벽 부수기·고유기 예고/발동 캡처
const { open } = require('./harness');
(async () => {
  const [file, wave = '10', out = '/tmp/r11/shots/b'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate(([w]) => { chooseRole(0); start(103); prepare9(w); begin9(); m.level = 40; boardStats(); p.inv = 0; p.hp = p.max = 5000; }, [+wave]);
  // 보스 나올 때까지
  for (let i = 0; i < 40; i++) { const ok = await pg.evaluate(() => !!(m.judge && m.judge.hp > 0)); if (ok) break; await pg.waitForTimeout(250); }
  const log = [];
  let shot = 0;
  for (let k = 0; k < 36; k++) {
    await pg.waitForTimeout(330);
    const s = await pg.evaluate(() => {
      const e = m.judge; if (!e) return null; const B = e.r11 || {};
      if (B.next > m.t + 200) B.next = m.t + 60;
      p.hp = p.max; // 오래 버티게
      return { t: m.t, s: B.s, key: B.key, n: B.n, wind: e.wind, weak: e.weak, hp: Math.round(e.hp / e.max * 100), walls: m.walls.map(w => Math.round(w.hp / w.max * 100)).join('/'), hz: r11Hz.length, d: Math.round(Math.hypot(p.x - e.x, p.y - e.y)), cast: B.cast || '' };
    });
    if (!s) break;
    log.push(s);
    if ((s.s === 'cast' && s.wind > 10 && shot < 3) || (s.hz > 0 && s.s !== 'cast' && shot < 5 && k % 3 === 0)) { await pg.screenshot({ path: out + '-' + shot + '.png' }); shot++; }
  }
  for (const s of log.filter((_, i) => i % 3 === 0)) console.log(JSON.stringify(s));
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
