// node bossShot.js <file> <out.png> <role> <wave> <secs>
const { open } = require('./harness');
(async () => {
  const [file, out, role = '0', wave = '15', secs = '7'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(1500);
  await pg.evaluate(([r, w]) => {
    chooseRole(r); start(103); prepare9(w); best9(); begin9(); m.level = 30; boardStats(); p.inv = 1e9; p.max = p.hp = 1e7;
    for (const x of m.walls) { x.hp = x.max = 1e7; } m.heart.hp = m.heart.max = 1e7;
    for (let i = m.en.length; i < 40; i++) { const a = queue10(i % 8, types[i % 8]); if (a) { a.x = O9 + Math.cos(2.4 * i) * (220 + 3.5 * i); a.y = O9 + Math.sin(2.4 * i) * (130 + 2 * i); } }
  }, [+role, +wave]);
  await pg.waitForTimeout(+secs * 1000);
  await pg.screenshot({ path: out, type: out.endsWith('.jpg') ? 'jpeg' : 'png', quality: out.endsWith('.jpg') ? 86 : undefined });
  const info = await pg.evaluate(() => ({ wave: m.wave, boss: bossName101(), ready: DP.bossReady(m.wave), judge: !!m.judge, jx: m.judge && Math.round(m.judge.x), jy: m.judge && Math.round(m.judge.y), en: m.en.length, ok: m.en.filter(e => e._dpOK).length, fps: Math.round(fps) }));
  console.log(JSON.stringify(info)); console.log('errors', errs.length ? errs.slice(0, 4).join('\n') : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
