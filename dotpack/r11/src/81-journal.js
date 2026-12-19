// ---- V6·V7 모험 수첩 [J]: 업적 · 출석 · 의뢰 · 승천 · 각인 · 캠페인
//  타이틀 · 수성준비 · 일시정지 · 결과 화면에서 열림(전투 중 J = 일시정지 + 수첩). 하루 첫 접속 선물 팝업, 알림 토스트.
var r11J={open:0,tab:0,pop:null,welcomed:0};
const R11_JTABS=[['trophy','업적'],['calendar','출석'],['scroll','의뢰'],['star','승천'],['gem','각인'],['flag','캠페인']];
function r11JOk(){return (mode==='title'||mode==='prep'||mode==='pause'||mode==='over')&&!sandbox102&&!(typeof trial10!=='undefined'&&trial10.active)&&!modal102}
function r11JToggle(tab){
 if(r11J.open&&(tab==null||tab===r11J.tab)){r11J.open=0;try{play9('ui',.5,1)}catch(z){}return}
 if(mode==='play'&&!sandbox102)pause();
 if(!r11JOk())return;
 r11J.open=1;if(tab!=null)r11J.tab=tab;r11Recalc();try{play9('ui',.6,1)}catch(z){}
}
function r11JNew(){const q=r11DQToday();return r11AchNew()+(q.list.filter(o=>o.done).length&&!r11Meta().seen.dq?1:0)}
// 지금 쓸 수 있는 골드(판 중이면 이번 판, 아니면 은행)
function r11HaveGold(){return r11RunOn()?m.scrap:(memory.shards||0)}
function r11SpendGold(n){
 if(r11RunOn()){if(m.scrap<n)return false;m.scrap-=n;return true}
 try{refresh()}catch(z){}if((memory.shards||0)<n)return false;memory.shards-=n;persist();return true
}

// ---- 알림(왼쪽에서 밀려 나왔다 사라짐)
const r11Toasts=[];
function r11Toast(ic,title,sub,col='#ffd36b',big=0){r11Toasts.push({ic,title,sub,col,big,t0:null});if(r11Toasts.length>12)r11Toasts.splice(3,1)}
var r11TLast=0;
function r11ToastDraw(){
 const dt=Math.max(0,Math.min(.25,clock-(r11TLast||clock)));r11TLast=clock;
 // 수첩·선물 창이 열려 있으면 알림은 멈춰 두었다가 닫힌 뒤에 보여 줌
 if(r11J.open||r11J.pop||r11J.chest){for(const T of r11Toasts)if(T.t0!=null)T.t0+=dt;return}
 for(let i=r11Toasts.length-1;i>=0;i--){const T=r11Toasts[i];if(T.t0!=null&&clock-T.t0>(T.big?4.4:3.4))r11Toasts.splice(i,1)}
 // 전투·일시정지·결과 화면은 왼쪽, 타이틀·수성준비는 위 가운데(패널을 덜 가리게)
 const top=mode==='title'||mode==='prep',N=top?2:3,w=380,h=54;
 for(let k=0;k<Math.min(N,r11Toasts.length);k++){
  const T=r11Toasts[k];if(T.t0==null)T.t0=clock;
  const age=clock-T.t0,life=T.big?4.4:3.4,u=Math.min(1,age/.22),fade=Math.max(0,Math.min(1,(life-age)/.4));
  const x=top?610:14-(1-u)*(1-u)*380,y=top?108+k*62-(1-u)*(1-u)*60:186+k*62;
  c.save();c.globalAlpha=fade*(top?u:1);
  panel(x,y,w,h,'#07121ff2',T.col,9);if(T.big)r11Glow(x,y,w,h,T.col);
  r11Ico(T.ic,x+28,y+h/2,30);
  r11FitTxt(T.title,x+52,y+18,16,'#fff4d6',w-62,900);r11FitTxt(T.sub||'',x+52,y+38,13,T.col,w-62,800);
  c.restore()
 }
}
// 왼쪽 정렬 한 줄 맞춤(넘치면 줄임)
function r11FitL(s,x,y,size,col,maxW,b=800){c.font=b+' '+size+'px '+font;const k=Math.min(1,maxW/Math.max(1,c.measureText(s).width));txt(s,x,y,Math.max(9,Math.floor(size*k)),col,'left',font,b,0)}

