// ---- H38 카발식 타격감(12-19 사장님 추가 요청)
// 미세 역경직(히트스톱) · 날카로운 히트 스파크 · 피격 번쩍임 · 묵직+경쾌 타격음 · 콤보 크리티컬 진동
// 참고: 카발 온라인 콤보 모드(타이밍 맞춰 다음 기술을 이으면 더 세짐)와 타격 연출. 이름·그림·소리는 베끼지 않고 우리 방식으로.
// 60fps 원칙: 파티클은 고정 풀(오래된 것부터 덮어씀), 멈춤·소리·흔들림은 횟수 제한, 그림자·포탑 피해는 가볍게.
const R11_CW=96;                                   // 콤보 유지 시간(1.6초)
const R11_CH={a:12,b:48,ea:22,eb:34};              // 연계 창: 시전 뒤 0.2~0.8초, 완벽 0.37~0.57초
const r11hf={stop:0,stopCD:0,budget:12,combo:0,last:-999,best:0,pop:0,nextCC:15,lastFT:-9,lastBT:-99,critStopT:-99,ccStep:0,ccCD:0,armed:false,ccShow:-99,ccX:0,ccY:0,
 chain:0,chainT:-999,chainBonus:0,chainUntil:0,chainRate:'',chainShow:-99,press:-99,frameSp:0,frameStar:0,sndT:-9,critT:-9,kickT:-9,kx:0,ky:0,trauma:0,camClock:0,spClock:0,tierShow:-99,tierN:0};
const R11_HFCOL=[['#ffffff','#c9f7ff','#62dcff'],['#fff4cf','#ffc25e','#ff6a2a'],['#ffffff','#dcffcc','#5effa0']],
 R11_CRITCOL=['#ffffff','#8CF8FF','#3ab8e8'],R11_GUARDCOL=['#fff6c8','#ffd34a','#ff9a1e'],R11_HITSND=['hitS','hitM','hitA'];

// 타격음: 짧은 '딱'(경쾌) + 낮은 '쿵'(묵직) + 직업별 색(서리 금속, 별부름이 마력, 바람결 화살촉)
Object.assign(R11_SFX,{
 hitS:[.32,n=>{n.noise(0,.035,1,6500,3500,1,'hp');n.tone(0,2300,1500,.06,.22,'tri',40);n.tone(0,150,60,.14,.85,'sine',14);n.noise(0,.09,1,1800,500,.7,'lp');n.tone(.004,1650,1630,.22,.09,'sine',9);n.tone(.004,2730,2700,.18,.06,'sine',11);n.crunch(1.7)}],
 hitM:[.34,n=>{n.tone(0,170,55,.16,.9,'sine',12);n.noise(0,.12,1,2200,400,.8,'lp');n.noise(0,.03,1,7000,4000,.7,'hp');n.tone(.01,1900,2600,.12,.12,'sine',18);n.tone(.03,2900,3600,.1,.08,'sine',20);n.crunch(1.6)}],
 hitA:[.26,n=>{n.tone(0,340,120,.07,.6,'tri',30);n.noise(0,.05,1,3200,1200,.9,'bp');n.tone(0,110,55,.12,.75,'sine',16);n.noise(0,.02,1,8000,6000,.5,'hp');n.crunch(1.5)}],
 hitC:[.6,n=>{n.noise(0,.03,1,8000,5000,1,'hp');n.tone(0,110,34,.45,1,'sine',6);n.tone(0,220,80,.2,.5,'tri',14);n.noise(0,.22,1,3000,200,.9,'lp');for(const [f,g] of [[1250,.16],[2010,.12],[3230,.08]])n.tone(.005,f,f*.99,.4,g,'sine',7);n.crunch(1.9)}],
 hitCC:[1.1,n=>{n.noise(0,.04,1,9000,6000,1,'hp');n.tone(0,90,28,.9,1.2,'sine',3.5);n.tone(0,180,60,.4,.6,'tri',8);n.noise(0,.5,1,2600,140,1.1,'lp');for(const [f,g] of [[1568,.18],[2093,.14],[2637,.12],[3136,.1]])n.tone(.02,f,f,.8,g,'sine',4);n.noise(.03,.6,1,900,4200,.35,'bp',.08);n.crunch(2)}],
 chain:[.4,n=>{n.tone(0,1319,1319,.3,.32,'sine',7,.002);n.tone(.05,1976,1976,.3,.26,'sine',7,.002);n.noise(0,.02,1,9000,7000,.4,'hp')}]
});

