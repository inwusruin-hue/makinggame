"""Rebuild game/fonts/NotoSansKR.ttf subset from all Hangul/chars used in scripts. Needs source /tmp/font/nsk500.ttf (Noto Sans KR Medium)."""
import glob, subprocess
chars = set(open('/tmp/font/chars.txt', encoding='utf8').read())
for f in glob.glob('game/scripts/*.gd'):
    chars |= set(open(f, encoding='utf8').read())
chars = ''.join(sorted(c for c in chars if c not in '\n\t\r'))
open('/tmp/font/chars_all.txt', 'w', encoding='utf8').write(chars)
subprocess.check_call(['pyftsubset', '/tmp/font/nsk500.ttf', '--text-file=/tmp/font/chars_all.txt', '--output-file=game/fonts/NotoSansKR.ttf', '--layout-features=*'])
