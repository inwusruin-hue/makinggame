const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); }); pg.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await pg.goto('http://127.0.0.1:8765/wrap.html');
  await pg.waitForTimeout(1500); await pg.mouse.click(800, 450);
  const fr = pg.frames().find(f => f.url().includes('SIEGE'));
  await fr.waitForFunction(() => typeof reel101 !== 'undefined' && reel101.ready, null, { timeout: 120000 });
  await pg.waitForTimeout(1000);
  const r = await fr.evaluate(async () => {
    let ls = 'ok'; try { localStorage.setItem('x', '1'); } catch (z) { ls = 'throws: ' + z.name; }
    chooseRole(2); start(103); prepare9(4); best9(); begin9();
    await new Promise(r => setTimeout(r, 6000));
    return { ls, mode, wave: m.wave, ok: m.en.filter(e => e._dpOK).length, en: m.en.length, host: DP && DP.status(), health: siegeHealth.errors.length, fps };
  });
  console.log(JSON.stringify(r));
  await pg.screenshot({ path: '/tmp/r108/out/sandbox.png' });
  console.log('errors', errs.length ? errs.slice(0, 5).join('\n') : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
