// ---- H3 H4 강화 제단: [? 설명서] + 첫 방문 안내, 노드 8개 아이콘, 마우스 올리면 설명, Lv 5 → Lv 100
// memory.r11lv = 진짜 제단 Lv(0~100). memory.lv 는 게임 코드가 읽는 '효과 단계'(정수)로 r11lv 에서 계산.
// Lv 5까지는 예전과 똑같고, 그 뒤로는 효과가 천천히(체감) 늘어남. 단계 문: Ⅰ 1~10 · Ⅱ 11~25 · Ⅲ 26~50 · Ⅳ 51~100
const R11_ALT_MAX=100;
function r11AltarEff(i,L){
 if(L<=5)return L;const k=L-5;
 return 5+Math.floor([k/10,k/4,k*.75,k/12,k*.6,k/5,k/8,k][i])
}
// 예전 저장도 그대로: r11lv 가 없으면 지금 lv(0~5)를 진짜 Lv 로 옮김. (불러오기마다 원래 enrich 뒤에 실행)
function enrich(a){
 enrich_r10(a);
 if(!Array.isArray(a.r11lv))a.r11lv=a.lv.slice();
 const open=[...(a.open||[]),...(a.fort||[])];
 a.r11lv=Array.from({length:8},(_,i)=>Math.max(open[i]?1:0,Math.min(100,Math.floor(+a.r11lv[i]||0))));
 for(let i=0;i<8;i++)a.lv[i]=r11AltarEff(i,a.r11lv[i]);
 return a
}
function r11AltLv(i){return memory.r11lv?.[i]|0}
function r11AltCost(L){return L<5?65*(L+1)**2:Math.round(1625*Math.pow((L+1)/5,1.25)/5)*5}
const R11_ALT_TIER=[[1,10,'Ⅰ 견습','#d0a070'],[11,25,'Ⅱ 숙련','#cfe0f0'],[26,50,'Ⅲ 전문','#ffd86b'],[51,100,'Ⅳ 전설','#8CF8FF']];
function r11AltTier(L){for(let t=R11_ALT_TIER.length-1;t>=0;t--)if(L>=R11_ALT_TIER[t][0])return t;return 0}
// 다음 Lv 을 올리려면: 부모 노드 Lv(없으면 최고 기록 웨이브)
function r11AltGate(i){
 const L=r11AltLv(i),n=L+1,par=parents[i];
 if(L>=R11_ALT_MAX)return {ok:false,txt:'최고 단계'};
 const need=n<=1?1:n<=10?1:n<=25?10:n<=50?25:50;
 if(par>=0){if(r11AltLv(par)<need)return {ok:false,txt:tree[par]+' Lv '+need+' 필요'}}
 else{const wv=n<=10?0:n<=25?10:n<=50?30:60;if((memory.bestWave||0)<wv)return {ok:false,txt:'최고 기록 '+wv+'파 필요'}}
 return {ok:true,txt:''}
}
// 효과 숫자(현재 Lv 기준)
function r11AltVal(i,L){
 const e=r11AltarEff(i,L);
 return [e?'유물 +'+Math.max(0,e-1)+'단계':'잠김',e+'개씩','+'+(90*e).toLocaleString('ko-KR'),'−'+(e*2/60).toFixed(2)+'초','+'+2*e+'/초',(e*12/60).toFixed(1)+'초',(e*18/60).toFixed(1)+'초',e?'골드 +'+L+'%':'잠김'][i]
}
const R11_ALT_NAME=['첫 유물 강화','시작 룬','시즈 최대 체력','수비대 쏘는 간격','벽 자동 회복','적 얼리기','각성 보호','밤의 공성 골드'];
const R11_ALT_ICON=['relic','vault','ward','tower','autofix','icewall','trait','night'];
const R11_ALT_WHY=['첫 방어 준비','기술 진화 가속','붕괴 후 생존','적 진입 늦추기','장기 수성','공성추 저지','각성 진입 보호','고난도 골드 보상'];
const R11_ALT_TIP=[
 '새 게임을 시작할 때 고른 유물을 처음부터 더 높은 단계로 들고 시작해요. Lv 1 에 시작 유물 해금.',
 '새 게임 시작 때 화염·빙결·번개 룬을 각각 받아요. 자동 배치 [N]을 켜 두면 바로 배치돼요.',
 '가운데 시즈의 최대 체력이 늘어나요. 시즈가 무너지면 게임이 끝나는, 가장 기본 보호예요.',
 '성벽 위 서리 수비대가 더 자주 쏴요. Lv 1 에 수비대 해금.',
 '네 벽이 1초마다 저절로 회복돼요. 수리사와 함께면 벽이 잘 안 무너져요.',
 '성벽에 닿은 적이 얼어붙어 느려져요. 공성추·돌진수를 막는 데 좋아요.',
 '각성(B)을 켤 때 잠깐 무적 + 기술 하나를 바로 써요. Lv 1 에 금빛 염색 해금.',
 '고난도 「밤의 공성」 모드를 열어요. 적이 더 세고 많지만, Lv 마다 골드 +1%.'
];
function goldMult104(){return goldMult104_r10()*(m&&m.hard?1+.01*r11AltLv(7):1)}

