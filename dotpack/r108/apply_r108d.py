#!/usr/bin/env python3
"""SIEGE R10.8 + 도트 팩 합본 만들기.

python3 apply_r108d.py SIEGE-R10.8.html SIEGE-R10.8-dotpack.html [--music DIR]

- 원본의 고유 문자열을 바꾼다(정확히 1곳이 아니면 중단).
- 도트 팩(dist/siege-dot-pack.js)을 본문 스크립트 앞에 넣고, r108d.js 를 boot106() 앞에 붙인다.
- --music DIR 에 march.ogg / siege.ogg 가 있으면 전투·보스 음악을 그것으로 바꾼다(타이틀 음악은 그대로).
"""
import base64, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PACK = os.path.join(HERE, '..', 'dist', 'siege-dot-pack.js')
if not os.path.exists(PACK):  # source.zip 처럼 같은 폴더에 둔 경우
    PACK = os.path.join(HERE, 'siege-dot-pack.js')
BLOCK = os.path.join(HERE, 'r108d.js')

REPS = [
    # 도트 팩 켜기 (모든 굽기가 끝난 뒤, 첫 화면 전에)
    ("bake108();reel101.ready=true;", "bake108();dotInstall108();reel101.ready=true;"),
    # 웨이브 준비 때 그 웨이브 조합 미리 굽기
    ("function prepare9(n){\n if(n>1&&mode==='play'", "function prepare9(n){if(DP)try{DP.wave(n)}catch(z){}\n if(n>1&&mode==='play'"),
    # 죽는 모습: 팩 몬스터는 쓰러짐 프레임
    ("else if(e.judge==null)fx('dust102',e,14,'#ff855a',e.skin,t);",
     "else if(e.judge==null){const dd=DP&&e._dpOK?DP.death(e):null;fx('dust102',e,dd?24:14,'#ff855a',dd||e.skin,t)}"),
    ("if(k==='dust102'){let pic=bestiary102[r]?.frames[0];", "if(k==='dust102'){if(r&&r.die){dieFx108d(r,x,y,a);return}let pic=bestiary102[r]?.frames[0];"),
    # 보스 이름 = 팩 보스 이름
    ("const bossName101=()=>raidNames108[bossKind108()];", "const bossName101=()=>(DP&&DP.bossName(m.wave))||raidNames108[bossKind108()];"),
    # 원래 보스 그리기는 팩 보스가 아직 없을 때만
    ("function boss101(e){if(abs(e.x-cam.x)>1020", "function boss101_108(e){if(abs(e.x-cam.x)>1020"),
    # #27 보스 휘두르기 소리
    ("if(--e.wind===0){e.swing108=m.t+24;", "if(--e.wind===0){e.swing108=m.t+24;swingBoss108d(e);"),
    # #25 1,500 웨이브 클리어
    ("m.heart.hp=min(m.heart.max,m.heart.hp+410+90*shield106())}prepare9(m.wave+1)",
     "m.heart.hp=min(m.heart.max,m.heart.hp+410+90*shield106())}if(m.wave>=1500){final108d();return}prepare9(m.wave+1)"),
    # #4 대각선 유예 0.05 → 0.08초
    ("p.rel108=performance.now()+50", "p.rel108=performance.now()+80"),
    # #19 그림자 2명 항상 (이어하기 때 다시 만드는 조건)
    ("m.allies108.length!==memory.heroes.filter((a,i)=>a&&a.level&&i!==role).length", "m.allies108.length!==2"),
    ("function ghostStep(){\n if(!m.allies108?.length)return;",
     "function ghostStep(){\n if(!m.allies108?.length)return;for(const a of m.allies108)if(a.stand108d)a.power=max(1,heroPower108()*.8);"),
    # 이름표
    ("<title>SIEGE · 무한 웨이브  |  2D R10.8 · 시즈 방어전</title>",
     "<title>SIEGE · 무한 웨이브  |  2D R10.8 도트팩 · 시즈 방어전</title>\n<meta name=\"claude:search\" content=\"SIEGE 무한 웨이브 2D 성지키기 R10.8 도트팩 · 몬스터 3,420종 · 레이드 보스 12종 · 서리 별부름이 바람결\">"),
    ("txt('R10.8  '+(fps?fps.toFixed(1)+' FPS':'시즈 방어')", "txt('R10.8D  '+(fps?Math.round(fps)+' FPS':'시즈 방어')"),
    # 피해 숫자: 한 화면 최대 14개(오래된 일반 숫자부터 생략, 치명·필살 숫자는 항상)
    ("for(let f of m.fx)if(skip106!=='digits'&&f.k==='num'){",
     "let numSkip=-14;for(const f of m.fx)if(f.k==='num')numSkip++;for(let f of m.fx)if(skip106!=='digits'&&f.k==='num'&&!(numSkip-->0&&f.r!==49&&f.r!==53)){"),
    ("const label='R10.8  '+", "const label='R10.8 도트팩  '+"),
]


def main():
    args = sys.argv[1:]
    music = None
    if '--music' in args:
        i = args.index('--music'); music = args[i + 1]; del args[i:i + 2]
    src, dst = args
    s = open(src, encoding='utf-8').read()
    for old, new in REPS:
        n = s.count(old)
        if n != 1:
            sys.exit('중단: "%s" %d곳' % (old[:70], n))
        s = s.replace(old, new)
    pack = open(PACK, encoding='utf-8').read().replace('</script', '<\\/script')
    block = open(BLOCK, encoding='utf-8').read()
    anchor = "<script>\n'use strict';"
    s = s.replace(anchor, "<script>window.SIEGE_DOT_PACK_MANUAL=true;</script>\n<script id=\"siege-dot-pack\">\n" + pack + "\n</script>\n" + anchor, 1)
    anchor = "\nboot106()\nPromise.all("
    s = s.replace(anchor, "\n" + block + "\nboot106()\nPromise.all(", 1)
    if music:
        for name in ('march', 'siege'):
            path = os.path.join(music, name + '.ogg')
            if not os.path.exists(path):
                continue
            b64 = base64.b64encode(open(path, 'rb').read()).decode()
            rx = re.compile(r'"' + name + r'\.ogg":"[A-Za-z0-9+/=]+"')
            if len(rx.findall(s)) != 1:
                sys.exit('중단: 음악 자리 %s' % name)
            s = rx.sub(lambda _: '"' + name + '.ogg":"' + b64 + '"', s, count=1)
            print('음악 교체', name, len(b64) // 1024, 'KB')
    open(dst, 'w', encoding='utf-8').write(s)
    print('저장', dst, '%.2f MB' % (len(s.encode()) / 1048576))


if __name__ == '__main__':
    main()
