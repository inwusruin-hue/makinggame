// node t17.js <file> <out> : 타이틀 화면
const { open } = require('./harness');
(async () => {
  const [file, out = '/tmp/r11/shots/title'] = process.argv.slice(2);
  const { b, pg, errs } = await open(file);
  await pg.waitForTimeout(1500);
  const st = await pg.evaluate(() => ({ mode, shards: memory.shards, has: typeof memory }));
  console.log(JSON.stringify(st));
  await pg.screenshot({ path: out + '.png' });
  console.log('errors', errs.length ? errs.slice(0, 4).join('\n') : 'none'); await b.close();
})();
