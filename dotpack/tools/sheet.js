// 사용: node sheet.js <bodyKey> <weapon> <shield> <shoulder> <element|none> [elite] [out.png]
const { loadInternals, Sheet } = require('./dev.js');
const I = loadInternals();
const [bk, wk, sk, shk, ek, el2, out] = process.argv.slice(2);
const B0 = I.BODIES.find(b => b.key === bk);
const el = ek && ek !== 'none' ? I.ELEMENTS.find(e => e.key === ek) : null;
const elite = el2 === 'elite';
const G = { weapon: wk || 'sword', shield: sk || 'none', shoulder: shk || 'none', helm: 'none' };
const W = I.WEAPONS[G.weapon]; G.style = W.style; G.carry = W.carry;
let B = B0;
if (elite) { B = Object.assign({}, B0); const k = 1.18; ['hipY','hipW','thigh','shin','torsoH','shW','upper','fore','armReach','headDX','headDY','headR','stride','lift'].forEach(p => B[p] = B0[p] * k); B.sc = (B0.sc||1) * k; B.box = [Math.round(B0.box[0] * k), Math.round(B0.box[1] * k)]; }
const pal = I.buildPalette(B0, el, { elite });
const K = 4, rows = I.ANIM_ORDER;
const bw = B.box[0], bh = B.box[1];
const sheet = new Sheet(8 * bw * K + 9 * 4, rows.length * bh * K + (rows.length + 1) * 4);
rows.forEach((an, ri) => {
  for (let f = 0; f < I.ANIMS[an]; f++) {
    const { r, P } = I.renderBiped(B, G, el, elite, an, f, 1);
    const rgba = I.rasterToRGBA(r, pal, P.alpha);
    sheet.rect(4 + f * (bw * K + 4), 4 + ri * (bh * K + 4), bw * K, bh * K, (f + ri) % 2 ? [30, 40, 56] : [34, 45, 62]);
    sheet.blit(rgba, r.w, r.h, 4 + f * (bw * K + 4), 4 + ri * (bh * K + 4), K);
  }
});
sheet.save(out || `/tmp/dp/sheet-${bk}.png`);
console.log('ok', out || `/tmp/dp/sheet-${bk}.png`);
