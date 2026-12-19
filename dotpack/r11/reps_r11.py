# R11 고유 문자열 치환 목록 (R10.8 도트팩 합본 기준, 각각 정확히 1곳)
REPS = [
    # ---- 판 이름
    ("<title>SIEGE · 무한 웨이브  |  2D R10.8 도트팩 · 시즈 방어전</title>",
     "<title>SIEGE · 무한 웨이브  |  2D R11 스팀 볼륨 · 시즈 방어전</title>"),
    ("SIEGE 무한 웨이브 2D 성지키기 R10.8 도트팩 · 몬스터 3,420종",
     "SIEGE 무한 웨이브 2D 성지키기 R11 스팀 볼륨 · 승천 · 업적 · 몬스터 3,420종"),
    ("const label='R10.8 도트팩  '+", "const label='R11  '+"),
    ("txt('R10.8D  '+(fps?Math.round(fps)+' FPS':'시즈 방어'),1506,183,16,ivory,'center',serif,700,4);",
     "if(!r11.slimHUD)txt('R11  '+(fps?Math.round(fps)+' FPS':'시즈 방어'),1506,183,16,ivory,'center',serif,700,4);"),
    ("c.fillText('오류 위치  '+part106+'   /   R10.8',960,622)", "c.fillText('오류 위치  '+part106+'   /   R11',960,622)"),
    # ---- H19 그림자: 저장된 직업 수만큼만 (R10.8D 의 '항상 2명' 되돌림)
    ("m.allies108.length!==2", "m.allies108.length!==r11SavedShadows().length"),
    # ---- 연결 고리: 원래 함수 이름 바꾸기 (src/01-hooks.js 가 감쌈)
    ("function draw(){\n targets.length=0;", "function draw_r10(){\n targets.length=0;"),
    ("function tick(){\n if(mode==='prep')", "function tick_r10(){\n if(mode==='prep')"),
    ("function dispatch10(e){\n const k=e.code", "function dispatch10_r10(e){\n const k=e.code"),
    ("function boardStats(){", "function boardStats_r10(){"),
    ("function skill(i,autoGoal=null){", "function skill_r10(i,autoGoal=null){"),
    ("function damage(", "function damage_r10("),
    ("function fx(k,o,life,color,r=0,t=0,extra=bareFx){", "function fx_r10(k,o,life,color,r=0,t=0,extra=bareFx){"),
    # 세계 좌표 R11 그림(영웅 뒤, 빛 효과·숫자 앞)
    ("if(m.trial&&m.judge?.hp>0)boss101(m.judge);\n part106='light';", "if(m.trial&&m.judge?.hp>0)boss101(m.judge);\n part106='r11';r11World();part106='light';"),
]

# H38 카발식 타격감: 피격 번쩍임을 맞은 순간 아주 짧게 강하게(.92), 그다음 원래 세기(.3)
REPS.append(("drawSprite(c, S, anim, i, X, Y, { scale: HOST.opt.scale, flip: sign < 0, flash: e.flash > 0 && !soft ? .29 : 0 });",
             "drawSprite(c, S, anim, i, X, Y, { scale: HOST.opt.scale, flip: sign < 0, flash: e.flash > 0 && !soft ? (e.r11fl > clock ? .92 : .3) : 0 });"))

# H10 성벽을 시즈 쪽으로 살짝 조이기(가로 374→340, 세로 225→205), 벽 위치도 상수에서
REPS.append(("const DMG104=.4,WX104=374,WY104=225,","const DMG104=.4,WX104=340,WY104=205,"))
REPS.append(("let x=O9+DX[i]*374,y=O9+DY[i]*225;","let x=O9+DX[i]*WX104,y=O9+DY[i]*WY104;"))

# H30 갑옷: 받는 피해 감소(감싸기), 판 상태(m.r11arm) 저장·불러오기
REPS.append(("function hurt(e,n,wall,ball){","function hurt_r10(e,n,wall,ball){"))
REPS.append(("pauseHit:0,shake:0,combo:0,","pauseHit:0,shake:0,combo:0,r11arm:0,"))
REPS.append(("damageSeed hpBonus104'.split(' '))x[k]=m[k];","damageSeed hpBonus104 r11arm'.split(' '))x[k]=m[k];"))

