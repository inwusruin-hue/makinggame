// node t24.js <file> <out.png> : 제미나이 원화 보스 프레임 시트(대기·걷기·공격·특수·피격·쓰러짐)
const { open } = require('./harness');
(async () => {
  const [file, out] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(800);
  const info = await pg.evaluate(() => {
    const key = 'firedragon', o = { anims: ['idle', 'walk', 'attack', 'special', 'hurt', 'die'], frames: { idle: Array(4), walk: Array(8), attack: Array(8), special: Array(6), hurt: Array(2), die: Array(6) } };
    const ok = r11GemFrames(key, o); if (!ok) return { ok };
    const fw = o.frames.idle[0].w, fh = o.frames.idle[0].h, sc = .5, cols = 8, rows = 6;
    const cv = document.createElement('canvas'); cv.width = cols * fw * sc; cv.height = rows * fh * sc; const g = cv.getContext('2d'); g.fillStyle = '#3a3430'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
    o.anims.forEach((an, r) => o.frames[an].forEach((f, i) => { const t = document.createElement('canvas'); t.width = f.w; t.height = f.h; t.getContext('2d').putImageData(new ImageData(f.d, f.w, f.h), 0, 0); g.drawImage(t, i * fw * sc, r * fh * sc, fw * sc, fh * sc); g.fillStyle = '#ffd36b'; g.fillRect(i * fw * sc + f.ax * sc - 2, r * fh * sc + f.ay * sc - 2, 4, 4); }));
    document.body.innerHTML = ''; cv.id = 'sheet'; cv.style.position = 'fixed'; cv.style.left = '0'; cv.style.top = '0'; document.body.appendChild(cv);
    return { ok, fw, fh, W: cv.width, H: cv.height, n: r11GemN };
  });
  console.log(JSON.stringify(info));
  if (info.ok) { const el = await pg.$('#sheet'); await el.screenshot({ path: out }); }
  console.log('errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