// 고정 풀: 스파크 260개, 번쩍 별 40개
const R11_SPN=260,r11Sp=[],r11St=[],r11SpG=new Map();let r11SpI=0,r11StI=0;
for(let i=0;i<R11_SPN;i++)r11Sp.push({on:0,x:0,y:0,vx:0,vy:0,t:0,life:1,len:1,w:2,col:'#fff'});
for(let i=0;i<40;i++)r11St.push({on:0,x:0,y:0,t:0,life:1,r:1,col:'#fff',rot:0,ring:0});
function r11Spark(x,y,a,v,len,w,life,col){const s=r11Sp[r11SpI];r11SpI=(r11SpI+1)%R11_SPN;s.on=1;s.x=x;s.y=y;s.vx=Math.cos(a)*v;s.vy=Math.sin(a)*v;s.t=0;s.life=life;s.len=len;s.w=w;s.col=col}
function r11Star(x,y,r,life,col,rot,ring){const s=r11St[r11StI];r11StI=(r11StI+1)%r11St.length;s.on=1;s.x=x;s.y=y;s.r=r;s.t=0;s.life=life;s.col=col;s.rot=rot;s.ring=ring?1:0}

// 미세 역경직: 판 전체를 몇 프레임 멈춤(그림은 계속). 예산제라 난전에서도 초당 6프레임 넘게 멈추지 않음
function r11Stop(n){
 if(!m||mode!=='play'||trial10.active||r11hf.stop>0)return;
 if(m.t<r11hf.stopCD&&n<5)return;
 n=Math.min(n,Math.floor(r11hf.budget));if(n<=0)return;
 r11hf.stop=n;r11hf.budget-=n;r11hf.stopCD=m.t+n+6
}
// 화면 진동: 맞은 방향으로 툭 밀렸다 돌아오는 킥 + 큰 타격은 트라우마 흔들림. '진동' 설정(H)을 따름
function r11Kick(dx,dy,amt,trauma){if(!shakeOn)return;r11hf.kx+=dx*amt;r11hf.ky+=dy*amt;r11hf.trauma=Math.min(1,r11hf.trauma+trauma)}
function r11Rumble(strong,weak,ms){
 if(!shakeOn||!navigator.getGamepads)return;
 try{for(const g of navigator.getGamepads())if(g&&g.vibrationActuator&&g.vibrationActuator.playEffect)g.vibrationActuator.playEffect('dual-rumble',{startDelay:0,duration:ms,weakMagnitude:weak,strongMagnitude:strong}).catch(()=>{})}catch(e){}
}
function r11CamFx(){
 const dt=Math.min(3,Math.max(0,(clock-(r11hf.camClock||clock))*60));r11hf.camClock=clock;
 const f=Math.pow(.74,dt);r11hf.kx*=f;r11hf.ky*=f;r11hf.trauma=Math.max(0,r11hf.trauma-.04*dt);
 if(!shakeOn)return [0,0];
 const s=r11hf.trauma*r11hf.trauma*12,j=clock*60;
 return [r11hf.kx+s*(Math.sin(j*1.71)+.5*Math.sin(j*3.13))/1.5,r11hf.ky+s*(Math.sin(j*2.29+1)+.5*Math.sin(j*4.07))/1.5]
}
// 콤보·연계 작은 보너스(자동 사냥도 콤보는 똑같이 받음, 연계만 손으로 누를 때)
function r11HfMul(){
 let k=1;if(m.t-r11hf.last<=R11_CW)k+=Math.min(.1,r11hf.combo/2000);
 if(r11hf.chainBonus&&m.t<r11hf.chainUntil&&(r11SkillCtx()||m.fHit108))k+=r11hf.chainBonus;
 return k
}
function r11CastStop(k){return k===8?5:k===10?4:role===0?3:2}

