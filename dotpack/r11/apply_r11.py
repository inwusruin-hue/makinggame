#!/usr/bin/env python3
"""SIEGE R11 스팀 볼륨 패치 만들기.

python3 apply_r11.py SIEGE-R10.8-dotpack.html SIEGE-R11.html

- R10.8 도트팩 합본의 고유 문자열을 바꾼다(정확히 1곳이 아니면 중단).
- src/*.js 를 이름 순서로 묶어 boot106() 바로 앞(r108d 블록 뒤)에 붙인다.
  같은 이름의 함수는 뒤에 붙은 것이 이긴다(전통 스크립트 함수 선언 규칙).
- assets/*.png 는 R11_ART 객체(data URI)로 같이 넣는다.
"""
import base64, glob, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
ART = os.path.join(HERE, 'assets')
sys.path.insert(0, HERE)
from reps_r11 import REPS  # noqa: E402

ANCHOR = "\nboot106()\nPromise.all("


def bundle():
    parts = []
    names = sorted(glob.glob(os.path.join(SRC, '*.js')))
    for f in names:
        with open(f, encoding='utf-8') as fh:
            parts.append('// ---- r11/' + os.path.basename(f) + '\n' + fh.read().rstrip() + '\n')
    art = []
    for f in sorted(glob.glob(os.path.join(ART, '*.png'))):
        with open(f, 'rb') as fh:
            b = base64.b64encode(fh.read()).decode()
        art.append('%s:"data:image/png;base64,%s"' % (os.path.splitext(os.path.basename(f))[0].replace('-', '_'), b))
    head = '// ===================== R11 스팀 볼륨 패치 (dotpack/r11) =====================\n'
    head += 'const R11_ART={' + ','.join(art) + '};\n'
    return head + ''.join(parts), len(names), len(art)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, out = sys.argv[1], sys.argv[2]
    s = open(src, encoding='utf-8').read()
    bad = []
    for old, new in REPS:
        n = s.count(old)
        if n != 1:
            bad.append((n, old[:90]))
            continue
        s = s.replace(old, new, 1)
    if bad:
        for n, o in bad:
            print('!! %d곳: %r' % (n, o))
        sys.exit('치환 실패 %d건 — 중단' % len(bad))
    if s.count(ANCHOR) != 1:
        sys.exit('boot106 앞 자리를 찾지 못함')
    block, nfiles, nart = bundle()
    s = s.replace(ANCHOR, '\n' + block + ANCHOR, 1)
    open(out, 'w', encoding='utf-8').write(s)
    print('R11: 치환 %d곳, 코드 %d개 파일, 그림 %d장 → %s (%d bytes)' % (len(REPS), nfiles, nart, out, len(s.encode('utf-8'))))


if __name__ == '__main__':
    main()