function upgrade10(i){
 const L=r11AltLv(i),cost=r11AltCost(L),g=r11AltGate(i);
 if(!g.ok){notice=g.txt;play9('ui',.5,1);return}
 if(memory.shards<cost){notice='골드가 '+(cost-memory.shards).toLocaleString('ko-KR')+' 더 필요해요';play9('ui',.5,1);return}
 memory.shards-=cost;memory.r11lv[i]=L+1;memory.lv[i]=r11AltarEff(i,L+1);
 if(i<3)memory.open[i]=true;else memory.fort[i-3]=true;
 const t0=r11AltTier(L),t1=r11AltTier(L+1);
 notice=tree[i]+' Lv '+(L+1)+'   ·   '+R11_ALT_NAME[i]+' '+r11AltVal(i,L+1)+(L>0&&t1>t0?'   ·   '+R11_ALT_TIER[t1][2]+' 단계!':'');
 r11.altPop={i,t:clock,big:L>0&&t1>t0};
 persist();play9('level');if(t1>t0&&L>0)r11Sfx('levelup',.8);
 if(previous10){previous10=cards106[role]=saved10();previous10.scrap=memory.shards;try{const data=JSON.stringify(previous10);localStorage.setItem(save10,JSON.stringify({data,checksum:checksum10(data)}))}catch{saved=false}}
}

