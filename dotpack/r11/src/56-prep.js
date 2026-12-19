// ---- H5 H6 H7 H18 H30 H34 H36 수성준비 화면
// 01 성벽과 시설: 벽 이름(북벽 백호문 등)·재질 아이콘·체력, 수리/강화/시즈/수리사 버튼에 아이콘+금화,
//    '네 벽 일괄 수리 · 2배 비용' / '네 벽 일괄 강화 · 2배 비용' 두 버튼 항상 표시
// 02 룬 배치: '자동 배치 [N]' 켜고 끄는 버튼(켜지면 빛 테두리 + 도는 다이아 불빛, 새 룬도 알아서 배치)
// 위 막대: '캐릭터 선택' 버튼, '자동 출전' 켜지면 빛 테두리 / 아래: 무기·갑옷 따로 구매·강화

// 재질 아이콘: 1 목책 · 2 석벽 · 3 철벽 · 4 룬벽
R11_ICON_N.w1=16;R11_ICONS.w1=a=>{for(const x of [1,5,9,13]){a.rect(x,4,3,11,r11Grad('#c89058','#6a3e1c',4,15));a.poly([x,4,x+1.5,1,x+3,4],'#d8a468')}a.rect(0,8,16,1.5,'#4a2a10');a.rect(0,12,16,1.5,'#4a2a10')};
R11_ICON_N.w2=16;R11_ICONS.w2=a=>{a.rect(1,6,14,9,r11Grad('#cfc6b4','#6e6454',6,15));for(const x of [1,5,9,13])a.rect(x,3,3,3,'#c0b6a2');a.rect(1,10,14,1,'#5a5040');a.rect(5,6,1,4,'#5a5040');a.rect(10,11,1,4,'#5a5040');a.dot(3,13,'#5f8a3a');a.dot(4,14,'#5f8a3a')};
R11_ICON_N.w3=16;R11_ICONS.w3=a=>{a.rect(1,9,14,6,r11Grad('#a8a49c','#5a5650',9,15));a.rect(1,5,14,5,r11Grad('#9fb2c8','#3c4a5e',5,10));for(const x of [2,6,10,14])a.poly([x-1,5,x,1.5,x+1,5],'#c8d6e6');for(const x of [3,8,13])a.dot(x,7,'#eef4ff');a.rect(1,10,14,1,'#2a3240')};
R11_ICON_N.w4=16;R11_ICONS.w4=a=>{a.rect(1,6,14,9,r11Grad('#5a5f8a','#23264a',6,15));for(const x of [1,5,9,13])a.rect(x,3,3,3,'#6a70a0');a.rect(1,9,14,1.5,'#7ef9ff',1);a.dot(4,12,'#c8fbff',1);a.dot(8,12,'#c8fbff',1);a.dot(12,12,'#c8fbff',1);a.poly([8,0,9.5,2.5,8,4.5,6.5,2.5],'#9ff6ff',1)};
R11_ICON_N.rubble=16;R11_ICONS.rubble=a=>{a.poly([1,15,3,10,6,12,8,8,11,11,14,9,15,15],r11Grad('#8a8070','#4a4234',8,15));a.rect(4,6,2,2,'#7a7060');a.rect(10,5,2,2,'#7a7060')};
function r11WallIcon(w){return !w.hp?'rubble':'w'+Math.max(1,Math.min(4,w.tier||1))}

