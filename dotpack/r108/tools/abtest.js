// node abtest.js <file> "<label>=fnA,fnB;<label2>=fnC" : run measure10 per variant with listed functions no-op'd
const { open } = require('./harness');
(async () => {
  const [file, spec] = process.argv.slice(2);
  const variants = spec.split(';').map(s => { const [l, f] = s.split('='); return [l, f ? f.split(',').filter(Boolean) : []]; });
  for (const [label, fns] of variants) {
    const { b, pg, errs } = await open(file);
    await pg.waitForTimeout(1500);
    await pg.evaluate(() => { if (typeof DP !== 'undefined' && DP) DP.wave(20); });
    await pg.waitForTimeout(5000);
    await pg.evaluate((fns) => { for (const f of fns) window[f] = function () { }; measure10(); }, fns);
    await pg.waitForFunction(() => trial10.history.length >= 3 || (!trial10.active && trial10.history.length), null, { timeout: 150000, polling: 500 });
    const out = await pg.evaluate(() => trial10.history.map(v => roles[v.role][0] + ' ' + v.mean.toFixed(1) + '/' + v.low1.toFixed(0)));
    console.log(label.padEnd(12), out.join('  |  '), errs.length ? ' ERR' + errs.length : '');
    await b.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
