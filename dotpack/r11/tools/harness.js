// Playwright harness for SIEGE single-HTML builds (R10.x).
const { chromium } = require('playwright');
async function open(file, { w = 1920, h = 1080, args = [], init = null } = {}) {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', ...args] });
  const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errs = [];
  if (init) await pg.addInitScript(init);
  pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push('CONSOLE ' + m.type() + ' ' + m.text().slice(0, 600)); });
  const t0 = Date.now();
  await pg.goto('file://' + file);
  await pg.waitForTimeout(800);
  await pg.mouse.click(960, 540);
  await pg.waitForFunction(() => typeof reel101 !== 'undefined' && reel101.ready, null, { timeout: 240000 });
  return { b, pg, errs, readyMs: Date.now() - t0 };
}
async function freeze(pg) { await pg.evaluate(() => { window.__noLoop = true; loop = function () { }; }); await pg.waitForTimeout(100); }
module.exports = { open, freeze };
