// node t15.js <file> <out> : 유물 아이콘 12종 한 장으로(지금 것)
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/relics.png'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(500);
  const url = await pg.evaluate(() => {
    const L = relicIcons104, cv = document.createElement('canvas'); cv.width = 12 * 112; cv.height = 140; const g = cv.getContext('2d');
    g.fillStyle = '#0c0f16'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
    L.forEach((ic, i) => { g.strokeStyle = '#6a5a3a'; g.strokeRect(i * 112 + 8, 8, 96, 96); g.drawImage(ic, i * 112 + 16, 16, 80, 80); g.fillStyle = '#ddd'; g.font = '12px sans-serif'; g.fillText(artifacts[i][0], i * 112 + 10, 125) });
    return cv.toDataURL() + '|' + L.map(c => c.width + 'x' + c.height).join(',');
  });
  const [d, sizes] = url.split('|'); require('fs').writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); console.log(sizes);
  console.log('errors', errs.length ? errs.slice(0, 4).join('\n') : 'none'); await b.close();
})();