// 금화 + 숫자 묶음 폭(그리지 않고 재기)
function r11GoldW(v,size){const s=typeof v==='number'?v.toLocaleString('ko-KR'):String(v),g=r11GoldTile(s,size);return g.adv/1.2+Math.round(size*1.15)+4}
// 아이콘·단축키·금화가 들어간 버튼. o={key,icon,label,sub,fee,on,fn,glow}
function r11Btn(x,y,w,h,o){
 const hot=btn(x,y,w,h,o.fn),on=!!o.on;
 panel(x,y,w,h,on?shade(y,h,hot?'#fff6ce':'#f5da99','#bc8e53'):hot?'#233849':'#0c1d2d',on?ivory:hot?'#c8b080':'#7d6d52',8);
 let tx=x+9;
 if(o.key){const kw=Math.max(22,o.key.length*8+10);rect(tx,y+h/2-11,kw,22,on?'#6a4518':'#06101c');c.strokeStyle=on?'#8a5c22':'#4a5a6e';c.lineWidth=1;c.strokeRect(tx+.5,y+h/2-10.5,kw-1,21);
  txt(o.key,tx+kw/2,y+h/2,12,on?'#ffe7b0':'#9db8cd','center',font,900,0);tx+=kw+7}
 if(o.icon){r11Ico(o.icon,tx+12,y+h/2,24);tx+=29}
 const fw=o.fee>0?r11GoldW(o.fee,15)+8:0,lc=on?'#201711':o.dim?'#8b98aa':ivory;
 if(o.sub){fitLeft(o.label,tx,y+h/2-9,15,x+w-tx-fw-6,lc);fitLeft(o.sub,tx,y+h/2+11,12,x+w-tx-fw-6,on?'#5a3a16':'#9fb4c4')}
 else fitLeft(o.label,tx,y+h/2,15,x+w-tx-fw-6,lc);
 if(fw)r11Gold(o.fee,x+w-9,y+h/2,15,'right',false);
 if(o.glow)r11Glow(x,y,w,h,AUTO104);
 return hot
}
function fitLeft(s,x,y,size,w,col){c.font='800 '+size+'px '+font;const k=Math.min(1,w/Math.max(1,c.measureText(s).width));txt(s,x,y,Math.max(9,Math.floor(size*k)),col,'left',font,800,0)}

// ---- 네 벽 일괄 수리 / 일괄 강화(따로) · 2배 비용
function r11BillRepair(){let s=0,n=0;for(const w of m.walls)if(w.hp<w.max){s+=repairFee104(w);n++}return {fee:2*s,n}}
function r11BillUp(){let s=0,n=0;for(const w of m.walls)if(w.hp>0&&w.level<300){s+=upgradeFee104(w,Math.min(testSpeed,300-w.level));n++}return {fee:2*s,n}}
function r11BatchRepair(){
 const {fee,n}=r11BillRepair();
 if(!n){m.note='네 벽 모두 체력 100%예요';return}
 if(m.scrap<fee){m.note='골드가 '+(fee-m.scrap)+' 더 필요해요';return}
 m.scrap-=fee;m.spent=(m.spent||0)+fee;for(const w of m.walls)if(w.hp<w.max)fixWall104(w,false,0);
 m.note='네 벽 일괄 수리 +25%   ·   −'+fee+' 골드';play9('build',1.05,4);store10()
}
function r11BatchUp(){
 const {fee,n}=r11BillUp();
 if(!n){m.note=m.walls.some(w=>!w.hp)?'무너진 벽은 먼저 다시 지어야 해요':'네 벽 모두 최고 단계';return}
 if(m.scrap<fee){m.note='골드가 '+(fee-m.scrap)+' 더 필요해요';return}
 m.scrap-=fee;m.spent=(m.spent||0)+fee;for(const w of m.walls)if(w.hp>0&&w.level<300)fixWall104(w,true,Math.min(testSpeed,300-w.level));
 m.note='네 벽 일괄 강화   ·   −'+fee+' 골드';play9('build',1.1,4);store10()
}

// ---- 자동 배치 [N]: 켜 두면 새 룬이 생길 때마다 알아서 배치·합성
function r11AutoRune(){return !!r11Mem().autoRune}
function r11ToggleAutoRune(){
 const mem=r11Mem();mem.autoRune=!mem.autoRune;if(!holdSave)persist();
 if(mem.autoRune){m.preview=null;r11RunAutoRune(true)}
 const s='룬 자동 배치 '+(mem.autoRune?'켬':'끔');if(mode==='prep')m.note=s;else alert9(s,50);play9('ui',.7,1)
}
function r11RunAutoRune(force){
 if(!m||!m.board||!m.bag)return;
 if(!force&&!(m.bag[0]+m.bag[1]+m.bag[2]))return;
 const v=runePlan();if(!(v.placed+v.merged))return;
 if(mode==='prep')m.undo10=[m.board.slice(),m.bag.slice(),m.high];
 m.high=v.high;m.board=v.board;m.bag=v.bag;m.preview=null;boardStats();
 if(mode==='prep'){m.note='자동 배치 완료   ·   Z 되돌리기';store10()}else alert9('룬 자동 배치  ·  '+v.placed+'칸 · 합성 '+v.merged,50);
 play9('rune',.7,2)
}
r11Hooks.tick.push(()=>{if(mode==='play'&&m.t%90===45&&r11AutoRune())r11RunAutoRune(false)});
r11Hooks.key.unshift(code=>{
 if(code==='KeyN'&&(mode==='prep'||mode==='play')){r11ToggleAutoRune();return true}
 if(mode!=='prep')return false;
 if(code==='KeyG'){if(r11BillRepair().n)r11BatchRepair();else r11BatchUp();return true}
 return false
});

