// node t21.js <file> <grade:0|1> <out.png> : 보스 12종 + 몬스터 한 줄을 한 장으로(다크판타지 손질 전후 비교)
const { open } = require('./harness');
const fs = require('fs');
(async () => {
  const [file, flag, out] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(600);
  const url = await pg.evaluate(async (flag) => {
    r11GradeOn = !!flag;
    const waves = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 90, 105, 120], keys = {}, list = [];
    for (const w of waves) { const k = DP.bossKey(w); const id = k[0] + (k[1] ? '+' : ''); if (!keys[k[0]]) { keys[k[0]] = 1; list.push(w) } }
    for (const w of list) DP.bossReady(w);
    for (let i = 0; i < 400; i++) { if (list.every(w => DP.bossReady(w))) break; await new Promise(r => setTimeout(r, 250)) }
    const cols = 6, cw = 330, ch = 380, rows = Math.ceil(list.length / cols), W = cols * cw, H = rows * ch + 260;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = '#141a26'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = false;
    list.forEach((w, i) => {
      const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * ch + ch - 50;
      const e = { x: 0, y: 0, wind: 0, flash: 0, weak: 0, id: i };
      const oc = document.createElement('canvas'); oc.width = 560; oc.height = 600; const og = oc.getContext('2d');
      DP.drawBoss(og, e, 1, w, 280, 560, false, 40); g.drawImage(oc, x - 280 * .58, y - 560 * .58, 560 * .58, 600 * .58);
      g.fillStyle = '#e8d6b0'; g.font = '800 20px sans-serif'; g.textAlign = 'center'; g.fillText(DP.bossName(w), x, y + 34);
    });
    // 몬스터: 실제 판을 만들어 화면 일부를 잘라 붙임(보스를 다 그린 뒤에 — 판을 만들면 먼 웨이브 보스 그림은 버려짐)
    chooseRole(0); start(103); prepare9(12); begin9();
    for (let i = 0; i < 80; i++) { tick(); }
    await new Promise(r => setTimeout(r, 2500)); for (let i = 0; i < 30; i++) tick();
    paint106 && paint106();
    const sc = document.querySelector('canvas');
    g.drawImage(sc, sc.width * .18, sc.height * .2, sc.width * .64, sc.height * .3, 0, rows * ch + 10, W, 240);
    return cv.toDataURL('image/png');
  }, +flag);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log('saved', out, 'graded frames', await pg.evaluate(() => r11GradeN), 'errors', errs.length ? errs.slice(0, 4).join('\n') : 'none');
  await b.close();
})();