// 노드 아이콘(도트)
R11_ICON_N.relic=16;R11_ICONS.relic=a=>{a.ring(8,9,3.6,5.4,r11Grad('#ffe680','#b07018',4,14));a.poly([8,1,10.5,4,8,6.5,5.5,4],r11Grad('#ff9ad0','#b0306a',1,7));a.dot(7,3,'#ffffff',1)};
R11_ICON_N.vault=16;R11_ICONS.vault=a=>{a.rect(2,6,12,9,r11Grad('#8a5a2a','#4a2a10',6,15));a.rect(2,4,12,3,r11Grad('#b07a3a','#6a4018',4,7));a.rect(2,9,12,1.2,'#d8b050');a.rect(7,8,2,4,'#d8b050');a.star(8,12,2.6,1.1,4,0,'#7ef9ff',1);a.dot(4,5,'#e8c070')};
R11_ICON_N.ward=16;R11_ICONS.ward=a=>{a.poly([8,1,14,3,13,10,8,15,3,10,2,3],r11Grad('#7ec8ff','#1d4a9a',1,15));a.poly([8,3,12,4.5,11.4,9.5,8,13,4.6,9.5,4,4.5],r11Grad('#2a5ab8','#122a5a',3,13));a.star(8,8,3.2,1.3,5,-Math.PI/2,'#ffd66b',1)};
R11_ICON_N.tower=16;R11_ICONS.tower=a=>{a.rect(4,6,8,9,r11Grad('#b8c8d8','#5a6a80',6,15));for(const x of [4,7,10])a.rect(x,3,2,3,'#c8d8e8');a.rect(7,9,2,3,'#1a2a3a');a.seg(1,4,7,9,1.2,'#e8f4ff');a.poly([13,1,15,3,12,4],'#9ff6ff',1);a.seg(7,9,13,2,1,'#9ff6ff',1)};
R11_ICON_N.autofix=16;R11_ICONS.autofix=a=>{a.star(9,9,6.2,4.4,8,0,r11Grad('#c8d0dc','#5a6474',3,15));a.circ(9,9,2.4,'#2a3240');a.seg(2,14,7,9,2,'#8a5a32');a.poly([4,4,8,4,9,7,7,8,4,6],r11Grad('#ffe9a8','#a87828',4,8))};
R11_ICON_N.icewall=16;R11_ICONS.icewall=a=>{a.rect(1,7,14,8,r11Grad('#cfe8ff','#5a86b8',7,15));for(const x of [1,5,9,13])a.rect(x,4,3,3,'#e0f0ff');a.rect(1,11,14,1,'#4a6a98');a.poly([4,15,5,11,6,15],'#ffffff',1);a.poly([10,15,11,12,12,15],'#ffffff',1);a.star(12,3,2.4,1,6,0,'#9ff6ff',1)};
R11_ICON_N.trait=16;R11_ICONS.trait=a=>{a.star(8,8,7,3.2,5,-Math.PI/2,r11Grad('#fff3a0','#d08a18',1,15));a.star(8,8.4,3.4,1.6,5,-Math.PI/2,'#ffffff',1)};
R11_ICON_N.night=16;R11_ICONS.night=a=>{a.circ(7,7,6,r11Grad('#e8e0ff','#7a6ab8',1,13));a.circ(10,5,5,'#0a0a18');a.circ(11,12,2.6,'#efe6d6');a.rect(9.6,13.6,2.8,2,'#efe6d6');a.dot(10,12,'#c82a3a',1);a.dot(12,12,'#c82a3a',1);a.dot(3,13,'#ffffff',1);a.dot(14,2,'#ffffff',1)};
R11_ICON_N.help=16;R11_ICONS.help=a=>{a.circ(8,8,7,r11Grad('#ffe9a8','#b07a28',1,15));a.circ(8,8,5.6,'#2a1a08');a.ring(8,6.2,1.6,3,'#ffe9a8',0,Math.PI*1.1,Math.PI*2.4);a.rect(7.4,8,1.4,2.4,'#ffe9a8');a.rect(7.4,11.2,1.4,1.4,'#ffe9a8')};

