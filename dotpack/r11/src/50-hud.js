// ---- H10 HUD 슬림화(5살 눈높이): 전장을 넓게, 모든 라벨 앞에 아이콘, 몬스터·배지와 안 겹치게
//      H5 자동 시전 켜진 칸에 빛나는 테두리 + 궤도 다이아 불빛 / H34 [G] 네 벽 수리↔업그레이드 / H36 골드 금색 + 코인
r11.comboY=212;r11.chainY=796;
function r11TAuto(){const a=r11Mem();a.autoT=a.autoT||[false,false,false];return a.autoT}
function r11ToggleAutoT(){if(!unlocked104(10)){lockedNote104(10);return}const a=r11TAuto();a[role]=!a[role];persist();m.notice='T  '+R11_T[role].name+'   ·   자동 시전 '+(a[role]?'켬':'끔');m.castTime=55;play9('ui',.7,2)}
// T 자동 시전: 켜져 있고 쿨이 돌았으면 가까운 적에게
r11Hooks.tick.push(()=>{if(mode!=='play'||!r11TAuto()[role]||m.r11cdT>0||m.r11charge||m.respawn||p.hp<=0||!unlocked104(10)||m.t%15)return;const e=closest106(role===0?520:820);if(e)r11CastT(e)});

function fieldHUD(){
 goldPop104();fPrompt104();
 const col=accents[role],b=m.judge,h=m.heart;
 r11HeroChip(col);
 r11WaveChip(h);
 if(b&&b.hp>0)bossHUD107(b);
 let call=m.warn?dirs[m.warn.i]+'쪽   '+events9[m.warn.id]+'   '+Math.ceil((m.warn.t+180-m.wt)/60)+'초':m.callEnd>m.t?m.call:'';
 if(b?.hp>0&&m.wt<154)call='';
 else if(b?.hp>0&&b.weak>0&&!m.warn)call='약점 노출  ·  피해 3배   '+Math.ceil(b.weak/60)+'초';
 else if(b?.hp>0&&!call)call=b.step?'증원과 돌진':'성벽 돌파';
 if(call){const cy=b&&b.hp>0?200:98;callPlate104(call,cy,!!m.warn);txt(call,800,cy,20,m.warn?'#ffb279':ivory,'center',font,800,4)}
 radar102(1436,19,.057);
 r11WallList();
 if(m.castTime>0)txt(m.notice,800,722,20,col,'center',serif,700,4);
 r11SkillBar(col);
 r11Chips(col);
 r11Help();
 vitals107()
}
// 왼쪽 위: 초상화 · 이름 · Lv · 체력 · 경험치 · 골드 · 처치
function r11HeroChip(col){
 panel(12,10,306,78,'#071221e6','#b99765',10);
 c.drawImage(portraitArt,20,18,62,62);
 txt(shapeNames[role][m.visualTier],90,27,16,col,'left',serif,800,3);
 txt('Lv '+m.level,308,27,15,ivory,'right',font,800,3);
 r11Ico('heart',98,45,14);bar(108,40,198,11,p.hp/p.max,'#d4475a');
 r11Num(Math.max(0,Math.ceil(p.hp))+' / '+p.max,207,46,11,'#ffffff','center');
 bar(108,56,198,3,m.xp/m.need,gold);
 r11Gold(m.scrap,90,73,15,'left',false);
 r11Ico('skull',262,73,14);r11Num(String(m.kills),308,73,13,'#e8dcc8','right');
 if(testSpeed>1||sandbox102){const hot=btn(12,92,96,24,speed102);panel(12,92,96,24,'#071422ec',hot?ivory:'#907a54',5);txt('테스트 '+testSpeed+'×',60,104,12,testSpeed>1?gold:fog,'center',font,800,2)}
}
// 가운데 위: 장·파 · 남은 적 · 시즈 체력
function r11WaveChip(h){
 panel(560,8,480,60,'#040c19e6','#c39760',10);
 r11Ico('flag',578,24,18);txt(chapter102()+'  ·  '+pad(m.wave)+'파',596,24,16,gold,'left',font,800,3);
 const left=m.en.length+m.queue.length+m.count-m.sent;
 r11Ico('skull',946,24,16);txt('남은 적 '+left,1028,24,15,ivory,'right',font,800,3);
 r11Ico('crest',578,50,16);bar(598,45,428,10,h.hp/h.max,h.hp>h.max*.3?'#43bcac':'#ee574b');
 r11Num(Math.ceil(h.hp)+' / '+h.max,812,50,11,'#ffffff','center');
 const road=road102();if(road)txt(road,800,80,12,'#b9c7d8','center',font,700,3)
}
// 왼쪽: 네 벽 상태(아이콘 + 이름 + %), 30% 이하 빨간 깜빡임
function r11WallList(){
 const y0=testSpeed>1||sandbox102?124:98;
 for(const w of m.walls){
  const y=y0+w.i*22,hp=w.hp/w.max,warn=w.hp>0&&hp<=.3,colr=!w.hp?'#ff7a6a':warn?'#ff5a4a':hpTint(w);
  c.save();if(warn)c.globalAlpha=.65+.35*Math.sin(clock*9);
  r11Ico(warn?'warn':'wall',22,y,15);
  txt(dirs[w.i]+' '+R11_GATE[w.i],34,y,13,warn?'#ffb0a6':'#e8e2d2','left',font,800,3);
  txt(w.hp?Math.ceil(hp*100)+'%':'붕괴',150,y,13,colr,'right',font,900,3);
  c.restore()
 }
}
// 아래 가운데: 기술 6칸(Q W E R T F) + 대시·공격 작은 칸
function r11SkillBar(col){
 const S=52,G=8,x0=800-(6*S+5*G+12+2*42+8)/2,y=828;
 panel(x0-12,y-12,6*S+5*G+12+2*42+8+24,S+24,'#040d1bd0','#4d5c70',10);
 const auto=autoList104(),ctx=wallCtx104();let hover=-1,hx=0;
 for(let n=0;n<6;n++){
  const k=R11_SLOTS[n],x=x0+n*(S+G),isT=k===10,isF=k===8;
  const v=isT?(m.r11cdT||0):p.cd[slot10[k]],full=isT?R11_T[role].cd:castTime106(k),open=unlocked104(k),on=isT?r11TAuto()[role]:auto[k];
  const hot=btn(x,y,S,S,()=>{if(isF&&wallCtx104()!==-2)fkey104();else if(isT)r11ToggleAutoT();else if(open)toggleAuto104(k);else lockedNote104(k)});
  if(hot){hover=k;hx=x+S/2}
  rect(x,y,S,S,'#0a1424');
  if(isF&&ctx!==-2){r11Ico(ctx>=0&&m.walls[ctx].hp>=m.walls[ctx].max?'up':'hammer',x+S/2,y+S/2-5,32);txt(ctx>=0&&m.walls[ctx].hp>=m.walls[ctx].max?'강화':'수리',x+S/2,y+S-7,12,gold,'center',font,900,3);r11SlotFrame(x,y,S,gold,hot);txt('F',x+8,y+8,13,ivory,'center',font,900,3);continue}
  {const ic=r11IcoArt(r11SkillIcon(role,k));if(ic)c.drawImage(ic,x+2,y+2,S-4,S-4)}
  if(!open){rect(x,y,S,S,'#02050cd8');r11Ico('lock',x+S/2,y+20,18);txt('Lv '+r11Unlock(k),x+S/2,y+S-10,12,'#c3cbd8','center',font,900,3);r11SlotFrame(x,y,S,'#3a4352',hot);txt(R11_KEYS[n],x+8,y+8,13,'#8a93a3','center',font,900,3);continue}
  if(v>0){c.save();c.beginPath();c.rect(x,y,S,S);c.clip();c.beginPath();c.moveTo(x+S/2,y+S/2);c.arc(x+S/2,y+S/2,S*.75,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,v/Math.max(1,full)));c.fillStyle='#030919d8';c.fill();c.restore();r11Num(v<60?(v/60).toFixed(1):String(Math.ceil(v/60)),x+S/2,y+S/2+1,15,'#ffffff','center')}
  const lv=r11SkillLv(k),fc=lv>=40?r11Rainbow():lv>=25?gold:lv>=10?col:'#6e7d92';
  r11SlotFrame(x,y,S,isF?gold:fc,hot);
  if(on)r11Glow(x,y,S,S,AUTO104,'AUTO');
  txt(R11_KEYS[n],x+8,y+8,13,ivory,'center',font,900,3);
  r11LvBadge(lv,x+S-2,y+S-2)
 }
 // 대시·공격(작게)
 const xs=x0+6*(S+G)+4;
 for(let i=0;i<2;i++){
  const x=xs+i*(42+8),yy=y+5,hot=btn(x,yy,42,42,()=>{if(i)press103(true);else skill(3)}),cd=i?0:p.cd[3];
  rect(x,yy,42,42,'#0d1828');r11Ico(i?'sword':'boot',x+21,yy+21,28);r11SlotFrame(x,yy,42,hot?ivory:'#4c6078',hot);
  if(cd>0){rect(x,yy,42,42,'#030919c0');r11Num(String(Math.ceil(cd/60)),x+21,yy+22,14,'#fff','center')}
  txt(i?'Space':'Shift',x+21,yy+50,10,'#a9b6c6','center',font,800,2)
 }
 // 고유 능력(직업 패시브) 작은 게이지
 const pv=role===0?m.heroHits/5:role===1?(m.curseCast?1-(m.curseCast-m.t)/90:0):m.comboWind/8;
 r11Ico('star',x0+2,y-27,14);txt(passive102[role]+'  '+[m.heroHits===5?'다음 기술 +35%':m.heroHits+' / 5',m.curseCast?'시전 '+Math.round(pv*100)+'%':'대기','연사 +'+m.comboWind*5+'%'][role],x0+12,y-27,12,'#d8e4f2','left',font,800,3);
 // 마우스 올린 칸 설명
 if(hover>=0){const nm=hover===10?R11_T[role].name:names10[role][hover],tip=hover===10?R11_T[role].tip:tips102[role][hover],lv=r11SkillLv(hover);
  const s=nm+'  Lv '+lv+' / 50   ·   '+(unlocked104(hover)?tip:'캐릭터 Lv '+r11Unlock(hover)+' 해금')+'   ·   클릭: 자동 시전 켜기/끄기';
  c.font='700 15px '+font;const w=Math.min(1100,c.measureText(s).width+40);panel(800-w/2,y-78,w,34,'#050e1bf4',col,6);txt(s,800,y-61,15,ivory,'center',font,700,2)}
 else if(m.wave===1&&m.wt<360&&!m.castTime)txt('방향키 이동  ·  Space 공격  ·  Shift 대시(성벽 넘기)  ·  성벽 옆 F 수리',800,y-106,15,ivory,'center',font,800,4);
 // 화면 밖 위협 방향 화살표
 let mask=0;for(const a of m.en)if(!here(a)||a.wind&&a.tgt?.kind)mask|=1<<compass(Math.atan2(a.y-cam.y,a.x-cam.x));
 for(let i=0;i<8;i++)if(mask>>i&1){const t=Math.PI/2-i*Math.PI/4;txt('↓↘→↗↑↖←↙'[i],800+699*Math.cos(t)+(i===4&&m.judge?.hp>0?310:0),450+254*Math.sin(t),24,'#ffb568','center',font,900,4)}
 if(m.hitUntil>m.t){c.save();c.translate(800,450);c.rotate(m.hitDir);c.drawImage(fortArt9.slash1,116,-11,96,21);c.restore()}
 if(near102()===-1)r11ShopPanel()
}
function r11SlotFrame(x,y,S,colr,hot){c.strokeStyle=hot?'#ffffff':colr;c.lineWidth=hot?2:1.6;c.strokeRect(x+.5,y+.5,S-1,S-1)}
function r11LvBadge(lv,x,y){const s=String(lv),w=s.length*7+10,col=lv>=40?'#8CF8FF':lv>=25?'#ffd86b':lv>=10?'#e8e2d2':'#9aa6b8';rect(x-w,y-13,w,13,'#050a14e8');c.strokeStyle=col;c.lineWidth=1;c.strokeRect(x-w+.5,y-12.5,w-1,12);r11Num(s,x-w/2,y-6,10,col,'center')}
function r11Rainbow(){return 'hsl('+(Math.floor(clock*6)%12)*30+',95%,70%)'}
// 숫자는 매번 바뀌니 글자 타일 캐시를 쓰지 않고 바로 그림
function r11Num(s,x,y,size,colr,align='left'){c.save();c.font='900 '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#060916';c.lineWidth=3;c.strokeText(s,x,y);c.fillStyle=colr;c.fillText(s,x,y);c.restore()}
// 왼쪽 아래: [G] 네 벽 · B 각성
function r11Chips(col){
 const {up,fee}=bill108(),poor=fee>m.scrap,live=!!p.berserk;
 // [G]
 {const x=12,y=790,w=330,h=40,hot=btn(x,y,w,h,batch108);
  panel(x,y,w,h,'#0b1626ee',fee?(poor?'#8a5a5a':gold):'#4d5c70',8);
  if(fee&&!poor){c.save();c.globalAlpha=.25+.15*Math.sin(clock*4);c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(x-2,y-2,w+4,h+4);c.restore()}
  r11Ico(up?'up':'hammer',x+22,y+20,24);
  txt('[G] 네 벽 '+(up?'업그레이드':'수리')+' · 2배 비용',x+40,y+20,14,hot?'#ffffff':'#f3e6c2','left',font,800,3);
  if(fee)r11Gold(fee,x+w-10,y+20,14,'right',false);else txt('최고 단계',x+w-10,y+20,13,fog,'right')}
 // B 각성
 {const x=12,y=838,w=330,h=50,hot=btn(x,y,w,h,fever9),aw=R11_AWAKE[role];
  panel(x,y,w,h,'#0a0f1df0',live?aw[1]:'#8a7a5e',8);
  if(live){c.save();c.globalAlpha=.3+.2*Math.sin(clock*6);c.strokeStyle=aw[1];c.lineWidth=4;c.strokeRect(x-2,y-2,w+4,h+4);c.restore()}
  r11Ico('wing',x+24,y+25,30);
  txt('B  '+aw[0],x+46,y+16,15,live?aw[1]:ivory,'left',font,900,3);
  txt(live?'켜짐':'꺼짐',x+w-10,y+16,14,live?aw[1]:fog,'right',font,900,3);
  bar(x+46,y+33,w-110,5,p.hp/p.max,live?aw[1]:'#67b6d7');
  txt('초당 HP −3%',x+w-10,y+36,11,'#ffcf9f','right',font,700,2)}
}
// 오른쪽 아래: 조작 안내(아이콘)
function r11Help(){
 const items=[['Y','자동 공격 '+(autoAttack?'켬':'끔')],['O','환경 설정'],['Esc','일시정지']];let x=1588;
 for(let i=items.length-1;i>=0;i--){const [k,s]=items[i];c.font='800 13px '+font;const w=c.measureText(s).width;txt(s,x,882,13,'#d8e2ee','right',font,800,3);x-=w+6;const kw=k.length*8+12;panel(x-kw,872,kw,20,'#0b1422e0','#5d6e84',4);txt(k,x-kw/2,882,12,gold,'center',font,900,2);x-=kw+16}
}
// 시즈 상점(시즈 옆): 무기 · 갑옷 · 스킬 · 수리사 · 성벽 결계
const R11_GOODS=[['무기','sword'],['갑옷','armor'],['스킬','book'],['수리사','worker'],['성벽 결계','shield']];
function r11ShopPanel(){
 const x=clamp(919+O9-cam.x,874,1255),y=clamp(290+O9-cam.y,150,420),W=300,H=250;
 panel(x,y,W,H,'#071523f2','#bb965a',9);
 r11Ico('crest',x+22,y+21,18);txt('시즈 상점',x+36,y+21,17,gold,'left',font,900,3);txt('1~5 구매',x+W-12,y+21,13,fog,'right');
 for(let i=0;i<5;i++){
  const z=y+42+i*36,fee=r11Price(i),lvl=r11ShopLv(i),hot=btn(x+8,z,W-16,32,()=>r11Buy(i));if(hot)shopIndex=i;
  if(shopIndex===i)rect(x+9,z,W-18,32,'#294055');
  r11Ico(R11_GOODS[i][1],x+24,z+16,18);txt((i+1)+'  '+R11_GOODS[i][0]+'  Lv '+lvl,x+38,z+16,14,ivory,'left',font,800,2);
  if(fee)r11Gold(fee,x+W-14,z+16,14,'right',false);else txt('최대',x+W-14,z+16,14,fog,'right')
 }
 const tip=['무기 외형·공격력: '+(weapon102[role][Math.min(4,m.gearLevel+1)]||'최고'),'갑옷 외형·받는 피해 감소: '+r11ArmorName(r11ArmLv()+1),'기술 위력 증가',m.builders<4?'수리사 고용':'수리 속도와 양 증가','네 벽 보호막'][shopIndex]||'';
 txt('Enter 구매  ·  '+tip,x+W/2,y+H-17,12,'#aadfd8','center',font,700,2)
}
