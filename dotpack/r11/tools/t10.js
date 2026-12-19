// node t10.js <file> <out> : 날아가는 투사체·휘두르기 확대 캡처
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/pj'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { chooseRole(0); start(103); prepare9(12); begin9(); m.level = 25; boardStats(); p.inv = 1e6; });
  const found = {};
  for (let k = 0; k < 40 && Object.keys(found).length < 7; k++) {
    await pg.waitForTimeout(250);
    const list = await pg.evaluate(() => {
      const tr = stageMatrix10, out = [];
      for (const z of m.zones) if (z.from && z.at > m.t + 2) { const u = (z.at - m.t) / Math.max(1, z.span); if (u < .25 || u > .75) continue; const P = r11ProjPos(z, u); out.push({ k: z.r11k, x: tr.e + P.x * tr.a, y: tr.f + P.y * tr.d }) }
      for (const e of m.en) if (e.swing108 > m.t + 4 && e.k !== 2 && e.k !== 5 && e.k !== 3 && here(e)) out.push({ k: 'swing-' + r11Weapon(e), x: tr.e + e.x * tr.a, y: tr.f + (e.y - 34) * tr.d });
      return out.filter(o => o.x > 120 && o.x < 1800 && o.y > 120 && o.y < 960);
    });
    const need = list.filter(o => !found[o.k]);
    if (need.length) {
      const f = out + '-' + k + '.png'; await pg.screenshot({ path: f });
      for (const o of need) if (!found[o.k]) found[o.k] = { f, x: Math.round(o.x), y: Math.round(o.y) };
    }
  }
  console.log(JSON.stringify(found));
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