// ---- 수첩 열기 버튼(타이틀 · 수성준비 · 일시정지)
function r11JBtn(x,y,w,h){
 const n=r11JNew();
 r11Btn(x,y,w,h,{key:'J',icon:'book',label:'모험 수첩',fn:()=>r11JToggle()});
 if(n>0){const bx=x+w-6,by=y+6;c.fillStyle='#e8263a';c.beginPath();c.arc(bx,by,10,0,Math.PI*2);c.fill();txt(n>9?'9+':''+n,bx,by,11,'#ffffff','center',font,900,0)}
}

// ---- 하루 첫 접속 선물(출석 + 방치 보상 + 오늘의 의뢰·축복)
function r11PopDraw(){
 targets.length=0;rect(0,0,1600,900,'#020812d0');
 const P=r11J.pop,X=500,Y=170,W=600,H=560;panel(X,Y,W,H,'#07111ef8','#e0b866',18);r11Glow(X,Y,W,H,'#ffd36b');
 r11Ico('calendar',800,Y+56,52);txt('오늘의 선물',800,Y+106,32,'#fff4d6','center',serif,900,4);
 let y=Y+158;
 if(P.att){panel(X+40,y-28,W-80,64,'#0c1c2e','#8a7a5e',10);r11Ico('trophy',X+76,y+4,34);
  txt('출석 '+P.att.n+'일째',X+104,y-8,20,'#ffe08a','left',font,900,0);r11FitL(r11AttText(P.att.R),X+104,y+16,16,ivory,W-170);y+=80}
 if(P.off){panel(X+40,y-28,W-80,64,'#0c1c2e','#8a7a5e',10);r11Ico('clock',X+76,y+4,34);
  const hh=Math.floor(P.off.min/60),mm=P.off.min%60;txt('방치 보상  ·  '+(hh?hh+'시간 ':'')+mm+'분 동안 시즈가 모은 골드',X+104,y-8,17,'#9fe8ff','left',font,900,0);
  r11Gold(P.off.g,X+104,y+16,17,'left',true);if(P.off.e)txt('+ 보스 정수 1',X+300,y+16,15,'#c8b8ff','left',font,800,0);y+=80}
 txt('오늘의 의뢰',X+48,y-6,18,gold,'left',font,900,0);y+=22;
 for(const o of r11DQToday().list){const D=R11_DQ[o.i];r11Ico(D[3],X+64,y+4,22);txt(D[2],X+84,y+4,16,ivory,'left',font,700,0);y+=28}
 const B=r11Bless();y+=6;r11Ico(B[3],X+64,y+4,24);txt('오늘의 축복  ·  '+B[0]+'  ·  '+B[1],X+84,y+4,16,'#ffd36b','left',font,800,0);
 button(700,Y+H-74,200,54,'좋아요!   Enter',()=>{r11J.pop=null},true)
}

// ---- 수첩 본문
function r11JDraw(){
 targets.length=0;rect(0,0,1600,900,'#020812d8');
 const M=r11Meta();
 panel(170,64,1260,782,'#07111ef8','#c9a470',18);
 r11Ico('book',216,110,40);txt('모험 수첩',246,106,32,'#fff4d6','left',serif,900,4);
 const ttl=Object.keys(R11_TITLES).filter(k=>M.unl[k]).map(k=>R11_TITLES[k]);
 txt(ttl.length?'칭호  ·  '+ttl.join('  ·  '):'세 영웅이 함께 쓰는 기록  ·  1~6 탭 이동',248,138,15,ttl.length?'#ffd36b':fog,'left',font,800,0);
 // 재화
 r11Ico('star',860,108,26);r11Num('별 '+M.asc.stars,878,108,20,'#ffe08a');
 const ess=R11_BK.reduce((s,k)=>s+(M.ess[k]||0),0);r11Ico('gem',1010,108,26);r11Num('정수 '+ess,1028,108,20,'#c8b8ff');
 r11Gold(r11HaveGold(),1150,108,19,'left',false);
 r11Btn(1302,86,110,44,{label:'닫기  Esc',fn:()=>{r11J.open=0}});
 // 탭
 for(let i=0;i<6;i++){
  const x=204+i*198,y=158,w=190,h=46,on=r11J.tab===i,hot=btn(x,y,w,h,()=>{r11J.tab=i;try{play9('ui',.4,1)}catch(z){}});
  panel(x,y,w,h,on?shade(y,h,'#fff0c0','#c89a58'):hot?'#1e3348':'#0b1a2a',on?ivory:hot?'#c8b080':'#5d5444',9);
  r11Ico(R11_JTABS[i][0],x+30,y+h/2,26);txt((i+1)+'  '+R11_JTABS[i][1],x+52,y+h/2,18,on?'#231708':ivory,'left',font,900,0);
  const lock=(i===3&&!M.unl.asc)||(i===4&&!M.unl.eng);if(lock)r11Ico('lock',x+w-22,y+h/2,20,.85);
  if(i===0){const n=r11AchNew();if(n){c.fillStyle='#e8263a';c.beginPath();c.arc(x+w-12,y+10,10,0,Math.PI*2);c.fill();txt(n>9?'9+':''+n,x+w-12,y+10,11,'#fff','center',font,900,0)}}
 }
 try{[r11JAch,r11JAtt,r11JDaily,r11JAsc,r11JEng,r11JCamp][r11J.tab](M)}catch(z){console.warn('r11 journal',z)}
 if(r11J.tab===0)M.seen.achT=Date.now();if(r11J.tab===2)M.seen.dq=r11Day()
}
function r11JCard(x,y,w,h,on,col){panel(x,y,w,h,on?'#16263a':'#0a1624',on?col||'#d7b46a':'#34465a',8)}