// 맞을 때마다(성공한 피해만) 호출
function r11Impact(e,dealt,crit,t,cc){
 if(!m||mode!=='play'||m.structure)return;
 const ghost=!!m.ghost102,own=!ghost,skill=own&&(r11SkillCtx()||!!m.fHit108),boss=e.k===4||e.judge!=null,block=e.block===6;
 const off=(typeof dmgOffset!=='undefined'&&dmgOffset[e.k])||28,x=e.x-Math.cos(t)*12,y=e.y-off;
 const pal=cc||crit?R11_CRITCOL:block?R11_GUARDCOL:R11_HFCOL[role];
 // 1) 날카로운 히트 스파크(맞은 방향으로 튐 + 가끔 뒤로)
 let n=ghost?2:cc?16:crit?9:skill?5:3;n=Math.min(n,36-r11hf.frameSp);
 if(n>0){r11hf.frameSp+=n;const spread=cc?6.2:crit?2.4:1.8,v0=cc?9:crit?7:5;
  for(let i=0;i<n;i++){const a=t+(Math.random()-.5)*spread+(i%5===4?Math.PI:0),v=v0+Math.random()*(cc?9:6);
   r11Spark(x,y,a,v,(cc?36:crit?26:15)+Math.random()*10,cc||crit?3.4:2,(cc?17:11)+Math.random()*6,pal[i%3])}}
 // 2) 번쩍 별(4갈래 섬광) — 기술·치명타만
 if(r11hf.frameStar<5&&(skill||crit)){r11hf.frameStar++;r11Star(x,y,cc?104:crit?62:boss?48:38,cc?18:crit?12:8,pal[1],(Math.random()-.5)*.5,cc||crit)}
 // 3) 피격 번쩍임: 몸 전체가 하얗게 한 번 '번쩍'
 if(!softFlash&&(skill||crit)){e.flash=Math.max(e.flash||0,4);e.flashEnd=Math.max(e.flashEnd||0,clock+.08);e.r11fl=clock+(cc?.1:crit?.065:.045)}
 if(crit&&!boss&&!e.rush&&e.vx!=null){e.vx*=1.5;e.vy*=1.5}
 if(!own)return;
 // 4) 콤보: 맞힌 '공격' 수(기술 1번 = 1, 필살 타격 순간마다 1, 평타·패시브는 0.3초에 1). 난전에서 숫자가 폭주하지 않게
 let add=0;const cst=m.r11cast;
 if(r11SkillCtx()&&cst&&!cst.cb&&m.t-cst.t<90){cst.cb=1;add=1}
 else if(m.fHit108){if(m.t!==r11hf.lastFT){r11hf.lastFT=m.t;add=1}}
 else if(m.t-r11hf.lastBT>=18){r11hf.lastBT=m.t;add=1}
 if(add){
  if(m.t-r11hf.last>R11_CW)r11ComboEnd();
  r11hf.combo++;r11hf.pop=1;if(r11hf.combo>r11hf.best)r11hf.best=r11hf.combo;
  const tiers=[10,30,50,100,200,300,500,1000];if(r11hf.combo===tiers[r11hf.tierN]){r11hf.tierN++;r11hf.tierShow=m.t;r11Sfx('chain',.7,0,1.25);r11Stat('comboTier',r11hf.combo,true)}
  if(!r11hf.armed&&r11hf.combo>=r11hf.nextCC&&m.t>=r11hf.ccCD)r11hf.armed=true
 }
 r11hf.last=m.t;
 // 5) 미세 역경직
 let stop=0;
 if(cc)stop=6;else if(crit&&skill&&m.t>=r11hf.critStopT){r11hf.critStopT=m.t+30;stop=boss?4:3}
 else if(skill&&m.r11cast&&!m.r11cast.hs&&m.t-m.r11cast.t<40){m.r11cast.hs=1;stop=r11CastStop(m.r11cast.k)}
 if(e.hp<=0&&e.rank===2)stop=Math.max(stop,4);
 if(stop)r11Stop(stop);
 // 6) 타격음: 경쾌한 '딱' + 묵직한 '쿵' (난전에선 일정 간격으로만)
 if(cc)r11Sfx('hitCC',1);
 else if(crit){if(m.t>=r11hf.critT){r11hf.critT=m.t+6;r11Sfx('hitC',.85,0,.95+Math.random()*.1)}}
 else if(skill&&m.t>=r11hf.sndT){r11hf.sndT=m.t+4;r11Sfx(R11_HITSND[role],.62,0,.93+Math.random()*.14)}
 // 7) 화면 진동
 const dx=Math.cos(t),dy=Math.sin(t);
 if(cc)r11Kick(dx,dy,9,.6);
 else if(crit&&m.t>=r11hf.kickT){r11hf.kickT=m.t+8;r11Kick(dx,dy,3.6,.15)}
 else if(skill&&m.r11cast&&!m.r11cast.kk){m.r11cast.kk=1;r11Kick(dx,dy,2.2,.05)}
 // 8) 콤보 크리티컬 마무리 연출
 if(cc){r11hf.ccShow=m.t;r11hf.ccX=x;r11hf.ccY=y;r11Rumble(.9,.6,120);r11Flash('#8CF8FF',.16,10);
  r11Star(x,y,150,22,'#ffffff',Math.PI/4,true);r11Stat('comboCrit',1)}
 else if(crit)r11Rumble(.35,.25,60)
}
function r11ComboEnd(){
 if(r11hf.combo>=10)r11Stat('comboMax',r11hf.combo,true);
 r11hf.combo=0;r11hf.armed=false;r11hf.nextCC=15;r11hf.ccStep=0;r11hf.tierN=0
}
// 피해 계산 직전: 콤보 크리티컬이 장전돼 있으면 이번 기술 타격을 확정 치명타 + 25%
function r11CCWanted(){return r11hf.armed&&!m.ghost102&&!m.structure&&(r11SkillCtx()||!!m.fHit108)}
function r11CCFired(){r11hf.armed=false;r11hf.ccStep++;r11hf.nextCC=r11hf.combo+12+6*Math.min(8,r11hf.ccStep);r11hf.ccCD=m.t+150}

