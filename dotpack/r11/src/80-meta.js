// ---- V2~V8 스팀 볼륨(1주일 넘게 붙잡는 장치): 계정 공용 기록 'siege.r11.meta'
//  업적 38종(보상·해금) · 누적 출석(7·30일) · 일일 의뢰 3개 · 요일 축복 · 승천 0~10단(단리 배율) + 별 특성 8종
//  · 보스 정수 → 각인 12종 제작·장착(전투 2칸, '별의 계단' 업적 때 3칸 + 골드·경험치용 탐험 칸 1) · 캠페인 장 첫 완주 보상 · 방치 보상(최대 6시간)
//  12-19 3AI(제미나이·뮤즈) 검수 반영: 승천 단리·별 비용 ×2·방치 하향·각인 내부 쿨·그림자는 각인 발동 없음·성벽 자동 수리 특성
//  골드는 지금 직업에게(판 진행 중이면 이번 판 골드에, 아니면 은행에). 별·정수·각인·업적은 세 직업 공용.
//  (상태 변수는 var: 원래 코드가 먼저 불러도 '아직 없음' 오류가 나지 않게)
var R11_MK='siege.r11.meta',r11M=null,r11MDirty=0,r11MAt=0,r11OffT0=0;
try{r11OffT0=+(JSON.parse(localStorage.getItem(R11_MK)||'null')?.off?.t)||0}catch(z){r11OffT0=0}
function r11Day(t=Date.now()){const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function r11Meta(){
 if(r11M)return r11M;
 let a=null;try{a=JSON.parse(localStorage.getItem(R11_MK)||'null')}catch(z){a=null}
 if(!a||typeof a!=='object'||a.v!==1)a={v:1};
 const o=(k,v)=>{if(!a[k]||typeof a[k]!=='object')a[k]=v};
 o('st',{});o('ach',{});o('att',{n:0,last:''});o('dq',{date:'',list:[],all:0});o('asc',{sel:0,max:-1,stars:0,perk:[0,0,0,0,0,0,0,0]});
 o('ess',{});o('eng',{own:{},eq:[]});o('camp',{});o('off',{t:0});o('unl',{});o('run',{});o('seen',{});
 if(!Array.isArray(a.asc.perk)||a.asc.perk.length!==8)a.asc.perk=[0,0,0,0,0,0,0,0];
 if(!Number.isFinite(a.asc.max))a.asc.max=-1;if(!Number.isFinite(a.asc.stars)||a.asc.stars<0)a.asc.stars=0;
 if(!a.eng.own||typeof a.eng.own!=='object')a.eng.own={};if(!Array.isArray(a.eng.eq))a.eng.eq=[];
 // 골드·경험치 각인은 탐험 칸으로 옮김(예전 저장 호환)
 a.eng.eq=a.eng.eq.filter(k=>{if(k==='king_bone'||k==='darkdragon'){if(!a.eng.ex)a.eng.ex=k;return false}return true});if(a.eng.ex&&!a.eng.own[a.eng.ex])a.eng.ex=null;
 if(!Array.isArray(a.tg)||a.tg.length!==3)a.tg=[0,0,0];
 return r11M=a
}
function r11MSave(now){r11MDirty=1;if(now)r11MFlush()}
function r11MFlush(){
 r11MDirty=0;r11MAt=performance.now();
 if(typeof sandbox102!=='undefined'&&sandbox102)return;
 const M=r11Meta();M.off.t=Date.now();try{localStorage.setItem(R11_MK,JSON.stringify(M))}catch(z){}
}
r11Hooks.pre.push(()=>{if(r11MDirty&&performance.now()-r11MAt>2500)r11MFlush()});
addEventListener('pagehide',()=>{try{if(r11M)r11MFlush()}catch(z){}});
function r11Live(){return !!m&&!sandbox102&&!holdSave&&!(typeof trial10!=='undefined'&&trial10.active)&&!m.r11lab}
function r11RunOn(){return !!m&&!m.paid&&(mode==='play'||mode==='pause'||mode==='prep')&&!sandbox102}

// ---- 보상 주기
function r11GiveGold(n){
 n=Math.round(n);if(!(n>0)||sandbox102)return;
 if(r11RunOn()){m.scrap+=n;m.earned=(m.earned||0)+n;return}
 try{refresh()}catch(z){}
 memory.shards=(memory.shards||0)+n;persist();const M=r11Meta();M.tg[role]=(M.tg[role]||0)+n;r11MSave()
}
function r11GiveStars(n){if(!(n>0))return;r11Meta().asc.stars+=n;r11MSave()}
const R11_BK=['titan','tyrant','wraithlord','king_flame','king_frost','king_storm','king_venom','king_bone','king_blood','king_void','firedragon','darkdragon'];
const R11_BNM={titan:'거신 타이탄',tyrant:'흑철군주',wraithlord:'망령왕',king_flame:'염왕',king_frost:'빙왕',king_storm:'뇌왕',king_venom:'독왕',king_bone:'골왕',king_blood:'혈왕',king_void:'공허왕',firedragon:'홍염룡',darkdragon:'흑요룡'};
function r11BCol(k){return (R11_BSK[k]||R11_BSK.titan)[1]}
function r11GiveEss(k,n=1,quiet=false){
 if(!(n>0))return;const M=r11Meta(),got={};
 for(let i=0;i<n;i++){const key=k==='rand'?R11_BK[(Math.random()*R11_BK.length)|0]:k;M.ess[key]=(M.ess[key]||0)+1;got[key]=(got[key]||0)+1}
 if(r11RunOn())m.r11ess=(m.r11ess||0)+n;
 if(!quiet){const ks=Object.keys(got);r11Toast('gem','보스 정수 +'+n,ks.length===1?R11_BNM[ks[0]]+'의 정수':ks.map(x=>R11_BNM[x]).join(' · '),ks.length===1?r11BCol(ks[0]):'#c8b8ff')}
 r11MSave()
}

// ---- 통계 → 업적·일일 의뢰
function r11StatG(name,v=1,isMax=false){
 if(typeof sandbox102!=='undefined'&&sandbox102)return;
 const M=r11Meta(),g=M.st;
 if(isMax){if(v>(g[name]||0))g[name]=v}else g[name]=(g[name]||0)+v;
 r11DQ(name,v,isMax);r11MSave();const L=R11_ACH_BY[name];if(L)r11AchCheck(L)
}
function r11Stat(name,v=1,isMax=false){if(r11Live())r11StatG(name,v,isMax)}

// 업적: [id, 기록, 목표, 이름, 설명, 아이콘, 골드, 별, 해금]
const R11_ACH=[
 ['k1','kills',100,'첫 사냥','적 100마리 처치','skull',200,0],
 ['k2','kills',1000,'천 마리 사냥꾼','적 1,000마리 처치','skull',600,1],
 ['k3','kills',10000,'만 마리 학살자','적 10,000마리 처치','skull',2000,3],
 ['k4','kills',50000,'전장의 재앙','적 50,000마리 처치','skull',5000,5],
 ['e1','elites',100,'정예 사냥','정예 100마리 처치','crest',800,1],
 ['w1','wave',10,'10웨이브 돌파','한 판에 10웨이브 막기','flag',300,0],
 ['w2','wave',15,'1장 완주','15웨이브 · 승천 해금','flag',500,2,'asc'],
 ['w3','wave',30,'2장 완주','30웨이브 막기','flag',1000,2],
 ['w4','wave',50,'반백의 수호자','50웨이브 막기','flag',1500,3],
 ['w5','wave',75,'종언을 넘어','75웨이브 막기','flag',4000,5],
 ['w6','wave',100,'백 웨이브의 벽','100웨이브 막기','flag',6000,6],
 ['b1','bosses',1,'첫 보스 처치','보스 1마리 · 각인 해금','dragon',400,1,'eng'],
 ['b2','bosses',10,'보스 사냥꾼','보스 10마리 처치','dragon',1500,3],
 ['b3','bossKinds',12,'열두 보스 도감','12종 보스 모두 처치','book',3000,5],
 ['r1','raid',1,'바르드락 토벌','종언의 공성왕 처치 · 칭호','portal',5000,10,'t_raid'],
 ['c1','comboMax',50,'50 콤보','한 번에 50 콤보','bolt',300,0],
 ['c2','comboMax',200,'200 콤보','한 번에 200 콤보','bolt',1000,2],
 ['x1','crits',500,'치명의 손맛','치명타 500번','sword',500,1],
 ['s1','casts',500,'기술 장인','기술 500번 쓰기','book',500,1],
 ['s2','tcast',100,'준필살의 달인','T 준필살기 100번','star',800,1],
 ['s3','ults',50,'필살의 달인','F 필살기 50번','fire',800,1],
 ['s4','skillLv',25,'기술 Lv 25','기술 하나 Lv 25','up',1000,2],
 ['s5','skillLv',50,'기술 마스터','기술 하나 Lv 50','up',3000,5],
 ['a1','awaken',20,'날개의 주인','B 각성 20번','wing',600,1],
 ['h1','repairs',100,'성벽 지킴이','성벽 수리 100번','hammer',600,1],
 ['h2','upgrades',100,'성벽 장인','성벽 강화 100번','wall',1000,2],
 ['v1','vaults',50,'담 넘기 달인','Shift로 성벽 넘기 50번','boot',400,1],
 ['g1','armorTier',5,'전설의 갑주','갑옷을 전설 단계로','armor',2000,3],
 ['d1','att',7,'일주일 출석','7일 출석 · 황금 날개','calendar',2000,5,'dye'],
 ['d2','att',30,'한 달 출석','30일 출석','calendar',5000,10],
 ['q1','dq',10,'의뢰 해결사','일일 의뢰 10개','scroll',1000,2],
 ['q2','dq',50,'의뢰의 전설','일일 의뢰 50개','scroll',3000,5],
 ['u1','asc',1,'첫 승천','승천 1단 돌파','star',1000,0],
 ['u2','asc',5,'별의 계단','승천 5단 · 각인 3칸','star',3000,5,'slot3'],
 ['u3','asc',10,'별의 승천자','승천 10단 · 칭호','star',8000,10,'t_asc'],
 ['n1','engr',4,'각인 수집가','각인 4개 만들기','gem',1500,2],
 ['n2','engr',12,'각인 대가','각인 12개 모두','gem',5000,8],
 ['p1','classes',3,'세 영웅','세 직업 모두 키우기','user',1000,2]
];
const R11_ACH_BY={};for(const a of R11_ACH)(R11_ACH_BY[a[1]]??=[]).push(a);
const R11_TITLES={t_raid:'종언을 넘은 자',t_asc:'별의 승천자'};
function r11AchCheck(L){const M=r11Meta();for(const a of L)if(!M.ach[a[0]]&&(M.st[a[1]]||0)>=a[2])r11AchGet(a)}
function r11AchGet(a){
 const M=r11Meta();M.ach[a[0]]=Date.now();
 if(a[6])r11GiveGold(a[6]);if(a[7])r11GiveStars(a[7]);if(a[8])M.unl[a[8]]=1;
 if(r11RunOn())m.r11ach=(m.r11ach||0)+1;
 const rw=[a[6]?a[6].toLocaleString('ko-KR')+' 골드':'',a[7]?'별 '+a[7]:'',a[8]?({asc:'승천 해금',eng:'각인 해금',dye:'황금 날개',slot3:'각인 3칸',t_raid:'칭호',t_asc:'칭호'})[a[8]]:''].filter(Boolean).join(' · ');
 r11Toast('trophy','업적 · '+a[3],rw||a[4],'#ffd36b',1);try{r11Sfx('levelup',.75)}catch(z){}
 r11MSave(1)
}
function r11AchNew(){const M=r11Meta(),s=M.seen.achT||0;let n=0;for(const a of R11_ACH)if((M.ach[a[0]]||0)>s)n++;return n}

// ---- 일일 의뢰(날짜로 정해지는 3개) · 요일 축복
const R11_DQ=[
 ['kills',400,'적 400마리 처치','skull'],['elites',15,'정예 15마리 처치','crest'],['bosses',2,'보스 2마리 처치','dragon'],
 ['waves',10,'웨이브 10개 막기','flag'],['casts',120,'기술 120번 쓰기','book'],['tcast',10,'T 준필살기 10번','star'],
 ['ults',5,'F 필살기 5번','fire'],['repairs',12,'성벽 수리 12번','hammer'],['vaults',8,'Shift로 성벽 넘기 8번','boot'],
 ['crits',150,'치명타 150번','sword'],['awaken',3,'B 각성 3번','wing'],['comboMax',60,'한 번에 60 콤보','bolt',1]
];
function r11DQGold(){return Math.round(500+30*Math.min(r11Meta().st.wave||0,300))}
function r11DQToday(){
 const M=r11Meta(),d=r11Day();
 if(M.dq.date!==d){
  let s=7;for(const ch of d)s=(Math.imul(s,31)+ch.charCodeAt(0))>>>0;
  const pool=R11_DQ.map((_,i)=>i),pick=[];
  for(let i=0;i<3;i++){s=(Math.imul(s,1103515245)+12345)>>>0;pick.push(pool.splice((s>>>8)%pool.length,1)[0])}
  M.dq={date:d,list:pick.map(i=>({i,n:0,done:0})),all:0};r11MSave()
 }
 return M.dq
}
function r11DQ(name,v,isMax){
 const q=r11DQToday();
 for(const o of q.list){
  const D=R11_DQ[o.i];if(!D||D[0]!==name||o.done||!!D[4]!==!!isMax)continue;
  o.n=isMax?Math.max(o.n,v):o.n+v;
  if(o.n>=D[1]){o.n=D[1];o.done=1;const g=r11DQGold();r11GiveGold(g);r11GiveEss('rand',1,true);
   r11Toast('scroll','일일 의뢰 완료 · '+D[2],'+'+g.toLocaleString('ko-KR')+' 골드 · 정수 1','#9fe8ff');try{r11Sfx('levelup',.6)}catch(z){}
   r11StatG('dq',1)}
 }
 if(!q.all&&q.list.length&&q.list.every(o=>o.done)){q.all=1;r11GiveStars(2);r11Toast('star','오늘 의뢰 3개 모두 완료!','별 +2','#ffe08a')}
}
const R11_BLESS=[
 ['풍요의 날','골드 · 경험치 · 기술 경험치 +10%',{gold:1.1,xp:1.1,sxp:1.1},'coin'],
 ['황금의 날','골드 +20%',{gold:1.2},'coin'],
 ['사냥의 날','경험치 +25%',{xp:1.25},'skull'],
 ['수호의 날','성벽 체력 +12%',{wall:1.12},'wall'],
 ['수련의 날','기술 경험치 +30%',{sxp:1.3},'book'],
 ['그림자의 날','그림자 동료 피해 +30%',{ghost:1.3},'user'],
 ['토벌의 날','보스에게 피해 +15% · 보스 정수 +1',{boss:1.15,ess:1},'dragon']
];
function r11Bless(){return R11_BLESS[new Date().getDay()]}

// ---- 승천 · 별 특성 · 각인 → 배율(전투 중 자주 쓰므로 미리 계산)
const R11_PERK=[['날카로운 별','피해 +4%','sword'],['단단한 별','받는 피해 −3%','shield'],['황금 별','골드 +6%','coin'],['성벽의 별','성벽 체력 +6% · 초당 수리 0.08%','wall'],
 ['그림자 별','그림자 피해 +6%','user'],['지혜의 별','경험치 +6%','book'],['수호의 별','시즈 체력 +6%','crest'],['수련의 별','기술 경험치 +10%','up']];
const R11_ENG=[
 ['titan','성벽 체력 +12%'],['tyrant','받는 피해 −7%'],['wraithlord','그림자 동료 피해 +25%'],['king_flame','처치 때 15% 화염 폭발'],
 ['king_frost','적중 때 10% 얼림 (같은 적 4초에 한 번)'],['king_storm','치명타 때 15% 연쇄 번개'],['king_venom','처치마다 체력 0.6% 회복 (초당 2%까지)'],['king_bone','경험치 +20%  ·  탐험 칸'],
 ['king_blood','피해 +6% · 체력 30% 이하 +20%'],['king_void','보스에게 피해 +15%'],['firedragon','T · F 필살기 피해 +15%'],['darkdragon','골드 +20%  ·  탐험 칸']
];
function r11EngName(k){return R11_BNM[k]+'의 각인'}
const R11_ENG_COST=[3,2500];
// 골드·경험치 각인은 전투 칸과 겹치지 않는 '탐험 칸'(1칸)에 끼움 → 전투 빌드와 경쟁하지 않음
const R11_ENG_EX=['king_bone','darkdragon'];
function r11EngCost(){return 2500+500*Object.keys(r11Meta().eng.own||{}).length}
function r11EngSlots(){return r11Meta().unl.slot3?3:2}
var r11K={dmg:1,low:1,boss:1,tf:1,hurt:1,gold:1,wall:1,wallRegen:0,ghost:1,xp:1,sxp:1,mobHP:1,mobSpd:1,bossHP:1,wallDmg:1,bossEss:0,flame:0,frost:0,storm:0,venom:0};
function r11AscN(){return m&&!sandbox102?(m.r11asc|0):0}
function r11AscReq(N){return N<6?15:20}
function r11Recalc(){
 const M=r11Meta(),P=M.asc.perk,E=new Set(M.eng.eq.concat(M.eng.ex?[M.eng.ex]:[])),N=r11AscN(),B=r11Bless()[2],old=r11K.wall;
 r11K={
  dmg:(1+.04*P[0])*(E.has('king_blood')?1.06:1),low:E.has('king_blood')?1.2/1.06:1,
  boss:(E.has('king_void')?1.15:1)*(B.boss||1),tf:E.has('firedragon')?1.15:1,
  hurt:(1+.05*N)*(1-.03*P[1])*(E.has('tyrant')?.93:1),
  gold:(1+.12*N)*(1+.06*P[2])*(E.has('darkdragon')?1.2:1)*(B.gold||1),
  wall:(1+.06*P[3])*(E.has('titan')?1.12:1)*(B.wall||1),wallRegen:.0008*P[3],
  ghost:(1+.06*P[4])*(E.has('wraithlord')?1.25:1)*(B.ghost||1),
  xp:(1+.06*P[5])*(E.has('king_bone')?1.2:1)*(B.xp||1),
  sxp:(1+.1*P[7])*(B.sxp||1),
  // 승천: 단마다 단리(곱하지 않고 더함) · 3AI 검수로 낮춤(적 +10% · 보스 +12% · 받는 피해 +5% · 성벽 피해 +5% · 속도 +1.5% 최대 15%)
  mobHP:1+.10*N,mobSpd:1+Math.min(.15,.015*N),bossHP:1+.12*N,wallDmg:1+.05*N,bossEss:B.ess||0,
  flame:E.has('king_flame'),frost:E.has('king_frost'),storm:E.has('king_storm'),venom:E.has('king_venom')
 };
 if(m&&m.walls&&Math.abs(r11K.wall-old)>1e-6)for(const w of m.walls){const hp=w.hp;syncWall(w);w.hp=Math.min(w.max,hp)}
 return r11K
}

// ---- 출석 + 방치 보상(타이틀에 처음 들어올 때 한 번)
const R11_ATT=[[300,0,0,''],[0,0,2,''],[600,0,0,''],[0,3,0,''],[1000,0,0,''],[0,0,4,''],[2000,5,0,'dye']];
function r11AttReward(n){return n<=7?R11_ATT[n-1]:n%7===0?[1500,3,1,'']:[500,1,0,'']}
function r11AttText(R){return [R[0]?R[0].toLocaleString('ko-KR')+' 골드':'',R[1]?'별 '+R[1]:'',R[2]?'보스 정수 '+R[2]:'',R[3]==='dye'?'황금 날개 염색':''].filter(Boolean).join(' · ')}
function r11OffRate(){return 200+30*Math.min(r11Meta().st.wave||0,300)}
const R11_OFF_MAX=6;
function r11Welcome(){
 if(sandbox102)return null;
 const M=r11Meta(),d=r11Day(),out={att:null,off:null};
 if(M.att.last!==d){
  M.att.n=(M.att.n|0)+1;M.att.last=d;const R=r11AttReward(M.att.n);
  if(R[0])r11GiveGold(R[0]);if(R[1])r11GiveStars(R[1]);if(R[2])r11GiveEss('rand',R[2],true);if(R[3])M.unl[R[3]]=1;
  out.att={n:M.att.n,R};r11StatG('att',M.att.n,true)
 }
 const now=Date.now(),el=r11OffT0>0?Math.min(R11_OFF_MAX*3600e3,now-r11OffT0):0;
 if(el>=10*60e3){const g=Math.round(el/3600e3*r11OffRate());if(g>=50){r11GiveGold(g);let e=0;if(el>=4*3600e3&&(M.st.bosses||0)>0){e=1;r11GiveEss('rand',1,true)}out.off={min:Math.round(el/60e3),g,e}}}
 r11OffT0=now;r11DQToday();r11MSave(1);
 return out.att||out.off?out:null
}

// ---- 한 판의 시작 · 이어하기 · 끝
function r11NewRun(){
 const M=r11Meta(),N=M.unl.asc?Math.max(0,Math.min(M.asc.sel|0,M.asc.max+1,10)):0;
 M.run[role]={asc:N,t:Date.now()};M.tg[role]=0;m.r11asc=N;m.r11w=m.wave;r11Recalc();
 for(const w of m.walls||[]){syncWall(w);w.hp=w.max}
 const P=M.asc.perk;if(P[6]&&m.heart){m.heart.max=Math.round(m.heart.max*(1+.06*P[6]));m.heart.hp=m.heart.max;m.wall=m.heart.hp;m.wallMax=m.heart.max}
 r11Stat('runs',1);r11MSave()
}
function r11SetAsc(N){
 const M=r11Meta();N=Math.max(0,Math.min(N|0,M.asc.max+1,10));M.asc.sel=N;
 // 1웨이브 시작 전이면 이번 판에도 바로 적용
 if(m&&mode==='prep'&&m.wave===1&&!m.clears&&!sandbox102){m.r11asc=N;M.run[role]={asc:N,t:Date.now()};r11Recalc()}
 r11MSave(1)
}
function r11StarMul(N){return 1+.2*N}
function r11RunEnd(won){
 const M=r11Meta(),N=r11AscN(),cl=Math.max(0,m.wave-1+(won&&m.wave>=1500?1:0)),s=Math.round(Math.floor(cl/5)*r11StarMul(N));
 if(s>0)r11GiveStars(s);if(won)r11Stat('wins',1);
 M.run[role]=null;
 let k=0;for(let i=0;i<3;i++)if(i===role||memory.heroes?.[i]?.level)k++;r11StatG('classes',k,true);
 r11MSave(1);
 return {stars:s,asc:N,ess:m.r11ess|0,ach:m.r11ach|0,waves:cl}
}
function r11OnWave(w){
 r11Stat('waves',1);r11Stat('wave',w,true);
 const M=r11Meta(),N=r11AscN();
 if(w%15===0){
  const c=w/15;
  if(!M.camp[c]){M.camp[c]=Date.now();const g=1000*c,s=c<=5?2*c:c,e=c<=5?c:1;r11GiveGold(g);r11GiveStars(s);r11GiveEss('rand',e,true);
   r11Toast('flag',c+'장 첫 완주!','+'+g.toLocaleString('ko-KR')+' 골드 · 별 '+s+' · 정수 '+e,'#ffd36b',1);try{r11Sfx('levelup',.9)}catch(z){}}
 }
 if(w===r11AscReq(N)&&N>M.asc.max&&M.unl.asc){M.asc.max=N;r11StatG('asc',N,true);if(N<10)r11Toast('star','승천 '+N+'단 돌파!','다음 판부터 승천 '+(N+1)+'단에 도전할 수 있어요','#ffe08a',1)}
 else if(w===15&&M.asc.max<0&&M.unl.asc&&N===0){M.asc.max=0}
 r11MSave()
}
function r11OnBoss(e){
 const M=r11Meta(),key=e.r11&&R11_BNM[e.r11.key]?e.r11.key:r11BossKey();
 r11Stat('bosses',1);
 if(e.r11raid){if(typeof r11RaidReward==='function')r11RaidReward(e);return}
 if(!M.seen[key]){M.seen[key]=1}
 r11StatG('bossKinds',R11_BK.filter(k=>M.seen[k]).length,true);
 r11GiveEss(key,1+(r11K.bossEss||0)+(r11AscN()>=3?1:0));
 // 장 보스(15의 배수)는 별 1개 확정(승천 배율과 따로)
 if(m.wave%15===0)r11GiveStars(1)
}
function r11OnKill(e){
 if(!r11Live()||!e)return;
 r11Stat('kills',1);if(e.elite)r11Stat('elites',1);
 if(e.k===4&&(e===m.judge||e.raid108!=null))r11OnBoss(e);
 if(m.ghost102)return; // 그림자가 잡은 적은 각인 효과 없음
 // 화염 폭발: 15% · 0.8초에 한 번까지
 if(r11K.flame&&mode==='play'&&m.t>=(m.r11flT||0)&&Math.random()<.15){m.r11flT=m.t+48;const o={x:e.x,y:e.y};event(2,()=>{if(mode==='play'){area(o,150,120,'#ff7a2a',7);fx('burst',o,14,'#ff7a2a',90)}})}
 // 처치 회복: 0.6%씩, 1초에 최대 체력 2%까지
 if(r11K.venom&&p.hp>0){if(m.t>=(m.r11hpT||0)){m.r11hpT=m.t+60;m.r11hpN=0}const cap=p.max*.02,add=Math.min(Math.max(1,Math.round(p.max*.006)),cap-(m.r11hpN||0));if(add>0){m.r11hpN=(m.r11hpN||0)+add;p.hp=Math.min(p.max,p.hp+add)}}
}
function r11Zap(e,d){
 r11.zap=1;try{
  const L=m.en.filter(a=>a!==e&&a.hp>0&&dist(a,e)<260).sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,2);
  for(const a of L){fx('bolt',a,14,'#ffe066',80);damage(a,d*.5,angle(e,a),4)}
 }finally{r11.zap=0}
}

