// node t6.js <file> <out.png> : 성벽 그림만 뽑아 보기(4단계 × 손상 0~3)
const { open } = require('./harness');
const fs = require('fs');
(async () => {
  const [file, out = '/tmp/r11/shots/wallart.png'] = process.argv.slice(2);
  const { b, pg } = await open(file);
  await pg.waitForTimeout(1000);
  const url = await pg.evaluate(() => {
    chooseRole(0); start(103); prepare9(2); best9(); begin9();
    const rows = [], L = [5, 15, 40, 80, 150, 250];
    for (const lv of L) for (const f of [1, .5, .2, 0]) {
      const w = { i: 0, level: lv, hp: 1, max: 1 }; syncWall(w); w.hp = Math.round(w.max * f);
      w.i = (rows.length % 4); rows.push(r11RowArt(w.i, w).cv);
    }
    const strips = []; for (const lv of [5, 15, 40, 80]) { const w = { i: 1, level: lv, hp: 1, max: 1 }; syncWall(w); w.hp = w.max; strips.push(r11StripArt(1, w).cv); const w3 = { i: 3, level: lv, hp: 1, max: 1 }; syncWall(w3); w3.hp = Math.round(w3.max * .2); strips.push(r11StripArt(3, w3).cv); }
    const W = rows[0].width, H = rows[0].height, cv = document.createElement('canvas'); cv.width = W * 2 + 20 + strips.length * 70; cv.height = Math.max(12 * (H + 6), strips[0].height + 10);
    const g = cv.getContext('2d'); g.fillStyle = '#2a3140'; g.fillRect(0, 0, cv.width, cv.height);
    rows.forEach((r, k) => g.drawImage(r, (k % 2) * (W + 10), Math.floor(k / 2) * (H + 6)));
    strips.forEach((s, k) => g.drawImage(s, W * 2 + 20 + k * 70, 4));
    return cv.toDataURL('image/png');
  });
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
