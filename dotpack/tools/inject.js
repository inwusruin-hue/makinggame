// node inject.js <R10 게임.html> [출력.html] [팩.js]
// R10.x 단일 HTML 맨 끝(</html> 바로 앞)에 siege-dot-pack.js 를 통째로 넣는다. 이미 들어 있으면 새 버전으로 바꾼다.
const fs = require('fs'), path = require('path');
const src = process.argv[2]; if (!src) { console.log('사용: node inject.js 게임.html [출력.html] [siege-dot-pack.js]'); process.exit(1); }
const out = process.argv[3] || src.replace(/\.html?$/i, '') + '-dotpack.html';
const packFile = process.argv[4] || path.join(__dirname, '..', 'dist', 'siege-dot-pack.js');
let html = fs.readFileSync(src, 'utf8');
const pack = fs.readFileSync(packFile, 'utf8').replace(/<\/script/gi, '<\\/script');
const tag = '<script id="siege-dot-pack">\n' + pack + '\n</script>';
const old = /<script id="siege-dot-pack">[\s\S]*?<\/script>/;
if (old.test(html)) html = html.replace(old, () => tag);
else {
  const i = html.lastIndexOf('</html>');
  html = i >= 0 ? html.slice(0, i) + tag + html.slice(i) : html + tag;
}
fs.writeFileSync(out, html);
console.log('ok →', out, (html.length / 1048576).toFixed(2) + 'MB');