// ---- 원래 함수 감싸기(선언을 다시 쓰지 않고, 불러올 때 바뀐 이름을 그대로 씀)
uponKill=(o=>function(e){
 try{if(r11Live()&&e&&r11K.xp!==1){const b=testSpeed*(e.rank===2?10:[1,1,2,3,5,2,2,2,2][e.k]||1);m.xp+=b*(r11K.xp-1)}}catch(z){}
 o.call(this,e);
 try{r11OnKill(e)}catch(z){console.warn('r11 kill',z)}
})(uponKill);
settleRun=(o=>function(won){
 let sum=null;try{if(m&&!m.paid&&r11Live())sum=r11RunEnd(won)}catch(z){console.warn('r11 end',z)}
 const r=o.apply(this,arguments);if(sum&&m)m.r11sum=sum;return r
})(settleRun);
start=(o=>function(){
 const fresh=!holdSave&&!sandbox102&&!(typeof trial10!=='undefined'&&trial10.active);
 const r=o.apply(this,arguments);
 if(fresh&&m)try{r11NewRun()}catch(z){console.warn('r11 run',z)}
 return r
})(start);
resume10=(o=>function(){
 const M=r11Meta(),g=M.tg.slice();
 const r=o.apply(this,arguments);
 try{if(m&&!sandbox102){const R=M.run[role];m.r11asc=R?R.asc|0:0;m.r11w=m.wave;if(g[role]>0&&m.scrap!==memory.shards)m.scrap+=g[role];M.tg[role]=0;r11Recalc();r11MSave()}}catch(z){}
 return r
})(resume10);
damage=(o=>function(e,d,t,force,melee){
 if(!m||!e||!(e.hp>0)||m.ghost102||m.structure)return o.call(this,e,d,t,force,melee);
 const K=r11K;let k=K.dmg;
 if(K.low!==1&&p.hp<p.max*.3)k*=K.low;
 if(e.k===4)k*=K.boss;
 if(m.fHit108)k*=K.tf;
 const crit=o.call(this,e,d*k,t,force,melee);
 // 얼림: 10% · 같은 적은 4초에 한 번 · 0.6초(보스 제외)
 if(K.frost&&e.hp>0&&e.k!==4&&m.t>=(e.r11fz||0)&&Math.random()<.1){e.r11fz=m.t+240;e.stun=Math.max(e.stun||0,36);fx('ring',{x:e.x,y:e.y-30},12,'#9fe8ff',44)}
 // 연쇄 번개: 치명타 15% · 1.5초에 한 번까지
 if(crit&&K.storm&&!r11.zap&&m.t>=(m.r11zpT||0)&&Math.random()<.15){m.r11zpT=m.t+90;r11Zap(e,d)}
 return crit
})(damage);
hurt=(o=>function(e,n,wall,ball){if(!wall&&m&&r11K.hurt!==1)n*=r11K.hurt;return o.call(this,e,n,wall,ball)})(hurt);
goldMult104=(o=>function(){return o.apply(this,arguments)*r11K.gold})(goldMult104);
syncWall=(o=>function(w){o.call(this,w);if(r11K.wall!==1)w.max=Math.round(w.max*r11K.wall)})(syncWall);
strike9=(o=>function(w,d,e){if(w&&w!==p&&w.kind==='wall'&&r11K.wallDmg!==1)d*=r11K.wallDmg;return o.call(this,w,d,e)})(strike9);

// 웨이브 넘어감 감지 · 하루가 바뀌면 축복 다시 계산
r11Hooks.tick.push(()=>{
 if(!m||!r11Live())return;
 if(m.r11w==null){m.r11w=m.wave;return}
 if(m.wave!==m.r11w){const was=m.r11w;m.r11w=m.wave;if(m.wave===was+1)r11OnWave(was)}
 if(m.t%600===0)r11Recalc();
 // 성벽의 별: 무너지지 않은 벽은 초당 조금씩 저절로 수리
 if(r11K.wallRegen>0&&mode==='play'&&m.t%60===0&&m.walls)for(const w of m.walls)if(w.hp>0&&w.hp<w.max)w.hp=Math.min(w.max,w.hp+w.max*r11K.wallRegen)
});
r11Recalc();