# H3 H4 강화 제단 Lv 100: 원래 enrich 는 이름만 바꾸고(src/57-altar.js 가 감쌈), 효과 단계 상한 5 → 999
REPS.append(("function enrich(a){","function enrich_r10(a){"))
REPS.append(("[...a.open,...a.fort][i]?1:0,5));","[...a.open,...a.fort][i]?1:0,999));"))
# 밤의 공성 Lv 마다 골드 +1%(고난도일 때)
REPS.append(("function goldMult104(){","function goldMult104_r10(){"))

# H20 팩 도트 몬스터도 맞으면 하얗게 번쩍(src/45-mobs.js r11MobDraw)
REPS.append(("   if(a.facing>0){c.setTransform(-1,0,0,1,x,0);c.drawImage(d.img,d.sx,d.sy,d.w,d.h,-ax,y-ay,w,h);c.resetTransform()}\n   else c.drawImage(d.img,d.sx,d.sy,d.w,d.h,x-ax,y-ay,w,h);",
             "   r11MobDraw(a,d,x,y,ax,ay,w,h);"))
# H32 밀도 70%: 마릿수(감싸기) · 처치 골드 ×1.43 · 룬 5마리마다 · 새 몹 체력 보정(r11Spawned)
REPS.append(("function waveCount108(n,hard){","function waveCount108_r10(n,hard){"))
REPS.append(("a.scrap+=e.tower?30:e.machine?42:e.elite||e.titan?5:1;","a.scrap+=(e.tower?30:e.machine?42:e.elite||e.titan?5:1)*1.43;"))
REPS.append(("if(!(m.kills%7)||e.elite||e.machine){","if(!(m.kills%5)||e.elite||e.machine){"))
REPS.append(("dress108(a);return a","dress108(a);r11Spawned(a);return a"))
# 방패 막기 '팅!'(감싸기)
REPS.append(("function guard108(e){","function guard108_r10(e){"))

# H29 보스: 체력 ×1.8(감싸기), 흑요룡 급강하 착지 때 벽 막기 건너뛰기(감싸기)
REPS.append(("function raidHP108(n){","function raidHP108_r10(n){"))
REPS.append(("function mobClamp104(e,ox,oy){","function mobClamp104_r10(e,ox,oy){"))

# H16 B 각성 날개: 영웅 그리기 바로 앞(몸 뒤)·바로 뒤(뒷모습일 때 몸 앞)
REPS.append(("part106='hero';if(skip106===part106)pixelDraw(H[p.compass&7],p.x,p.y);else player();",
             "part106='hero';r11Wings(0);if(skip106===part106)pixelDraw(H[p.compass&7],p.x,p.y);else player();r11Wings(1);"))

# H36 타이틀: 버전 표기 R11, 강화 제단 버튼에 모루 아이콘 + 금빛 코인 골드
REPS.append(("txt('R 10.8     /     시즈 방어전',326,155,20,gold);", "txt('R 11     /     시즈 방어전',326,155,20,gold);"))
REPS.append(("button(111,687,430,51,'강화 제단   G      ·      '+memory.shards+' 골드',forge);", "button(111,687,430,51,'',forge);r11TitleAltar(111,687,430,51);"))

# V5 최종 레이드: 75웨이브마다 보스 이름을 '종언의 공성왕 · 바르드락'으로(원래는 const라 감쌀 수 없음)
REPS.append(("const bossName101=()=>(DP&&DP.bossName(m.wave))||raidNames108[bossKind108()];",
             "const bossName101=()=>r11RaidName()||(DP&&DP.bossName(m.wave))||raidNames108[bossKind108()];"))

# H35 다크판타지 도트 손질: 도트팩이 구운 프레임을 그리기 전에 한 번 손질(44-grade.js 의 SIEGE_DOT_GRADE)
REPS.append(("var sp = new Sprite(b, { scale: HOST.opt.scale }); sp.made = HOST.wave; HOST.bosses[id] = sp;",
             "if (root.SIEGE_DOT_GRADE) try { root.SIEGE_DOT_GRADE(b, key, 'boss'); } catch (e) { } var sp = new Sprite(b, { scale: HOST.opt.scale }); sp.made = HOST.wave; HOST.bosses[id] = sp;"))
REPS.append(("try { img = new ImageData(f.d, f.w, f.h); } catch (e) { img = x.createImageData(f.w, f.h); img.data.set(f.d); }",
             "if (root.SIEGE_DOT_GRADE) try { root.SIEGE_DOT_GRADE(f, '', 'mob'); } catch (e) { } try { img = new ImageData(f.d, f.w, f.h); } catch (e) { img = x.createImageData(f.w, f.h); img.data.set(f.d); }"))