// ---- 그리기
function forgeTen(){
 c.drawImage(runeLayer,0,0,1600,900);
 r11Ico('anvil',78,82,40);txt('강화 제단',104,82,39,ivory,'left',serif);
 r11Btn(330,58,150,46,{icon:'help',label:'설명서  (/)',fn:()=>{r11.altarHelp=1}});
 r11Gold(memory.shards,1520,86,24,'right',false);
 let X=i=>78+i%4*368,Y=i=>149+Math.floor(i/4)*249;
 for(let i=0;i<8;i++)if(parents[i]>=0){let j=parents[i],y=Y(i);if(j===6)line([X(j)+330,y+94,X(i),y+94],gold,2);else if(i===3)line([X(0)+165,149,X(0)+165,124,X(3)+165,124,X(3)+165,149],gold,2);else line([X(j)+165,336,X(j)+165,361+i*2,X(i)+165,361+i*2,X(i)+165,y],gold,2)}
 let tip=-1;
 for(let i=0;i<8;i++){
  const x=X(i),y=Y(i),L=r11AltLv(i),gate=r11AltGate(i),cost=r11AltCost(L),max=L>=R11_ALT_MAX,can=gate.ok&&memory.shards>=cost;
  const hot=btn(x,y,330,187,()=>upgrade10(i)),t=r11AltTier(L),tc=R11_ALT_TIER[t][3],locked=!L&&!gate.ok;
  if(hot)tip=i;
  panel(x,y,330,187,hot?'#193147':'#081829f0',locked?'#435368':L?tc:'#637f93',11);
  const pop=r11.altPop&&r11.altPop.i===i?Math.max(0,1-(clock-r11.altPop.t)/.6):0;
  if(pop>0){c.save();c.globalAlpha=pop;glow(x+165,y+94,180,r11.altPop.big?'#8CF8FF':gold,.5);c.restore()}
  r11Ico(R11_ALT_ICON[i],x+36,y+36,40,locked?.5:1);
  txt(tree[i],x+62,y+30,21,locked?fog:ivory,'left',font,800,0);
  txt(L?R11_ALT_TIER[t][2]:'잠김',x+62,y+52,12,L?tc:fog,'left',font,800,0);
  txt('Lv '+L,x+310,y+30,18,L?gold:fog,'right',font,900,0);txt('/ '+R11_ALT_MAX,x+310,y+50,11,fog,'right');
  // 100칸 진행 막대(단계 색)
  const bx=x+20,bw=290,by=y+66;rect(bx,by,bw,6,'#02060e');
  for(const [a,b,,col] of R11_ALT_TIER){const f=Math.max(0,Math.min(L,b)-(a-1));if(f>0)rect(bx+bw*(a-1)/100,by,bw*f/100,6,col)}
  for(const q of [10,25,50])rect(bx+bw*q/100,by-2,1,10,'#ffffff55');
  txt(R11_ALT_NAME[i]+'  '+r11AltVal(i,L)+(max?'  ·  최고':'  →  '+r11AltVal(i,L+1)),x+20,y+96,15,'#86e2ef','left',font,800,0);
  if(max)txt('최고 단계 달성',x+20,y+128,16,gold,'left');
  else if(!gate.ok){r11Ico('lock',x+29,y+128,16);txt(gate.txt,x+42,y+128,15,'#ffb0a6','left',font,800,0)}
  else{txt(L?'다음 Lv':'해금',x+20,y+128,15,can?ivory:fog,'left',font,800,0);r11Gold(cost,x+90,y+128,16,'left',false)}
  txt(R11_ALT_WHY[i],x+20,y+160,16,ivory,'left');
  if(can&&!max){c.save();c.globalAlpha=.35+.25*Math.sin(clock*4+i);c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(x+3,y+3,324,181);c.restore()}
 }
 r11Btn(78,623,335,53,{icon:'relic',label:'유물   '+(memory.open[0]?artifacts[memory.relic][0]:'잠김'),fn:()=>equip(0,1),dim:!memory.open[0]});
 r11Btn(445,623,335,53,{icon:'vault',label:'시작 룬   '+(memory.open[1]?elems[memory.rune]:'잠김'),fn:()=>equip(1,1),dim:!memory.open[1]});
 r11Btn(813,623,335,53,{icon:'trait',label:'광채 염색   '+(!memory.lv[6]?'특성 필요':memory.dye?'금빛':'기본'),fn:()=>{if(memory.lv[6]){memory.dye=!memory.dye;persist()}},dim:!memory.lv[6]});
 r11Btn(1181,623,330,53,{icon:'night',label:'밤의 공성   '+(!memory.lv[7]?'잠김':memory.hard?'켬':'끔'),fn:()=>{if(memory.lv[7]){memory.hard=!memory.hard;persist()}},dim:!memory.lv[7],glow:!!(memory.lv[7]&&memory.hard)});
 button(78,758,195,61,'기록 초기화',resetData);
 button(286,758,235,61,'성장 기록 내보내기',backup);button(534,758,235,61,'이전 기록 가져오기',restore);button(888,758,285,61,'돌아가기',home);button(1200,758,310,61,'새 게임',new10,true);txt(notice,80,711,16,gold,'left');
 if(tip>=0&&!r11.altarHelp)r11AltTip(tip);
 const mem=r11Mem();if(!mem.altarSeen){mem.altarSeen=1;r11.altarHelp=1;if(!holdSave)persist()}
 if(r11.altarHelp)r11AltHelp()
}
// 마우스 올린 카드 설명
function r11AltTip(i){
 const L=r11AltLv(i),s1=R11_ALT_TIP[i],s2='지금 '+r11AltVal(i,L)+(L<R11_ALT_MAX?'   →   다음 '+r11AltVal(i,L+1):'')+'   ·   단계 문: Lv 11 · 26 · 51 에서 '+(parents[i]>=0?tree[parents[i]]+' Lv 10 · 25 · 50':'최고 기록 10 · 30 · 60파')+' 필요';
 c.font='700 15px '+font;const w=Math.min(1180,Math.max(c.measureText(s1).width,c.measureText(s2).width)+44);
 let x=Math.max(20,Math.min(1580-w,mouse.x+18)),y=mouse.y+22;if(y+74>890)y=mouse.y-96;
 panel(x,y,w,74,'#050e1bf6',gold,8);r11Ico(R11_ALT_ICON[i],x+22,y+20,20);
 txt(tree[i],x+38,y+20,15,gold,'left',font,900,0);txt(s1,x+120,y+20,14,ivory,'left',font,700,0);txt(s2,x+16,y+52,13,'#9fd8e8','left',font,700,0)
}
// 설명서(처음 들어오면 한 번 자동으로)
function r11AltHelp(){
 targets.length=0;
 c.save();rect(0,0,1600,900,'#02060ed8');
 const x=230,y=70,W=1140,H=760;panel(x,y,W,H,'#071322fa','#d8b070',16);
 r11Ico('help',x+46,y+46,36);txt('강화 제단 설명서',x+74,y+46,30,ivory,'left',serif,900,0);
 txt('게임이 끝나도 남는 골드로, 다음 판을 더 강하게 시작하는 「영구 성장」 장소예요.',x+40,y+96,17,'#d8e4f2','left',font,700,0);
 for(let i=0;i<8;i++){
  const yy=y+140+i*54;r11Ico(R11_ALT_ICON[i],x+60,yy,34);
  txt(tree[i],x+90,yy-9,18,gold,'left',font,900,0);txt(R11_ALT_NAME[i],x+90,yy+13,12,'#86e2ef','left',font,800,0);
  txt(R11_ALT_TIP[i],x+250,yy,14,ivory,'left',font,700,0)
 }
 const ty=y+140+8*54+6;
 txt('해금 트리',x+40,ty,18,gold,'left',serif,900,0);
 txt('선으로 이어진 아래 노드는 위 노드가 Lv 1 이상이어야 열려요.   Lv 11 · 26 · 51 로 가려면 위 노드가 Lv 10 · 25 · 50 (맨 위 노드는 최고 기록 10 · 30 · 60파) 이어야 해요.',x+40,ty+28,14,'#d8e4f2','left',font,700,0);
 let tx=x+40;for(const [a,b,n,col] of R11_ALT_TIER){panel(tx,ty+46,250,30,'#0b1626',col,6);txt(n+'   Lv '+a+'~'+b,tx+125,ty+61,14,col,'center',font,900,0);tx+=266}
 r11Btn(x+W/2-110,y+H-62,220,46,{icon:'up',label:'알겠어요  (Enter)',on:true,fn:()=>{r11.altarHelp=0}});
 c.restore()
}
r11Hooks.key.unshift(code=>{
 if(mode!=='forge')return false;
 if(r11.altarHelp&&(code==='Escape'||code==='Enter'||code==='Space'||code==='NumpadEnter')){r11.altarHelp=0;return true}
 if(code==='Slash'||code==='KeyI'){r11.altarHelp=1;return true}
 return false
});
