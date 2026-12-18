// node bake.js '<json spec list>' K out [anims]
const { loadInternals, Sheet } = require('./dev.js');
const I = loadInternals();
const specs = JSON.parse(process.argv[2]); const K = +process.argv[3] || 4, out = process.argv[4] || '/tmp/dp/bake.png';
const anims = process.argv[5] ? process.argv[5].split(',') : null;
const t0 = Date.now();
const baked = specs.map(s => I.uniformFrames(I.bakeSpec(I.normSpec(s), anims ? { anims } : {})));
console.log('bake ms', Date.now() - t0);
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
sh.save(out); console.log('ok', baked.map(b => b.w + 'x' + b.h).join(' '));