// 1 업적 (4열 × 10줄)
function r11JAch(M){
 const got=R11_ACH.filter(a=>M.ach[a[0]]).length;
 txt('달성  '+got+' / '+R11_ACH.length,1396,226,16,gold,'right',font,900,0);
 txt('업적을 이루면 골드 · 별 · 새 기능이 바로 열려요',204,226,15,fog,'left',font,700,0);
 R11_ACH.forEach((a,i)=>{
  const x=204+(i%4)*298,y=246+Math.floor(i/4)*57,w=290,h=53,done=!!M.ach[a[0]],v=Math.min(a[2],M.st[a[1]]||0);
  r11JCard(x,y,w,h,done);
  r11Ico(a[5],x+26,y+h/2,28,done?1:.35);if(done)r11Ico('star',x+40,y+40,14);
  r11FitL(a[3],x+48,y+16,15,done?'#ffe9b0':ivory,150,900);
  const rw=(a[6]?a[6]+'G':'')+(a[7]?'  ★'+a[7]:'');txt(rw,x+w-10,y+16,12,done?'#8a7a5e':'#ffd36b','right',font,800,0);
  if(done)r11FitL(a[4],x+48,y+37,12,'#9fe0b0',w-58,700);
  else{r11FitL(a[4],x+48,y+34,12,'#a7c6db',150,700);const t=v/a[2];bar(x+48,y+44,w-130,3,t,'#ffd36b');txt(v.toLocaleString('ko-KR')+' / '+a[2].toLocaleString('ko-KR'),x+w-10,y+36,12,'#cfe0ee','right',font,800,0)}
 })
}
// 2 출석
function r11JAtt(M){
 const n=M.att.n|0,base=n<=7?1:n-((n-1)%7);
 r11Ico('calendar',236,236,34);txt('출석 '+n+'일째',262,230,26,'#fff4d6','left',serif,900,3);
 txt('하루에 처음 들어오면 자동으로 받아요  ·  8일째부터 매일 500 골드 + 별 1, 7일마다 큰 선물',262,258,15,fog,'left',font,700,0);
 for(let k=0;k<7;k++){
  const d=base+k,R=r11AttReward(d),x=210+k*168,y=290,w=160,h=200,got=d<=n,today=d===n;
  r11JCard(x,y,w,h,got,today?'#7ef9ff':'#d7b46a');if(today)r11Glow(x,y,w,h,'#7ef9ff');
  txt(d+'일',x+w/2,y+26,18,got?'#ffe08a':ivory,'center',font,900,0);
  r11Ico(R[3]==='dye'?'wing':R[2]?'gem':R[1]?'star':'coin',x+w/2,y+86,56,got?1:.55);
  const s=r11AttText(R).split(' · ');s.slice(0,3).forEach((t,j)=>r11FitTxt(t,x+w/2,y+138+j*20,14,got?'#cfe0ee':ivory,w-14,800,font,'center'));
  if(got){txt('받음',x+w/2,y+h-16,14,'#7dffb0','center',font,900,0)}
 }
 // 방치 보상
 panel(210,520,1176,96,'#0b1828','#5d6f84',10);r11Ico('clock',254,568,40);
 txt('방치 보상',284,550,20,'#9fe8ff','left',font,900,0);
 txt('게임을 끈 동안에도 시즈가 골드를 모아요  ·  10분 이상 쉬면 받고, 최대 6시간까지 쌓여요  ·  4시간 넘게 쉬면 보스 정수 1',284,578,15,ivory,'left',font,700,0);
 txt('지금 속도',1110,550,15,fog,'left',font,800,0);r11Gold(r11OffRate(),1110,580,17,'left',false);txt('/ 시간',1110+r11GoldW(r11OffRate(),17)+6,580,14,fog,'left',font,800,0);
 // 황금 날개
 const dye=!!M.unl.dye;panel(210,632,1176,96,'#0b1828',dye?'#ffd36b':'#5d6f84',10);r11Ico('wing',254,680,44,dye?1:.4);
 txt('황금 날개 염색',284,662,20,dye?'#ffd36b':ivory,'left',font,900,0);
 txt(dye?'B 각성 때 펼치는 날개를 황금빛으로 바꿔요':'7일 출석하면 열려요  ·  B 각성 날개가 황금빛으로 빛나요',284,690,15,dye?ivory:fog,'left',font,700,0);
 if(dye){const on=!!M.dye;r11Btn(1180,656,180,48,{icon:'wing',label:on?'황금 날개 켜짐':'황금 날개 끄기됨',on,glow:on,fn:()=>{M.dye=on?0:1;r11MSave(1)}})}
 {const I=r11ChestInfo();r11Ico('chest',236,758,28);txt('등불 상자',262,758,18,'#ffd36b','left',font,900,0);r11FitL('세 영웅이 함께 막은 웨이브 50개마다 1개  ·  지금 '+(R11_CHEST_N-I.next)+' / '+R11_CHEST_N+(I.pend?'  ·  쌓인 상자 '+I.pend+'개 → 수성준비 화면에서 열기':''),360,758,15,ivory,1010,800)}
 txt('업적  ·  누적 7일 출석 = 황금 날개 + 2,000 골드 + 별 5  ·  누적 30일 출석 = 5,000 골드 + 별 10',800,800,15,gold,'center',font,800,0)
}
// 3 일일 의뢰 + 요일 축복
function r11JDaily(M){
 const q=r11DQToday(),now=new Date(),left=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now,hh=Math.floor(left/3600e3),mm=Math.floor(left%3600e3/60e3);
 r11Ico('scroll',236,236,34);txt('오늘의 의뢰',262,230,26,'#fff4d6','left',serif,900,3);
 txt('새 의뢰까지 '+hh+'시간 '+mm+'분  ·  자동 플레이로 해도 똑같이 쌓여요',262,258,15,fog,'left',font,700,0);
 const g=r11DQGold();
 q.list.forEach((o,j)=>{
  const D=R11_DQ[o.i],x=210,y=290+j*104,w=1176,h=92,t=o.n/D[1];
  r11JCard(x,y,w,h,o.done,'#7dffb0');if(o.done)r11Glow(x,y,w,h,'#7dffb0');
  r11Ico(D[3],x+50,y+h/2,48,o.done?1:.85);
  txt(D[2],x+96,y+30,22,o.done?'#c8ffd8':ivory,'left',font,900,0);
  bar(x+96,y+60,560,10,t,o.done?'#7dffb0':'#ffd36b');txt(o.n.toLocaleString('ko-KR')+' / '+D[1].toLocaleString('ko-KR'),x+670,y+65,16,'#cfe0ee','left',font,900,0);
  r11Gold(g,x+w-260,y+30,17,'left',true);txt('+ 보스 정수 1',x+w-260,y+60,15,'#c8b8ff','left',font,800,0);
  if(o.done)txt('완료',x+w-40,y+h/2,20,'#7dffb0','right',font,900,2)
 });
 const all=q.list.every(o=>o.done);r11Ico('star',236,620,28,all?1:.5);
 txt(all?'오늘 의뢰 3개 모두 완료  ·  별 +2 받음':'3개 모두 끝내면 별 +2',262,620,18,all?'#ffe08a':ivory,'left',font,900,0);
 // 요일 축복
 const B=r11Bless(),d=now.getDay();panel(210,648,1176,150,'#0b1828','#ffd36b',10);
 r11Ico(B[3],258,690,44);txt('오늘의 축복  ·  '+B[0],290,680,22,'#ffd36b','left',font,900,0);txt(B[1]+'  (전투에 자동 적용)',290,708,16,ivory,'left',font,800,0);
 const days=['일','월','화','수','목','금','토'];
 for(let k=0;k<7;k++){const x=226+k*166,y=740,on=k===d;panel(x,y,158,44,on?'#3a2c10':'#0a1624',on?'#ffd36b':'#34465a',7);
  txt(days[k]+'  '+R11_BLESS[k][0],x+79,y+22,14,on?'#ffe08a':'#a7c6db','center',font,800,0)}
}
// 4 승천 + 별 특성
function r11JAsc(M){
 if(!M.unl.asc){r11JLocked('star','승천','1장(15웨이브)을 막으면 열려요','더 강해진 적과 싸워 골드와 별을 더 많이 받는 도전 단계예요. 별로 영구 특성을 올릴 수 있어요.');return}
 const sel=Math.max(0,Math.min(M.asc.sel|0,M.asc.max+1,10)),top=Math.min(10,M.asc.max+1);
 r11Ico('star',236,236,34);txt('승천',262,230,26,'#fff4d6','left',serif,900,3);
 txt('새 판을 시작할 때 고른 단계가 적용돼요  ·  최고 '+Math.max(0,M.asc.max)+'단 돌파',262,258,15,fog,'left',font,700,0);
 for(let N=0;N<=10;N++){
  const x=212+(N%6)*92,y=286+Math.floor(N/6)*66,w=84,h=56,open=N<=top,on=N===sel;
  const hot=btn(x,y,w,h,()=>{if(open){r11SetAsc(N);try{play9('ui',.5,1)}catch(z){}}else r11Toast('lock','아직 잠긴 단계','승천 '+(N-1)+'단에서 '+r11AscReq(N-1)+'웨이브를 막으면 열려요','#a7c6db')});
  panel(x,y,w,h,on?shade(y,h,'#fff0c0','#c89a58'):hot&&open?'#1e3348':'#0a1624',on?ivory:open?'#8a7a5e':'#2a3644',8);
  if(open)txt(N+'단',x+w/2,y+h/2,20,on?'#231708':N<=M.asc.max?'#ffe08a':ivory,'center',font,900,0);else r11Ico('lock',x+w/2,y+h/2,24,.6);
  if(on)r11Glow(x,y,w,h,'#ffd36b')
 }
 const N=sel;let y=440;
 txt('승천 '+N+'단',212,y,22,'#ffe08a','left',font,900,0);y+=34;
 const bad=[['skull','적 체력 +'+10*N+'%'],['dragon','보스 체력 +'+12*N+'%'],['heart','받는 피해 +'+5*N+'%'],['wall','성벽이 받는 피해 +'+5*N+'%'],['boot','적 속도 +'+(Math.min(15,1.5*N)).toFixed(N%2?1:0)+'%']];
 bad.forEach((b,j)=>{r11Ico(b[0],226+(j%2)*270,y+Math.floor(j/2)*30,20);txt(b[1],244+(j%2)*270,y+Math.floor(j/2)*30,16,N?'#ff9a8a':fog,'left',font,800,0)});
 y+=98;r11Ico('coin',226,y,20);txt('골드 +'+12*N+'%',244,y,17,'#ffd36b','left',font,900,0);r11Ico('star',496,y,20);txt('판 끝 별 ×'+r11StarMul(N).toFixed(1),514,y,17,'#ffd36b','left',font,900,0);
 y+=34;r11FitL('판 끝 별 = 막은 웨이브 ÷ 5 × 배율  ·  '+(N<10?'이 단계에서 '+r11AscReq(N)+'웨이브를 막으면 '+(N+1)+'단이 열려요':'마지막 단계'),212,y,14,fog,520,700);
 if(m&&r11RunOn())txt('지금 판  ·  승천 '+r11AscN()+'단',212,y+30,15,'#9fe8ff','left',font,900,0);
 // 별 특성
 panel(770,212,626,606,'#0b1828','#8a7a5e',10);r11Ico('star',800,244,30);txt('별 특성',822,240,22,'#ffe08a','left',font,900,0);
 txt('별 '+M.asc.stars+'개  ·  세 직업 모두에 적용',1380,240,16,ivory,'right',font,800,0);
 R11_PERK.forEach((P,i)=>{
  const x=784+(i%2)*304,y=268+Math.floor(i/2)*136,w=296,h=128,L=M.asc.perk[i]|0,cost=r11PerkCost(L),can=L<5&&M.asc.stars>=cost;
  r11JCard(x,y,w,h,L>0);r11Ico(P[2],x+30,y+32,34);txt(P[0],x+56,y+24,17,ivory,'left',font,900,0);r11FitL(P[1]+'  /  Lv',x+56,y+46,13,'#a7c6db',w-66,700);
  for(let k=0;k<5;k++)gem(x+30+k*22,y+72,7,k<L?'#ffd36b':'#34465a');txt('Lv '+L+' / 5',x+w-14,y+72,14,L?'#ffe08a':fog,'right',font,900,0);
  if(L<5)r11Btn(x+12,y+88,w-24,32,{icon:'star',label:'별 '+cost+'개로 올리기',on:can,dim:!can,fn:()=>r11BuyPerk(i)});else txt('최고 단계',x+w/2,y+104,15,'#ffe08a','center',font,900,0)
 })
}
// 별 특성 비용: 2·4·6·8·10 (한 줄 30, 모두 240) — 3AI 검수로 낮춤
function r11PerkCost(L){return (L+1)*2}
function r11BuyPerk(i){
 const M=r11Meta(),L=M.asc.perk[i]|0;if(L>=5)return;const cost=r11PerkCost(L);
 if(M.asc.stars<cost){r11Toast('star','별이 부족해요','별 '+cost+'개가 필요해요  ·  지금 '+M.asc.stars+'개','#a7c6db');return}
 M.asc.stars-=cost;M.asc.perk[i]=L+1;r11Recalc();r11MSave(1);try{r11Sfx('levelup',.6)}catch(z){}
 r11Toast(R11_PERK[i][2],R11_PERK[i][0]+'  Lv '+(L+1),R11_PERK[i][1]+' × '+(L+1),'#ffe08a')
}
// 5 각인
function r11JEng(M){
 if(!M.unl.eng){r11JLocked('gem','각인','보스를 처음 쓰러뜨리면 열려요','보스마다 남기는 정수 3개로 그 보스의 힘을 담은 각인을 만들어 장착해요. 장착한 각인이 내 빌드가 돼요.');return}
 const S=r11EngSlots(),eq=M.eng.eq,cost=r11EngCost();
 r11Ico('gem',236,236,34);txt('각인',262,230,26,'#fff4d6','left',serif,900,3);
 r11FitL('정수 3개 + 골드로 제작  ·  전투 칸 '+S+' + 탐험 칸 1  ·  다음 제작 '+cost.toLocaleString('ko-KR')+' 골드',262,258,15,fog,540,700);
 for(let j=0;j<4;j++){const x=812+j*154,y=212,w=148,h=56,ex=j===3,k=ex?M.eng.ex:eq[j],open=ex||j<S;
  panel(x,y,w,h,k?'#1c2a40':ex?'#14200f':'#0a1624',k?r11BCol(k):ex?'#7a9a4a':open?'#5d6f84':'#2a3644',9);
  if(k){r11Ico('gem',x+22,y+h/2,24);r11FitL(R11_BNM[k],x+40,y+20,14,r11BCol(k),w-46,900);txt(ex?'탐험 칸':'장착 중',x+40,y+40,12,ex?'#b8e07a':ivory,'left',font,700,0)}
  else if(ex){txt('탐험 칸',x+w/2,y+20,14,'#b8e07a','center',font,900,0);txt('골드·경험치 각인',x+w/2,y+40,12,fog,'center',font,700,0)}
  else if(open)txt((j+1)+'번 칸 · 비어 있음',x+w/2,y+h/2,13,fog,'center',font,800,0);else{r11Ico('lock',x+22,y+h/2,18,.6);txt('승천 5단 업적',x+84,y+h/2,12,fog,'center',font,800,0)}
 }
 R11_ENG.forEach((E,i)=>{
  const k=E[0],x=204+(i%4)*298,y=290+Math.floor(i/4)*172,w=290,h=162,own=!!M.eng.own[k],on=eq.includes(k),es=M.ess[k]||0,col=r11BCol(k);
  r11JCard(x,y,w,h,own,col);if(on||M.eng.ex===k)r11Glow(x,y,w,h,col);
  rect(x+2,y+2,6,h-4,col+(own?'':'66'));
  r11Ico('gem',x+34,y+34,36,own?1:.45);r11FitL(r11EngName(k),x+60,y+26,16,own?col:ivory,w-70,900);
  r11FitL(E[1],x+60,y+50,13,own?'#e8f2fa':'#a7c6db',w-70,800);
  txt('정수',x+20,y+86,13,fog,'left',font,800,0);for(let q=0;q<3;q++)gem(x+64+q*18,y+86,6,q<es?col:'#34465a');txt(es+'개',x+124,y+86,13,es>=3?col:fog,'left',font,900,0);
  const isEx=R11_ENG_EX.includes(k),onEx=isEx&&M.eng.ex===k;
  if(!own){const can=es>=R11_ENG_COST[0]&&r11HaveGold()>=cost;
   r11Btn(x+12,y+108,w-24,42,{icon:'anvil',label:'만들기',sub:'정수 3 · '+cost.toLocaleString('ko-KR')+' 골드',on:can,dim:!can,fn:()=>r11Craft(k)})}
  else if(isEx)r11Btn(x+12,y+108,w-24,42,{icon:onEx?'lock':'up',label:onEx?'탐험 칸에서 빼기':'탐험 칸에 장착',on:!onEx,glow:onEx,fn:()=>r11Equip(k)})
  else r11Btn(x+12,y+108,w-24,42,{icon:on?'lock':'up',label:on?'장착 해제':'장착하기',on:!on&&eq.length<S,glow:on,fn:()=>r11Equip(k)})
 })
}
function r11Craft(k){
 const M=r11Meta();if(M.eng.own[k])return;
 if((M.ess[k]||0)<R11_ENG_COST[0]){r11Toast('gem','정수가 부족해요',R11_BNM[k]+'의 정수 3개가 필요해요  ·  그 보스를 쓰러뜨리면 나와요','#a7c6db');return}
 const cost=r11EngCost();
 if(!r11SpendGold(cost)){r11Toast('coin','골드가 부족해요',cost.toLocaleString('ko-KR')+' 골드가 필요해요','#a7c6db');return}
 M.ess[k]-=R11_ENG_COST[0];M.eng.own[k]=Date.now();
 if(R11_ENG_EX.includes(k)){if(!M.eng.ex)M.eng.ex=k}else if(M.eng.eq.length<r11EngSlots())M.eng.eq.push(k);
 r11Recalc();r11StatG('engr',Object.keys(M.eng.own).length,true);r11MSave(1);try{r11Sfx('levelup',.8)}catch(z){}
 r11Toast('gem',r11EngName(k)+' 완성!',R11_ENG.find(e=>e[0]===k)[1],r11BCol(k),1)
}
function r11Equip(k){
 const M=r11Meta(),eq=M.eng.eq,i=eq.indexOf(k);
 if(!M.eng.own[k])return;
 if(R11_ENG_EX.includes(k)){M.eng.ex=M.eng.ex===k?null:k;r11Recalc();r11MSave(1);try{play9('ui',.6,1)}catch(z){}return}
 if(i>=0)eq.splice(i,1);else{if(eq.length>=r11EngSlots()){r11Toast('gem','각인 칸이 가득 찼어요','먼저 하나를 해제하세요','#a7c6db');return}eq.push(k)}
 r11Recalc();r11MSave(1);try{play9('ui',.6,1)}catch(z){}
}
// 6 캠페인 (5장 + 최종 레이드 + 무한)
function r11JCamp(M){
 const best=M.st.wave||0;
 r11Ico('flag',236,236,34);txt('캠페인',262,230,26,'#fff4d6','left',serif,900,3);
 txt('15웨이브 = 1장  ·  5장(75웨이브) 끝에 최종 레이드  ·  그 뒤로 1,500웨이브까지 무한 수성  ·  최고 기록 '+best+'웨이브',262,258,15,fog,'left',font,700,0);
 const nm=k=>R11_BNM[k]||'보스',key=w=>{try{if(DP&&DP.bossKey)return DP.bossKey(w)[0]}catch(z){}return 'titan'};
 for(let c2=1;c2<=5;c2++){
  const x=210,y=282+(c2-1)*86,w=1176,h=78,done=!!M.camp[c2],cur=!done&&best>=(c2-1)*15,th=(R11_THEMES[(c2-1)%5]||{}).name||'';
  r11JCard(x,y,w,h,done,'#ffd36b');if(cur)r11Glow(x,y,w,h,'#7ef9ff');
  panel(x+14,y+12,54,54,done?'#3a2c10':'#0a1624',done?'#ffd36b':'#5d6f84',8);txt(c2+'장',x+41,y+39,18,done?'#ffe08a':ivory,'center',serif,900,0);
  txt(th,x+84,y+26,20,done?'#ffe9b0':ivory,'left',serif,900,0);txt(((c2-1)*15+1)+' ~ '+c2*15+' 웨이브',x+84,y+54,14,fog,'left',font,800,0);
  const b=c2*15;r11FitL('보스  '+nm(key(b-10))+'  ›  '+nm(key(b-5))+'  ›  '+(b===75?'종언의 공성왕 · 바르드락':nm(key(b))),x+300,y+26,15,'#ffb8a8',500,800);
  r11FitL('첫 완주 보상  ·  '+(1000*c2).toLocaleString('ko-KR')+' 골드 · 별 '+2*c2+' · 보스 정수 '+c2,x+300,y+54,14,'#ffd36b',500,800);
  txt(done?'완주':cur?'도전 중':'잠김',x+w-24,y+h/2,20,done?'#7dffb0':cur?'#7ef9ff':fog,'right',font,900,2);if(!done&&!cur)r11Ico('lock',x+w-90,y+h/2,22,.6)
 }
 const rk=M.st.raid||0,y=282+5*86;panel(210,y,1176,90,'#1a0a10','#ff5a4a',10);if(best>=60&&!rk)r11Glow(210,y,1176,90,'#ff5a4a');
 r11Ico('portal',258,y+45,46);txt('최종 레이드  ·  75웨이브  ·  종언의 공성왕 바르드락',292,y+30,21,'#ffb0a0','left',serif,900,2);
 r11FitL('체력 2.5배 · 3막 (기본기 → 일곱 왕의 기술 순환·소환·성벽 충격파 → 운석 비 광폭화) · 처치 보상 5,000 골드 · 별 10 · 정수 3 · 칭호',292,y+60,14,ivory,880,800);
 txt(rk?'토벌 '+rk+'회':'미토벌',1370,y+45,18,rk?'#7dffb0':'#ff9a8a','right',font,900,2)
}
function r11JLocked(ic,name,how,what){
 r11Ico(ic,800,380,96,.5);r11Ico('lock',846,420,40);
 txt(name+'  ·  아직 잠겨 있어요',800,500,28,'#fff4d6','center',serif,900,3);txt(how,800,544,20,'#ffd36b','center',font,900,0);
 r11FitTxt(what,800,590,16,ivory,900,700,font,'center')
}

