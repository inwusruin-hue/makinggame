// node one.js body weapon shield shoulder element anim frame K out [elite]
const { loadInternals, Sheet } = require('./dev.js');
const I = loadInternals();
const a = process.argv.slice(2);
const specs = JSON.parse(a[0]); // [{b,w,s,sh,e,an,f,elite,helm}]
const K = +a[1] || 8, out = a[2] || '/tmp/dp/one.png';
let W = 0, H = 0; const items = [];
for (const sp of specs) {
  const B0 = I.BODIES.find(b => b.key === sp.b);
  let B = B0;
  if (sp.elite) { B = Object.assign({}, B0); const k = 1.18; ['hipY','hipW','thigh','shin','torsoH','shW','upper','fore','armReach','headDX','headDY','headR','stride','lift'].forEach(p => B[p] = B0[p] * k); B.sc = (B0.sc||1) * k; B.box = [Math.round(B0.box[0] * k), Math.round(B0.box[1] * k)]; }
  const el = sp.e && sp.e !== 'none' ? I.ELEMENTS.find(e => e.key === sp.e) : null;
  const G = { weapon: sp.w || 'none', shield: sp.s || 'none', shoulder: sp.sh || 'none', helm: sp.helm || 'none' };
  const Wd = I.WEAPONS[G.weapon]; G.style = Wd.style; G.carry = Wd.carry;
  const pal = I.buildPalette(B0, el, { elite: !!sp.elite });
  const { r, P } = I.renderBiped(B, G, el, !!sp.elite, sp.an || 'walk', sp.f || 0, 1);
  items.push({ rgba: I.rasterToRGBA(r, pal, P.alpha), w: r.w, h: r.h });
  W += r.w * K + 8; H = Math.max(H, r.h * K + 8);
}
const sh = new Sheet(W + 8, H + 8);
let x = 8; for (const it of items) { sh.blit(it.rgba, it.w, it.h, x, 8, K); x += it.w * K + 8; }
sh.save(out); console.log('ok');
