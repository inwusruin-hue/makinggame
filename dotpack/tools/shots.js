// node shots.js [섹션,섹션] [dsf] → ../dist/previews/*.png
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : 'all', dsf = +process.argv[3] || 2;
  const out = path.join(__dirname, '..', 'dist', 'previews'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: dsf });
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); }); p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.goto('file://' + path.join(__dirname, 'preview.html') + '#' + only);
  await p.waitForFunction(() => window.DONE, null, { timeout: 120000 });
  for (const el of await p.$$('canvas')) { const id = await el.getAttribute('id'); await el.screenshot({ path: path.join(out, id + '.png') }); console.log('shot', id); }
  await b.close();
})();