// ---- 결과 화면: 별 · 정수 · 업적
function r11OverSum(){
 const S=m.r11sum;if(!S||clock-overAt<.5)return;
 const s=[S.stars?'별 +'+S.stars+(S.asc?'  (승천 '+S.asc+'단 ×'+r11StarMul(S.asc).toFixed(1)+')':''):'',S.ess?'보스 정수 +'+S.ess:'',S.ach?'업적 '+S.ach+'개':''].filter(Boolean).join('     ·     ');
 if(s){c.font='900 18px '+font;r11Ico('star',800-c.measureText(s).width/2-24,518,22);txt(s,800,518,18,'#ffe08a','center',font,900,3)}
}

// ---- 그리기 · 입력 연결
r11Hooks.over.push(()=>{
 if(mode==='title'&&!r11J.welcomed&&typeof reel101!=='undefined'&&reel101.done&&!sandbox102){r11J.welcomed=1;try{r11J.pop=r11Welcome()}catch(z){console.warn('r11 welcome',z)}}
 if(mode!=='title')r11J.pop=null;
 if(r11J.open&&!r11JOk())r11J.open=0;
 if(!r11J.open&&!r11J.pop&&!modal102&&!sandbox102){
  if(mode==='title')r11JBtn(612,51,232,49);
  else if(mode==='prep')r11JBtn(550,722,232,56);
  else if(mode==='pause')r11JBtn(675,606,250,48);
 }
 if(mode==='over'&&m&&m.r11sum&&!r11J.open)r11OverSum();
 if(r11J.pop&&mode==='title')r11PopDraw();
 else if(r11J.open)r11JDraw();
 r11ToastDraw()
});
r11Hooks.key.unshift((code)=>{
 if(r11J.pop&&mode==='title'){if(['Enter','Escape','Space','KeyJ','NumpadEnter'].includes(code)){r11J.pop=null;try{play9('ui',.6,1)}catch(z){}}return true}
 if(r11J.open){
  if(code==='Escape'||code==='KeyJ'){r11J.open=0;try{play9('ui',.5,1)}catch(z){}return true}
  const d=/^(?:Digit|Numpad)([1-6])$/.exec(code);if(d){r11J.tab=+d[1]-1;return true}
  if(code==='ArrowRight'||code==='KeyD'){r11J.tab=(r11J.tab+1)%6;return true}
  if(code==='ArrowLeft'||code==='KeyA'){r11J.tab=(r11J.tab+5)%6;return true}
  return true
 }
 if(code==='KeyJ'&&(r11JOk()||(mode==='play'&&!sandbox102))){r11JToggle();return true}
 return false
});