// ---- 무기·갑옷: 수성준비에서도 따로 구매·강화
function r11PrepBuy(i){
 const fee=r11Price(i);
 if(!fee){m.note='최고 단계입니다';return}
 if(m.scrap<fee){m.note='골드가 '+(fee-m.scrap)+' 더 필요해요';return}
 m.scrap-=fee;
 if(i===0){
  m.gearLevel++;memory.tiers??=[0,0,0];memory.tiers[role]=Math.max(memory.tiers[role],m.gearLevel);updateTier102();boardStats();
  m.note='무기 Lv '+(m.gearLevel+1)+'   ·   '+weapon102[role][Math.min(4,m.gearLevel)]+'   ·   −'+fee+' 골드'
 }else{
  const before=r11ArmTier(r11ArmLv());m.r11arm=r11ArmLv()+1;p.max+=12;p.hp=p.max;const tier=r11ArmTier(m.r11arm);
  m.note=(tier>before?'갑옷 진화!  ':'갑옷 Lv '+m.r11arm+'  ·  ')+r11ArmorName(m.r11arm)+'   ·   −'+fee+' 골드';
  if(tier>before){r11Sfx('levelup',.9);r11Stat('armorTier',tier,true)}
 }
 m.tierUp=24;play9('level',1.1,4);store10()
}