// 연계(카발 콤보 모드 참고): 기술을 손으로 쓴 뒤 '연계 막대'가 차는 동안 다음 기술을 누르면 연계 +1
function r11OnCast(c){
 if(!c||!m)return;
 const manual=m.t-r11hf.press<=2;if(!manual)return;
 const dt=m.t-r11hf.chainT;
 if(r11hf.chainT>0&&dt>=R11_CH.a&&dt<=R11_CH.b){
  const ex=dt>=R11_CH.ea&&dt<=R11_CH.eb;r11hf.chain=Math.min(5,r11hf.chain+1);r11hf.chainRate=ex?'완벽':'좋음';
  r11hf.chainBonus=Math.min(.2,(ex?.06:.03)*r11hf.chain);r11hf.chainUntil=m.t+(c.k===8||c.k===10?260:110);r11hf.chainShow=m.t;r11Sfx('chain',ex?.85:.6,0,1+.07*r11hf.chain);
  if(ex){r11Stat('chainEx',1);r11Kick(0,-1,1.6,.04)}r11Stat('chainMax',r11hf.chain,true)
 }else{if(dt>R11_CH.b)r11hf.chain=0;r11hf.chainBonus=0}
 r11hf.chainT=m.t
}
r11Hooks.key.unshift(code=>{if(mode==='play'&&/^Key[QWERTF]$/.test(code))r11hf.press=m.t;return false});
r11Hooks.tick.push(()=>{
 if(mode!=='play')return;
 r11hf.budget=Math.min(12,r11hf.budget+.08);r11hf.frameSp=0;r11hf.frameStar=0;
 if(r11hf.combo&&m.t-r11hf.last>R11_CW+24)r11ComboEnd();
 if(r11hf.chain&&m.t-r11hf.chainT>R11_CH.b+40)r11hf.chain=0
});

