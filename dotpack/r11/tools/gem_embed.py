# python3 tools/gem_embed.py : art/manifest.json 의 원화 PNG 를 src/47-gemart.js 안 R11_GEM_ART 에 base64 로 넣음
import json, base64, os, re
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
man = json.load(open(os.path.join(here, 'art', 'manifest.json'), encoding='utf-8'))
parts = []
for k, v in man.items():
    b = base64.b64encode(open(os.path.join(here, 'art', v['png']), 'rb').read()).decode()
    parts.append('%s:{ax:%d,ay:%d,png:"%s"}' % (k, v['ax'], v['ay'], b))
p = os.path.join(here, 'src', '47-gemart.js')
s = open(p, encoding='utf-8').read()
s2 = re.sub(r'var R11_GEM_ART=\{.*?\};//GEMDATA', 'var R11_GEM_ART={' + ','.join(parts) + '};//GEMDATA', s, flags=re.S)
assert s2 != s or 'GEMDATA' in s
open(p, 'w', encoding='utf-8').write(s2)
print('embedded', list(man.keys()), 'bytes', len(s2))
