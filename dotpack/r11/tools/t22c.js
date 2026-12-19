// node t22c.js <file> <out> : 웨이브 시작 직후(팩 굽기 전) 원래 그림으로 그려지는 몬스터 확대 (검은 실루엣 원인 찾기)
const { open } = require('./harness');
(async () => {
  const [file, out] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { chooseRole(0); start(123); prepare9(20); begin9(); m.level = 40; boardStats(); p.inv = 0; p.hp = p.max = 60000; m.heart.max = m.heart.hp = 1e9; });
  await pg.waitForTimeout(1300);
  await pg.evaluate(() => { window.__L = loop; loop = function () { }; });
  await pg.waitForTimeout(120);
  const list = await pg.evaluate(() => { draw(); const tr = stageMatrix10, R = []; for (const a of m.en) { const x = Math.round(tr.e + a.x * 1.2), y = Math.round(tr.f + a.y * 1.2); if (x < 60 || x > 1860 || y < 80 || y > 1040) continue; R.push({ id: a.id, x, y, dp: !!a._dpOK, skin: a.skin, titan: !!a.titan, elite: !!a.elite, k: a.k, nm: (speciesNames[Math.floor((a.skin | 0) / 10)] || '') }) } return R });
  await pg.screenshot({ path: out + '.png' });
  const fb = list.filter(r => !r.dp);
  console.log('onscreen', list.length, 'fallback', fb.length, JSON.stringify(fb.slice(0, 10)));
  // 원래 그림(bestiary) 프레임 평균 밝기
  const lum = await pg.evaluate((ids) => { const R = []; for (const id of ids) { const a = m.en.find(e => e.id === id); if (!a) continue; const bb = bestiary102[a.skin]; if (!bb) { R.push({ id, none: 1 }); continue } const pic = bb.frames[0]; const cv = document.createElement('canvas'); cv.width = pic.width; cv.height = pic.height; const g = cv.getContext('2d'); g.drawImage(pic, 0, 0); const d = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0, s = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 20) { n++; s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2] } R.push({ id, w: pic.width, h: pic.height, px: n, lum: n ? Math.round(s / n) : -1, cls: pic.constructor.name }) } return R }, fb.slice(0, 8).map(r => r.id));
  console.log('bestiary lum', JSON.stringify(lum));
  require('fs').writeFileSync(out + '.json', JSON.stringify(fb));
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