// ---- 그리기(월드): 스파크·번쩍 별 — 실제 시간으로 움직여 역경직 중에도 튀어나감
function r11HitArt(){
 const dt=Math.min(3,Math.max(0,(clock-(r11hf.spClock||clock))*60));r11hf.spClock=clock;
 const G=r11SpG;G.clear();
 for(const s of r11Sp){
  if(!s.on)continue;s.t+=dt;if(s.t>=s.life){s.on=0;continue}
  const f=Math.pow(.84,dt);s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=f;s.vy*=f;s.vy+=.12*dt;
  const k=1-s.t/s.life,L=s.len*(.3+.7*k),sp=Math.hypot(s.vx,s.vy)||1,key=s.col+(s.w>2.5?'|b':'|a');
  let g=G.get(key);if(!g){g=[];G.set(key,g)}g.push(s.x,s.y,s.x-s.vx/sp*L,s.y-s.vy/sp*L)
 }
 let any=G.size>0;for(const s of r11St)if(s.on){any=true;break}
 if(!any)return;
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 for(const [key,a] of G){
  const big=key.endsWith('b');c.beginPath();for(let i=0;i<a.length;i+=4){c.moveTo(a[i],a[i+1]);c.lineTo(a[i+2],a[i+3])}
  c.strokeStyle=key.slice(0,-2);c.lineWidth=big?4.2:2.4;c.stroke();c.strokeStyle='rgba(255,255,255,.92)';c.lineWidth=big?1.6:1;c.stroke()
 }
 for(const s of r11St){
  if(!s.on)continue;s.t+=dt;if(s.t>=s.life){s.on=0;continue}
  const k=s.t/s.life,a=1-k,R=s.r*(.5+.7*Math.min(1,k*3.2)),w=Math.max(1.2,s.r*.085*a),r2=R*.42;
  c.save();c.translate(s.x,s.y);c.rotate(s.rot);c.globalAlpha=Math.min(1,a*1.3);c.fillStyle=s.col;c.beginPath();
  for(let q=0;q<4;q++){const u=q*Math.PI/2,cu=Math.cos(u),su=Math.sin(u);c.moveTo(-su*w,cu*w);c.lineTo(cu*R,su*R);c.lineTo(su*w,-cu*w)}
  for(let q=0;q<4;q++){const u=q*Math.PI/2+Math.PI/4,cu=Math.cos(u),su=Math.sin(u),w2=w*.6;c.moveTo(-su*w2,cu*w2);c.lineTo(cu*r2,su*r2);c.lineTo(su*w2,-cu*w2)}
  c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(0,0,Math.max(2,s.r*.16*a),0,TAU);c.fill();
  if(s.ring){c.strokeStyle=s.col;c.lineWidth=3.2*a;c.beginPath();c.arc(0,0,s.r*(.25+1.05*k),0,TAU);c.stroke()}
  c.restore()
 }
 c.restore()
}
(r11Hooks.world||(r11Hooks.world=[])).push(r11HitArt);

