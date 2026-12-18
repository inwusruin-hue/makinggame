// node build.js → ../dist/siege-dot-pack.js (단일 파일, 외부 의존 없음)
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'src'), DIST = path.join(__dirname, '..', 'dist');
const files = fs.readdirSync(SRC).filter(f => f.endsWith('.js')).sort();
const body = files.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
const ver = (body.match(/PACK_VERSION = '([^']+)'/) || [])[1] || '0';
const header = `/*! SIEGE 도트 에셋 팩 v${ver} — siege-dot-pack.js
 *  단일 파일 · 외부 그림 파일 없음 · 모든 도트를 코드로 찍어 캔버스로 만듦 (imageSmoothingEnabled=false)
 *  몬스터: 체형 25 × 장비 조합 × 속성 14(+무속성) → 이름 붙은 목록 3,420종(정예 포함 6,840), 가능한 조합 전체 5만+
 *  보스: 레이드 보스 12종 (대기·걷기·공격 8프레임·필살·피격·쓰러짐)
 *  사용: <script src="siege-dot-pack.js"></script>  →  window.SiegeDotPack
 *  SIEGE R10.x 파일 맨 끝(</html> 앞)에 넣으면 몬스터 100칸·시련 보스를 자동으로 교체한다.
 */
`;
const out = header + `(function (root, factory) {
  var api = factory(root, factory);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root) root.SiegeDotPack = api;
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : this, function SiegeDotPackFactory(root, FACTORY) {
${body}
FACTORY_REF = FACTORY;
return PACK_API;
});
`;
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'siege-dot-pack.js'), out);
console.log('built', (out.length / 1024).toFixed(1) + 'KB', files.length + ' files');
// 보기 페이지(팩을 통째로 넣은 한 파일)
const tpl = fs.readFileSync(path.join(__dirname, 'viewer.template.html'), 'utf8');
const viewer = tpl.replace('/*PACK*/', () => out.replace(/<\/script/gi, '<\\/script'));
fs.writeFileSync(path.join(DIST, 'siege-dot-pack-viewer.html'), viewer);
console.log('viewer', (viewer.length / 1024).toFixed(1) + 'KB');