// ---- 화면 그리기
function prep9(){runeHot=-1;
 c.drawImage(runeLayer,0,0,1600,900);embers();
 const k=accents[role];
 // 위 막대
 r11Ico('crest',52,61,22);txt('S I E G E    /    수 성 준 비',70,61,19,gold,'left',serif);
 txt(pad(m.wave)+' 웨이브   '+(m.willBoss?'· '+bossName101():'· '+'8방향 진입'),800,65,36,ivory,'center',serif);
 if(testSpeed>1||sandbox102)speedBadge102(420,43);
 r11Btn(1110,36,160,52,{icon:'user',label:'캐릭터 선택',fn:home});
 {const on=m.plan>0;r11Btn(1286,36,250,52,{icon:'clock',label:on?'자동 출전 켜짐   '+Math.ceil(m.plan/60)+'초':'자동 출전 꺼짐',fn:()=>m.plan=m.plan?0:2700,glow:on})}
 bar(64,116,1472,4,m.plan/2700,gold);
 {const n=m.allies108?.length||0;txt(n?'影  그림자 동료 '+n+'명  ('+m.allies108.map(a=>roles[a.role]).join(' · ')+')  함께 출전   ·   적 체력 +'+Math.round((r11ShadowPressure()-1)*100)+'%':'影  그림자 동료 없음   ·   다른 직업도 키우면 그 직업이 그림자로 함께 싸워요',70,137,15,n?'#b3edff':fog,'left',font,700,2)}
 {const N=r11AscN(),B=r11Bless();r11Label(N?'star':B[3],(N?'승천 '+N+'단   ·   ':'')+'오늘의 축복  '+B[0]+'  ·  '+B[1],1536,137,15,'#ffd36b','right',font,800,2)}
 for(let j=0;j<3;j++)panel(62+j*500,155,471,552,'#081524ef','#7c735e',13);
 for(let j=0;j<3;j++){txt(['01   성벽과 시설','02   룬 배치','03   전리품 한 장'][j],92+500*j,193,24,gold,'left',serif);txt(['↑ ↓  또는  1~4 로 성벽 선택','같은 색 3개 맞추면 성벽·수비대·스킬 진화','3개 중 1개 고르면 영구 능력 추가'][j],92+500*j,224,16,'#a7c6db','left')}
 r11Gold(m.scrap,509,193,19,'right',false);
 r11PrepWalls();
 // 02 룬 배치
 {const on=r11AutoRune(),x=846,y=164,w=168,h=38,hot=btn(x,y,w,h,r11ToggleAutoRune);
  panel(x,y,w,h,on?'#0f3340':hot?'#1e2d3f':'#0a1626',on?AUTO104:hot?'#8fb0c8':'#4a5a6e',8);
  r11Ico('gem',x+18,y+h/2,18);txt('자동 배치  [N]',x+w/2+10,y+h/2,15,on?'#c8fbff':k,'center',font,900,0);
  if(on)r11Glow(x,y,w,h,AUTO104,'켜짐')}
 for(let i=0;i<3;i++)txt(elems[i]+' ×'+m.bag[i],765+i*94,250,17,colors9[i]);
 for(let i=0;i<12;i++){
  const j=i%3,r=Math.floor(i/3),x=765+j*94,y=305+r*74+(r===3?13:0),v=(m.preview?.board||m.board)[i],kc=colors9[j];
  if(!j){txt(['성벽','수비대','병기','기술'][r],590,y-10,17,ivory,'left');txt(r===3?'Q W E R T F':line9[r],590,y+12,14,m.rows[r]?gold:fog,'left')}
  const hot=btn(x-42,y-34,84,68,()=>fitRune(i,!!keys.ShiftLeft||!!keys.ShiftRight||m.undo));
  if(hot)runeHot=i;panel(x-41,y-32,82,64,hot?'#324961':v?kc+'29':'#030c19',v?kc:'#32445a',8);
  if(m.locked[i])txt('잠금',x-22,y-20,11,gold);if(v){sigil([1,0,2][j],x-6,y,16);txt(v+'',x+26,y+17,14,kc)}
  else txt('+',x,y,24,'#61748a')
 }
 txt(runeHot<0?'세로  속성 강화    ·    대각선  일반기 가속':elems[runeHot%3]+'   /   '+['성벽이 맞으면 반격','수비대 사격 강화','투석 범위 증가','기술 위력 증가'][Math.floor(runeHot/3)]+'   ·   클릭 배치',798,600,17,runeHot<0?ivory:gold);
 txt('L 잠금  ·  Shift 클릭 회수  ·  Z 되돌리기',798,631,16,fog);txt(m.preview?'N으로 확정':m.seal?'보스 룬  ·  각성 범위 증가':'3개 합성   /   최대 4성',798,670,16,gold);
 // 03 전리품
 for(let j=0;j<3;j++)relicCard104(j);
 txt('← → 로 선택  ·  한 판 막으면 저장',1297,690,16,fog);
 // 아래: 무기 · 갑옷
 {const wf=r11Price(0),af=r11Price(1),wl=m.gearLevel+1,al=r11ArmLv();
  r11Btn(64,722,232,56,{icon:'sword',label:'무기 Lv '+wl,sub:weapon102[role][Math.min(4,m.gearLevel)],fee:wf,on:wf>0&&m.scrap>=wf,dim:!wf,fn:()=>r11PrepBuy(0)});
  r11Btn(306,722,232,56,{icon:'armor',label:'갑옷 Lv '+al,sub:r11ArmorName(al)+(al?'  ·  피해 −'+Math.round((1-1/(1+.012*al))*100)+'%':''),fee:af,on:af>0&&m.scrap>=af,dim:!af,fn:()=>r11PrepBuy(1)})}
 if(clock-lastToast<1.35)txt('저장됨',962,719,15,'#81ebcb');
 txt(m.note||'벽을 수리 · 강화하고, 빈칸에 룬을 놓으세요.',64,808,19,ivory,'left');
 r11Ico('warn',74,846,16);txt('돌발 예고   ·   '+m.eventList.map(v=>events9[v.id]).join('  ·  '),88,846,16,gold,'left');
 if(m.wave>1)button(805,756,259,65,'골드 받고 종료',()=>settleRun(true));
 button(1085,750,447,76,'선택 확정  ·  출전    [Space]',begin9,true)
}
// 01 성벽과 시설
function r11PrepWalls(){
 const sel=m.walls[m.sel];
 for(let i=0;i<4;i++){
  const y=238+i*54,a=m.walls[i],on=sel===a,hot=btn(86,y,423,48,()=>{m.sel=i;play9('ui',.5,1)}),f=a.hp/a.max,warn=a.hp>0&&f<=.3;
  panel(86,y,423,48,on?'#153748':hot?'#1e2d3f':warn?'#2a0c10':'#091320',on?'#93eeff':warn?'#c8464a':'#304152',6);
  r11Ico(r11WallIcon(a),110,y+24,30);
  txt('['+(i+1)+']  '+r11WallName(i),132,y+15,17,on?'#abf6ff':ivory,'left',font,800,0);
  txt(!a.hp?'붕괴':f<=.3?'⚠ 위기':f<.7?'손상':'튼튼',494,y+15,14,!a.hp||f<=.3?'#ff7a6a':f<.7?'#ffd27a':'#8dffc0','right',font,900,0);
  bar(132,y+32,112,6,f,hpTint(a));
  txt('Lv '+a.level+'  ·  '+mats108[a.hp?a.grade108:0]+(guards104(a)?'  ·  수비대':''),254,y+35,13,'#9fb4c4','left');
  txt(a.hp+' / '+a.max,494,y+35,12,fog,'right')
 }
 const sw=sel,rf=sw.hp>=sw.max?0:repairFee104(sw),st=Math.min(testSpeed,300-sw.level),uf=st&&sw.hp?upgradeFee104(sw,st):0;
 r11Ico(r11WallIcon(sw),100,466,16);txt('선택한 벽   ·   '+r11WallName(m.sel),114,466,16,gold,'left');
 r11Btn(88,480,206,46,{key:'Enter',icon:'hammer',label:rf?(sw.hp?'수리 +25%':'다시 짓기 +25%'):'수리 필요 없음',fee:rf,on:!!rf&&m.scrap>=rf,dim:!rf,fn:()=>prepRepair104(m.sel)});
 r11Btn(302,480,206,46,{key:'U',icon:'up',label:uf?'강화  Lv '+(sw.level+st):sw.hp?'최고 단계':'먼저 다시 짓기',fee:uf,on:!!uf&&m.scrap>=uf,dim:!uf,fn:()=>prepUpgrade104(m.sel)});
 const hf=m.heart.hp<m.heart.max?castleFee104():0,bf=price102(2);
 r11Ico('crest',100,544,16);txt('시즈  '+m.heart.hp+' / '+m.heart.max,114,544,15,gold,'left');
 r11Ico('worker',314,544,16);txt('수리사 '+m.builders+'명  ·  Lv '+m.crewLv,328,544,15,gold,'left');
 r11Btn(88,558,206,46,{key:'C',icon:'crest',label:hf?'시즈 수리 +30%':'시즈 멀쩡함',fee:hf,on:!!hf&&m.scrap>=hf,dim:!hf,fn:()=>castleRepair104(true)});
 r11Btn(302,558,206,46,{key:'H',icon:'worker',label:bf?(m.builders<4?'수리사 고용':'수리사 훈련'):'수리사 최대',fee:bf,on:!!bf&&m.scrap>=bf,dim:!bf,fn:()=>hire104(true)});
 // 일괄 수리 / 일괄 강화 (항상 둘 다)
 const R=r11BillRepair(),U=r11BillUp(),gRep=R.n>0;
 r11Btn(88,618,206,72,{key:gRep?'G':'',icon:'hammer',label:'네 벽 일괄 수리',sub:R.n?'2배 비용  ·  +25%씩':'모두 100%',fee:R.fee,on:R.n>0&&m.scrap>=R.fee,dim:!R.n,fn:r11BatchRepair});
 r11Btn(302,618,206,72,{key:gRep?'':'G',icon:'up',label:'네 벽 일괄 강화',sub:U.n?'2배 비용  ·  Lv +'+Math.min(testSpeed,300):'최고 단계',fee:U.fee,on:U.n>0&&m.scrap>=U.fee,dim:!U.n,fn:r11BatchUp})
}
