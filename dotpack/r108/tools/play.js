// node play.js <file> : 3-class automated play: waves 1→16 (boss 5/10/15), dragon mode, G batch, F ult, diag facing, 1500 finale
const { open, freeze } = require('./harness');
(async () => {
  const file = process.argv[2];
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(1500);
  await freeze(pg);
  const report = [];
  for (const role of [0, 1, 2]) {
    const r = await pg.evaluate(async (role) => {
      const out = { role: roles[role], errs: [], checks: {} };
      const step = (n, drawEvery = 3) => { for (let i = 0; i < n; i++) { try { tick(); } catch (z) { out.errs.push('tick ' + z.message); } if (i % drawEvery === 0) { try { paint106(); } catch (z) { out.errs.push('draw ' + z.message); } } } };
      const kill = () => { for (const e of m.en.slice()) if (e.hp > 0 && !e.machine) { try { damage(e, 9e6, 0, 0); } catch (z) { out.errs.push('dmg ' + z.message); } } };
      chooseRole(role); start(103); if (mode === 'prep') begin9();
      autoAttack = true; m.level = 30; boardStats(); p.inv = 1e9; p.max = p.hp = 1e7;
      out.checks.allies = (m.allies108 || []).length;
      // #4 diagonal facing: hold up+right, release one then the other, Space
      keys = {}; keys.ArrowUp = true; keys.ArrowRight = true; step(6);
      window.onkeyup({ code: 'ArrowUp' }); step(1); window.onkeyup({ code: 'ArrowRight' }); step(3);
      const f1 = compass(face104()); press103(); step(8);
      out.checks.diag = { afterRelease: f1, afterSpace: compass(face104()), diagonal: !!(f1 & 1) };
      keys = {};
      let lastWave = m.wave, cdLog = [], bossNames = [], swing = false, chapters = [];
      for (let guard = 0; guard < 400 && m.wave < 17 && mode !== 'over'; guard++) {
        if (mode === 'prep') { try { batch108(); begin9(); } catch (z) { out.errs.push('prep ' + z.message); } }
        if (m.wave === 3 && !out.checks.ultCast) { try { skill(2); out.checks.ultCast = p.cd[2]; out.checks.ultCastWave = m.wave; } catch (z) { out.errs.push('skill ' + z.message); } }
        if (m.wave === 6 && role === 0 && !out.checks.dragon) { fever9(); step(30); out.checks.dragon = { berserk: !!p.berserk }; fever9(); }
        if (m.wave === 7 && !out.checks.batch) { const s0 = m.scrap; m.scrap += 1e6; batch108(); out.checks.batch = { spent: s0 + 1e6 - m.scrap }; }
        for (const k of [0, 1, 5, 7]) try { skill(k); } catch (z) { out.errs.push('skill' + k + ' ' + z.message); }
        step(40);
        if (m.trial && m.judge) { if (!bossNames.includes(bossName101())) bossNames.push(bossName101()); step(60); if (m.judge && m.judge.hp > 0) { m.judge.birth108 = -1e6; try { damage(m.judge, m.judge.hp * 2, 0, 0); } catch (z) { out.errs.push('boss ' + z.message); } } swing = swing || !!mix9.buf.bossSwing108; }
        kill(); step(20);
        if (m.wave !== lastWave) { cdLog.push([m.wave, p.cd[2]]); chapters.push(chapter102()); lastWave = m.wave; }
      }
      out.checks.wave = m.wave; out.checks.bosses = bossNames; out.checks.swingSound = swing; out.checks.cdAfterWaves = cdLog.slice(0, 4);
      out.checks.chapters = [...new Set(chapters)].join(',');
      out.checks.host = DP ? DP.status() : null;
      out.checks.heart = { built: !!(typeof heart106 !== 'undefined' && heart106 && heart106.v108), audio: audio ? audio.state : 'none' };
      // 1500 finale
      try { m.wave = 1499; prepare9(1499); step(5); out.checks.road1499 = road102(); out.checks.ch1499 = chapter102(); m.en.length = 0; m.queue.length = 0; m.sent = m.count; step(5);
        for (let g = 0; g < 80 && mode !== 'over'; g++) { if (mode === 'prep') begin9(); if (m.judge && m.judge.hp > 0) { m.judge.birth108 = -1e6; damage(m.judge, m.judge.hp * 2, 0, 0); } kill(); m.sent = m.count; m.queue.length = 0; step(30); }
        out.checks.finale = { mode, won: m.won, wave: m.wave };
      } catch (z) { out.errs.push('finale ' + z.message); }
      out.checks.health = siegeHealth.errors.length; out.checks.stopped = stopped106;
      out.errs = out.errs.slice(0, 6);
      try { home(); } catch (z) { }
      return out;
    }, role);
    report.push(r);
    console.log(JSON.stringify(r));
  }
  console.log('page errors', errs.length ? errs.slice(0, 6).join('\n') : 'none');
  await b.close();
})();