// ---- 그리기(화면): 콤보 숫자 · 콤보 크리티컬 · 연계 막대
function r11ComboHUD(){
 if(!m||(mode!=='play'&&mode!=='pause'))return;
 const age=m.t-r11hf.last,n=r11hf.combo;r11hf.pop*=.85;
 if(n>=3&&age<=R11_CW+24){
  const a=age>R11_CW?1-(age-R11_CW)/24:1,x=1576,y=r11.comboY||268;
  const col=n<10?'#f4efe2':n<30?'#ffd86b':n<100?'#ffa040':n<300?'#8CF8FF':r11Rainbow();
  c.save();c.globalAlpha=Math.max(0,a);c.translate(x,y);const s=1+.3*r11hf.pop;c.scale(s,s);
  txt(String(n),0,0,n>=100?50:44,col,'right',serif,900,5);
  txt('콤보',0,32,17,'#f1e6c8','right',serif,800,4);
  const k=Math.max(0,1-age/R11_CW);rect(-118,44,118,5,'rgba(0,0,0,.55)');rect(-118*k,44,118*k,5,col);
  if(r11hf.armed){c.globalAlpha=.6+.4*Math.sin(clock*14);txt('◆ 콤보 크리티컬 준비',0,66,14,'#8CF8FF','right',serif,800,4)}
  c.restore()
 }
 const ca=m.t-r11hf.ccShow;
 if(ca>=0&&ca<56){
  const k=ca/56,s=ca<6?1.6-.1*ca:1,a=ca>40?1-(ca-40)/16:1;
  c.save();c.globalAlpha=a;c.translate(800,206);c.scale(s,s);
  txt('콤보 크리티컬!',0,0,40,'#8CF8FF','center',serif,900,6);
  c.globalAlpha=a*.85;txt('확정 치명타 · 피해 +25%',0,34,16,'#e8fdff','center',serif,700,4);c.restore()
 }
 const ta=m.t-r11hf.tierShow;
 if(ta>=0&&ta<70&&r11hf.tierN>0){c.save();c.globalAlpha=ta>50?1-(ta-50)/20:1;txt('콤보 '+[10,30,50,100,200,300,500,1000][r11hf.tierN-1]+'!',1576,(r11.comboY||268)-48,22,'#ffd86b','right',serif,900,5);c.restore()}
 r11ChainHUD()
}
function r11ChainHUD(){
 const dt=m.t-r11hf.chainT,show=m.t-r11hf.chainShow;
 if(r11hf.chainT<0||dt>R11_CH.b+6){if(show>=0&&show<40)r11ChainPop(show);return}
 const W=260,x=800-W/2,y=r11.chainY||700,u=W/(R11_CH.b+6);
 c.save();c.globalAlpha=.92;
 rect(x-2,y-2,W+4,14,'rgba(6,8,14,.75)');
 rect(x+R11_CH.a*u,y,(R11_CH.b-R11_CH.a)*u,10,'rgba(98,220,255,.38)');
 rect(x+R11_CH.ea*u,y,(R11_CH.eb-R11_CH.ea)*u,10,'rgba(255,214,107,.85)');
 const mx=x+Math.min(dt,R11_CH.b+6)*u;rect(mx-2,y-5,4,20,'#ffffff');
 txt('연계',x-10,y+6,15,'#e8f7ff','right',serif,800,4);
 if(r11hf.chain)txt('×'+r11hf.chain,x+W+10,y+6,17,'#ffd86b','left',serif,900,4);
 c.restore();
 if(show>=0&&show<40)r11ChainPop(show)
}
function r11ChainPop(a){
 const y=(r11.chainY||700)-26,ex=r11hf.chainRate==='완벽',s=a<5?1.35-.07*a:1;
 c.save();c.globalAlpha=a>28?1-(a-28)/12:1;c.translate(800,y);c.scale(s,s);
 txt((ex?'완벽! ':'좋음! ')+'연계 ×'+r11hf.chain,0,0,ex?26:21,ex?'#ffd86b':'#9ff0ff','center',serif,900,5);c.restore()
}
r11Hooks.over.push(r11ComboHUD);
function r11ResetHF(){Object.assign(r11hf,{stop:0,combo:0,last:-999,armed:false,nextCC:15,ccStep:0,chain:0,chainT:-999,ccShow:-99,tierShow:-99,tierN:0,kx:0,ky:0,trauma:0});for(const s of r11Sp)s.on=0;for(const s of r11St)s.on=0}
