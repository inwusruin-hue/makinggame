// node bossbake.js key[,key2] K out.png [anims] [size]
const { loadInternals, Sheet } = require('./dev.js');
const I = loadInternals();
const keys = process.argv[2].split(','), K = +process.argv[3] || 1, out = process.argv[4] || '/tmp/dp/boss.png';
const anims = process.argv[5] && process.argv[5] !== 'all' ? process.argv[5].split(',') : null;
const size = +process.argv[6] || 1;
const t0 = Date.now();
const raw = keys.map(k => I.bakeBoss(k, Object.assign({ size }, anims ? { anims } : {})));
console.log('bake ms', Date.now() - t0, raw.map(b => b.key + ' stand=' + b.stand).join(' '));
const baked = raw.map(b => Object.assign(I.uniformFrames(b), { key: b.key }));
let W = 0, H = 0;
for (const b of baked) { const cols = Math.max(...Object.values(b.counts)); W = Math.max(W, cols * (b.w * K + 4)); H += b.anims.length * (b.h * K + 4) + 10; }
const sh = new Sheet(W + 8, H + 8);
let y = 6;
for (const b of baked) {
  b.anims.forEach(an => {
    b.frames[an].forEach((fr, i) => { sh.rect(6 + i * (b.w * K + 4), y, b.w * K, b.h * K, i % 2 ? [30, 40, 56] : [35, 46, 64]); sh.blit(fr, b.w, b.h, 6 + i * (b.w * K + 4), y, K); });
    y += b.h * K + 4;
  });
  y += 10;
}
sh.save(out); console.log('ok', baked.map(b => b.key + ' ' + b.w + 'x' + b.h).join(' '));
