// ---- H19 그림자 동료: 실제로 저장된(플레이한) 직업만, 65% 투명, 적극 추격·벽 넘기·무기 휘두르기·진짜 기술 효과, 피해 50%
// 그림자 수만큼 적 체력이 올라감(0명 ×1, 1명 ×1.12, 2명 ×1.24 — 그림자가 넣는 피해만큼만) — r11ShadowPressure
function r11SavedShadows(){const out=[];for(let i=0;i<3;i++){const a=memory.heroes?.[i];if(i!==role&&a&&a.level)out.push(i)}return out}
function r11ShadowPressure(){return 1+.12*(m&&m.allies108?m.allies108.length:0)}
const R11_GS=.78;                         // 그림자 크기(플레이어 1)
const R11_GR=[92,250,330];                // 사거리: 서리(근접)·별부름이·바람결
const R11_GCD=[24,40,32];                 // 기본 공격 간격(틱)
const R11_GBIG=[300,320,290];             // 큰 기술 간격(틱)
const R11_GCOL=['#8ff3ff','#ff9a5c','#9dffc4'];
function ghostStart(){
 m.echo=null;m.allies108=[];accessory108.clear();m.r11gShots=[];m.r11gFx=[];
 for(const i of r11SavedShadows()){
  const a=memory.heroes[i],side=m.allies108.length?1:-1;
  m.allies108.push({role:i,x:O9+side*110,y:O9+24,tier:a.visualTier||0,power:a.power108||oldPower108(i,a.level),side,base:a.base108||65,
   target:-1,next:m.t+30,spell:m.t+150+(side>0?60:0),dir:side>0?2:6,walk:0,hit:0,rank:a.skills?.[0]||1,lv:a.level||1,r11:1})
 }
 for(const a of m.allies108)fx('ring',{x:a.x,y:a.y},16,R11_GCOL[a.role],70)
}
function r11GDmg(a,e,base,t,force=5){
 if(!e||!(e.hp>0))return;
 m.ghost102=true;try{damage(e,.5*a.power*base,t,force)}finally{m.ghost102=false}
}
function r11GFix(a){ // 예전 저장에서 온 그림자도 새 칸을 갖게
 if(a.r11)return;a.r11=1;a.next??=m.t+30;a.spell??=m.t+150;a.walk??=0;a.rank??=1;a.base??=65;a.power=a.power||1
}
function r11GPick(a,L){
 let best=null,score=1e9;const lead=L[0];
 for(const e of m.en){
  if(!targetable(e))continue;
  let d=dist(e,a)+.25*dist(e,p)+.06*dist(e,m.heart);
  if(e.id===a.target)d-=130;
  if(e.tgt&&e.tgt.kind==='wall')d-=90;
  if(e.k===4)d-=70;
  if((e.x-O9)*a.side<0)d+=60;
  if(a!==lead&&e.id===lead.target)d+=110;
  if(d<score){score=d;best=e}
 }
 return best
}
// 이동: 서 있는 벽을 지나가려 하면 도약해서 넘음(플레이어 대시 넘기와 같은 호)
function r11GMove(a,tx,ty,sp,goalSide){
 const o={x:a.x,y:a.y},t=Math.atan2(ty-a.y,tx-a.x),d=Math.hypot(tx-a.x,ty-a.y),s=Math.min(d,sp);
 if(s<.3)return;a.x+=cos(t)*s;a.y+=sin(t)*s;a.walk++;
 for(const w of m.walls||[]){
  if(!w.hp)continue;const i=w.i,ex=ext104(i)+R11_TW*.5;
  if(Math.abs(along104(i,a))>ex&&Math.abs(along104(i,o))>ex)continue;
  const s0=sd104(i,o),s1=sd104(i,a),crossed=(s0<0)!==(s1<0)||Math.abs(s1)<R11_WT;
  if(!crossed)continue;
  const want=goalSide?goalSide(i):0; // 목표가 벽 건너편이면 넘고, 아니면 이쪽에 머묾
  if(want&&(want<0)!==(s0<0)){a.x=o.x;a.y=o.y;r11GVault(a,i,s0);return}
  setSd104(i,a,s0<0?-R11_WT:R11_WT)
 }
}
function r11GVault(a,i,s0){
 const al=along104(i,a),to={x:a.x,y:a.y};setSd104(i,to,s0<0?R11_WT+46:-(R11_WT+46));
 const ex=ext104(i)-10;if(DX[i])to.y=O9+clamp(al,-ex,ex);else to.x=O9+clamp(al,-ex,ex);
 a.vault={x0:a.x,y0:a.y,x1:to.x,y1:to.y,t0:m.t,dur:18};a.dir=compass(Math.atan2(to.y-a.y,to.x-a.x));
 if(r11OnScreen(a,40))r11Sfx('vault',.3);fx('ring',{x:a.x,y:a.y},12,R11_GCOL[a.role],50)
}
function r11GVaultStep(a){
 const v=a.vault,u=Math.min(1,(m.t-v.t0)/v.dur),e=u<.5?2*u*u:1-2*(1-u)*(1-u);
 a.x=v.x0+(v.x1-v.x0)*e;a.y=v.y0+(v.y1-v.y0)*e;a.lift=66*Math.sin(Math.PI*u);
 if(u>=1){a.lift=0;a.vault=null;fx('ring',{x:a.x,y:a.y},12,R11_GCOL[a.role],64)}
}
function ghostStep(){
 const L=m.allies108;if(!L||!L.length)return;
 m.r11gShots??=[];m.r11gFx??=[];
 r11GShotsStep();
 for(const a of L){
  r11GFix(a);
  if(a.trail&&a.trail.length&&(m.t%2===0||!a.dash))a.trail.shift();
  if(a.vault){r11GVaultStep(a);continue}
  if(a.castAt&&m.t>=a.castAt){const g=a.goal&&a.goal.hp>0?a.goal:null;a.castAt=0;r11GBig(a,g)}
  if(a.strikeAt&&m.t>=a.strikeAt){a.strikeAt=0;r11GStrike(a)}
  if(m.t>=(a.pick||0)||!a.goal||!(a.goal.hp>0)){const g=r11GPick(a,L);a.goal=g;a.target=g?g.id:-1;a.pick=m.t+15}
  const g=a.goal&&a.goal.hp>0?a.goal:null,R=R11_GR[a.role],busy=a.castAt>m.t||m.t-(a.atk0??-99)<8;
  if(!g){ // 적이 없으면 플레이어 곁을 따라다님
   const fx0=p.x+a.side*96,fy0=p.y+26,d=Math.hypot(fx0-a.x,fy0-a.y);
   if(d>24){r11GMove(a,fx0,fy0,d>420?11:d>160?7:4.5,i=>sd104(i,{x:fx0,y:fy0})<0?-1:1);a.dir=compass(Math.atan2(fy0-a.y,fx0-a.x))}
   else a.dir=p.compass??a.dir;
   continue
  }
  const d=dist(a,g),t=angle(a,g),side=i=>sd104(i,g)<0?-1:1;
  if(!busy)a.dir=compass(t);
  // 멀면 짧게 질주(잔상), 가까우면 붙거나(서리) 사거리를 지키며 맴돎(별부름이·바람결)
  if(!a.dash&&d>380&&m.t>=(a.dashCD||0)){a.dash=10;a.dashCD=m.t+80;if(r11OnScreen(a,60))r11Sfx('swish',.25,0,1.3)}
  if(a.dash>0){a.dash--;(a.trail??=[]).push({x:a.x,y:a.y-(a.lift||0),dir:a.dir});if(a.trail.length>5)a.trail.shift();r11GMove(a,g.x,g.y,15,side)}
  else if(busy){}
  else if(a.role===0){if(d>R-14)r11GMove(a,g.x-cos(t)*(R-30),g.y-sin(t)*(R-30),6.6,side)}
  else{
   if(d>R)r11GMove(a,g.x,g.y,6.2,side);
   else{a.orbit=(a.orbit??Math.random()*TAU)+.022*a.side;const r=d<R*.55?R*.8:Math.min(d,R*.85),ox=g.x-cos(a.orbit)*r,oy=g.y-sin(a.orbit)*r*.7;r11GMove(a,ox,oy,d<R*.55?5:3.2,side)}
  }
  // 공격
  if(busy||a.dash>0)continue;
  if(m.t>=a.spell&&d<R+140){a.spell=m.t+R11_GBIG[a.role];a.castAt=m.t+12;a.castN=(a.castN||0)+1;a.lead=cos(t)>=0?1:-1;if(r11OnScreen(a,60))r11Sfx(a.role===0?'frostcast':a.role===1?'fire':'gravity',.3);continue}
  if(m.t>=a.next&&d<=R+22){
   a.next=m.t+R11_GCD[a.role]*(.9+.2*Math.random());a.atk0=m.t;a.atkLen=a.role===0?14:12;a.lead=cos(t)>=0?1:-1;a.t=t;
   a.row=a.role===0?((a.row|0)+1)%3:0;
   if(a.role===0)a.strikeAt=m.t+4;
   else r11GShot(a,g,a.role===1?'fire':'arrow')
  }
 }
}
// 서리 기본 공격: 앞쪽 반원 베기
function r11GStrike(a){
 const t=a.t??0,cx=a.x+cos(t)*46,cy=a.y+sin(t)*30;let n=0;
 for(const e of m.en)if(e.hp>0&&dist(e,{x:cx,y:cy})<82+(e.rad||0)&&cos(angle(a,e)-t)>-.1){r11GDmg(a,e,e===a.goal?a.base:a.base*.6,t,6);e.frost=Math.max(e.frost||0,24);n++}
 m.r11gFx.push({kind:'slash',x:a.x,y:a.y,t,t0:m.t,len:11,flip:a.row%2?-1:1,col:R11_GCOL[0]});
 if(n&&r11OnScreen(a,40))r11Sfx('slash',.28,0,1.15)
}
// 별부름이 불덩이·바람결 화살(진짜로 날아가서 맞음)
function r11GShot(a,g,kind,base,col){
 const sx=a.x+a.lead*22,sy=a.y-58,d=Math.hypot(g.x-sx,g.y-30-sy);
 m.r11gShots.push({kind,a,g,sx,sy,x:sx,y:sy,lx:g.x,ly:g.y,t0:m.t,dur:kind==='fire'?Math.max(8,d/19):Math.max(5,d/34),tr:[],base:base??(kind==='fire'?91:94),col:col||R11_GCOL[a.role]});
 if(r11OnScreen(a,40))r11Sfx(kind==='fire'?'fire':'arrow',.18,0,1.2)
}
function r11GShotsStep(){
 const S=m.r11gShots;
 for(let i=S.length-1;i>=0;i--){const s=S[i];
  if(s.g&&s.g.hp>0){s.lx=s.g.x;s.ly=s.g.y}
  const u=Math.min(1,(m.t-s.t0)/s.dur),tx=s.lx,ty=s.ly-30;
  s.x=s.sx+(tx-s.sx)*u;s.y=s.sy+(ty-s.sy)*u-(s.kind==='fire'?Math.sin(u*PI)*34:Math.sin(u*PI)*8);
  s.tr.push(s.x,s.y);if(s.tr.length>18)s.tr.splice(0,2);
  if(u<1)continue;
  S.splice(i,1);const at={x:tx,y:ty+30},t=Math.atan2(ty-s.sy,tx-s.sx);
  if(s.kind==='fire'){
   for(const e of m.en)if(e.hp>0&&dist(e,at)<64+(e.rad||0))r11GDmg(s.a,e,e===s.g?s.base:s.base*.45,angle(at,e),5);
   fx('burst',at,12,'#ff9a3a',62);if(r11OnScreen(at,40))r11Sfx('boom',.14,0,1.5)
  }else{
   if(s.g&&s.g.hp>0)r11GDmg(s.a,s.g,s.base,t,5);else for(const e of m.en)if(e.hp>0&&dist(e,at)<40){r11GDmg(s.a,e,s.base,t,5);break}
   m.r11gFx.push({kind:'spark',x:at.x,y:at.y-30,t0:m.t,len:9,col:s.col});if(r11OnScreen(at,40))r11Sfx('arrowhit',.16)
  }
 }
}
// ---- 큰 기술: 서리=빙룡 일섬(얼음 초승달 파도), 별부름이=화염 기둥/튕기는 불덩이, 바람결=중력 화살/프리즘 연사
function r11GBig(a,g){
 const k=1+.075*a.rank,S=.78;
 if(!g){g=r11GPick(a,m.allies108);if(!g)return}
 const t=angle(a,g);a.atk0=m.t;a.atkLen=16;a.row=a.role===0?2:1;a.lead=cos(t)>=0?1:-1;a.t=t;
 if(a.role===0){r11Seq.push({kind:'g',ghost:1,a,k,S,t0:m.t,x:a.x,y:a.y-30,t,hit:new Set(),spikes:[],tick:r11GFrostTick,art:r11TFrostArt});if(r11OnScreen(a,80))r11Sfx('slash',.4)}
 else if(a.role===1){
  if(a.castN%3){ // 화염 기둥 2개: 대상과 그 근처에서 가장 붐비는 곳
   let q=null,best=0;for(const e of m.en)if(e.hp>0&&e!==g&&dist(e,g)>110&&dist(e,g)<300){let n=0;for(const f of m.en)if(f.hp>0&&dist(e,f)<110)n++;if(n>best){best=n;q=e}}
   r11Seq.push({kind:'g',ghost:1,a,k,S,t0:m.t,x:g.x,y:g.y,len:66,tick:r11GPillarTick,art:r11PillarArt});
   if(q)r11Seq.push({kind:'g',ghost:1,a,k,S,t0:m.t+8,x:q.x,y:q.y,len:66,tick:r11GPillarTick,art:r11PillarArt})
  }else r11Seq.push({kind:'g',ghost:1,a,k,S,t0:m.t,x:a.x,y:a.y-60,from:{x:a.x,y:a.y-60},to:g,left:3,hop:0,hopT:m.t,trail:[],hitIds:new Set(),tick:r11GFireTick,art:r11TFireArt})
 }else{
  if(a.castN%2)r11Seq.push({kind:'g',ghost:1,a,k,S,t0:m.t,x:a.x,y:a.y-40,sx:a.x,sy:a.y-40,gx:g.x,gy:g.y,tick:r11GGravTick,art:r11TGravArt});
  else{ // 프리즘 연사: 가까운 적 다섯에게 무지개 화살
   const near=m.en.filter(e=>e.hp>0&&dist(e,a)<R11_GR[2]+180).sort((u,v)=>dist(u,a)-dist(v,a)).slice(0,5);
   near.forEach((e,j)=>r11GShot(a,e,'arrow',130*k,R11_PRISM[(j*2)%7]));if(r11OnScreen(a,60))r11Sfx('prism',.3)
  }
 }
}
function r11GFrostTick(s){
 const a=m.t-s.t0,S=s.S,len=520,sp=30,d=Math.min(len,a*sp),x=s.x+cos(s.t)*d,y=s.y+sin(s.t)*d;s.hx=x;s.hy=y;
 if(d<len){
  for(const e of m.en)if(e.hp>0&&!s.hit.has(e.id)&&dist(e,{x,y:y+30})<95*S+40){s.hit.add(e.id);r11GDmg(s.a,e,160*s.k,s.t,6);e.frost=Math.max(e.frost||0,60)}
  if(a%3===0)s.spikes.push({x:x+(Math.random()-.5)*60,y:y+30+(Math.random()-.5)*30,t0:m.t+4})
 }
 for(const q of s.spikes)if(m.t-q.t0===0)for(const e of m.en)if(e.hp>0&&abs(e.x-q.x)<46&&abs(e.y-q.y)<30)r11GDmg(s.a,e,40*s.k,-PI/2,2);
 const end=Math.ceil(len/sp)+2;
 if(a===end){if(r11OnScreen({x:s.hx,y:s.hy},80)){r11Sfx('shatter',.35);r11Shake(3)}for(const e of m.en)if(e.hp>0&&dist(e,{x:s.hx,y:s.hy+30})<150*S)r11GDmg(s.a,e,200*s.k,s.t,8);fx('burstIce',{x:s.hx,y:s.hy+30},16,'#c8faff',110)}
 return a>end+30
}
function r11GPillarTick(s){
 const a=m.t-s.t0;
 if(a===18){if(r11OnScreen(s,80)){r11Sfx('pillar',.42);r11Shake(3)}fx('melt',s,60,'#ff8453',90*s.S);const R=150*s.S;for(const e of m.en)if(e.hp>0&&dist(e,s)<R+(e.rad||0)){r11GDmg(s.a,e,230*s.k,angle(s,e),8);e.burn9=m.t+90}}
 return a>s.len
}
function r11GFireTick(s){
 const a=m.t-s.hopT,HOP=9;
 if(!s.to||s.to.hp<=0){let best=null,d=420;for(const e of m.en)if(e.hp>0&&!s.hitIds.has(e.id)&&dist(e,s)<d){d=dist(e,s);best=e}s.to=best;if(!best){s.done=s.done||m.t;return m.t-s.done>24}}
 const k=Math.min(1,a/HOP);s.x=s.from.x+(s.to.x-s.from.x)*k;s.y=s.from.y+(s.to.y-30-s.from.y)*k-sin(k*PI)*70;
 s.trail.push({x:s.x,y:s.y,t:m.t});if(s.trail.length>22)s.trail.shift();
 if(k>=1){
  const R=80*s.S+30;if(r11OnScreen(s,60))r11Sfx('bounce',.35);
  for(const e of m.en)if(e.hp>0&&dist(e,s.to)<R){r11GDmg(s.a,e,(e===s.to?200:100)*s.k,angle(s.to,e),6);e.burn9=m.t+100}
  fx('burst',s.to,12,'#ffb347',R);(s.embers??=[]).push({x:s.to.x,y:s.to.y-30,t0:m.t});
  s.hitIds.add(s.to.id);s.hop++;s.left--;s.from={x:s.x,y:s.y};s.hopT=m.t;
  let best=null,d=380;for(const e of m.en)if(e.hp>0&&e!==s.to&&!s.hitIds.has(e.id)&&dist(e,s.to)<d){d=dist(e,s.to);best=e}
  if(s.left<=0||!best){if(r11OnScreen(s,60)){r11Sfx('boom',.4);r11Shake(4)}for(const e of m.en)if(e.hp>0&&dist(e,s.to)<R*1.7)r11GDmg(s.a,e,240*s.k,angle(s.to,e),8);fx('burst',s.to,18,'#ff7a2a',R*1.8);s.boomAt={x:s.to.x,y:s.to.y,t0:m.t};s.to=null;s.done=m.t;return false}
  s.to=best
 }
 return false
}
function r11GGravTick(s){
 const a=m.t-s.t0,S=s.S,fly=14;
 if(a<=fly){const k=a/fly;s.x=s.sx+(s.gx-s.sx)*k;s.y=s.sy+(s.gy-30-s.sy)*k;return false}
 const b=a-fly,R=240*S+60,L=40;
 if(b===0&&r11OnScreen({x:s.gx,y:s.gy},80))r11Sfx('gravity',.4);
 if(b<L){for(const e of m.en)if(e.hp>0&&e.k!==4&&dist(e,{x:s.gx,y:s.gy})<R){const d=dist(e,{x:s.gx,y:s.gy})||1,pull=Math.min(d,5+3*S);e.x+=(s.gx-e.x)/d*pull;e.y+=(s.gy-e.y)/d*pull;if(b%10===0)r11GDmg(s.a,e,30*s.k,angle(e,{x:s.gx,y:s.gy}),0)}}
 if(b===L){if(r11OnScreen({x:s.gx,y:s.gy},80)){r11Sfx('boom',.4);r11Shake(4)}for(const e of m.en)if(e.hp>0&&dist(e,{x:s.gx,y:s.gy})<R*1.1){r11GDmg(s.a,e,320*s.k,angle({x:s.gx,y:s.gy},e),10);e.r11stun=m.t+40}}
 return b>L+26
}
// ---- 그림
const r11GTint=new WeakMap();
function r11GSil(fr,col){ // 직업 색 실루엣(4px 두께) — 한 번 굽고 재사용
 let o=r11GTint.get(fr);if(!o){o={};r11GTint.set(fr,o)}
 let cv=o[col];if(cv)return cv;
 const w=fr.a.width,h=fr.a.height;cv=document.createElement('canvas');cv.width=w+8;cv.height=h+8;const g=cv.getContext('2d');
 for(const [dx,dy] of [[0,4],[8,4],[4,0],[4,8],[1,1],[7,7],[1,7],[7,1]])g.drawImage(fr.a,dx,dy);
 g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,w+8,h+8);
 return o[col]={a:cv,ax:fr.ax+4,ay:fr.ay+4}
}
function drawShadows108(){
 const L=m.allies108||[];
 for(const a of L){
  const P=party[a.role];if(!P||abs(a.x-cam.x)>980||abs(a.y-cam.y)>660)continue;
  const S=R11_GS,col=R11_GCOL[a.role],lift=a.lift||0,bob=a.vault?0:abs(sin((a.walk||0)*.23))*4,y=a.y-lift-bob;
  const n=m.t-(a.atk0??-99);let fr=P[a.dir]||P[0],lead=1;
  if(n>=0&&n<(a.atkLen||12)){const idx=Math.min(3,Math.floor(n*4/(a.atkLen||12)));fr=P[8+(a.row|0)*4+idx]||fr;lead=a.lead||1}
  else if(a.castAt>m.t){fr=P[8+4+1]||P[9]||fr;lead=a.lead||1}
  el(a.x,a.y+2,30*(1-lift/140),9*(1-lift/140),'#00000066');
  if(a.castAt>m.t){const k=1-(a.castAt-m.t)/12;c.save();c.globalCompositeOperation='lighter';el(a.x,a.y+2,(36+22*k),(12+8*k),col,2);
   for(let i=0;i<8;i++){const t2=i*TAU/8+m.t*.12;rect(a.x+cos(t2)*(40+20*k)-2,a.y+2+sin(t2)*(14+7*k)-2,4,4,col)}glow(a.x,y-60,50+30*k,col,.35+.3*k);c.restore()}
  if(a.trail)for(let i=0;i<a.trail.length;i++){const q=a.trail[i];c.save();c.globalAlpha=.12+.05*i;pixelDraw(P[q.dir]||fr,q.x,q.y,1,0,S);c.restore()}
  el(a.x,a.y+2,34,11,col+'aa',2);
  c.save();c.globalAlpha=.5;pixelDraw(r11GSil(fr,col),a.x,y,lead,0,S);c.restore();
  c.save();c.globalAlpha=.65;gear10(a.role,clamp(a.tier|0,0,4),a.x,y,1,false,S);pixelDraw(fr,a.x,y,lead,1,S);c.restore();
  c.save();c.globalCompositeOperation='lighter';glow(a.x,y-48,46,col,.22+(n>=0&&n<8?.25:0));c.restore();
  const top=y-(fr.ay||150)*S/1.2-12;
  txt('影  '+roles[a.role],a.x,top,15,col,'center',font,800,3)
 }
 for(const s of m.r11gShots||[]){
  c.save();c.globalCompositeOperation='lighter';const tr=s.tr;
  if(s.kind==='fire'){for(let i=0;i+1<tr.length;i+=2){const k=i/tr.length;glow(tr[i],tr[i+1],6+16*k,k>.6?'#ffd36b':'#ff6a1c',.2+.5*k)}glow(s.x,s.y,30,'#ff7a2a',.85);el(s.x,s.y,9,9,'#ffcf6a');el(s.x-2,s.y-2,4,4,'#fff6d8')}
  else{const n2=tr.length;if(n2>=4){const x0=tr[Math.max(0,n2-8)],y0=tr[Math.max(1,n2-7)];line(xy(x0,y0,s.x,s.y),s.col+'99',5);line(xy(tr[n2-4],tr[n2-3],s.x,s.y),'#ffffff',2)}gem(s.x,s.y,4,'#f4fff8');glow(s.x,s.y,18,s.col,.8)}
  c.restore()
 }
 const F=m.r11gFx||[];
 for(let i=F.length-1;i>=0;i--){const q=F[i],b=m.t-q.t0;if(b>q.len){F.splice(i,1);continue}const k=b/q.len;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1-k;
  if(q.kind==='slash'){
   c.translate(q.x,q.y-34);c.scale(1,.66);c.rotate(q.t);const R=60+20*k,sw=Math.min(1,b/4),a0=-1.25*q.flip,a1=a0+2.5*q.flip*sw;
   c.beginPath();c.arc(0,0,R,Math.min(a0,a1),Math.max(a0,a1));c.lineWidth=18*(1-k)+3;c.strokeStyle=q.col+'77';c.stroke();
   c.beginPath();c.arc(0,0,R+2,Math.min(a0,a1),Math.max(a0,a1));c.lineWidth=5*(1-k)+1;c.strokeStyle='#f2feff';c.stroke()
  }else{el(q.x,q.y,10+22*k,6+10*k,q.col,2);for(let j=0;j<4;j++){const t2=j*PI/2+.4;line(xy(q.x+cos(t2)*6,q.y+sin(t2)*6,q.x+cos(t2)*(12+16*k),q.y+sin(t2)*(12+16*k)),'#ffffff',2)}}
  c.restore()
 }
}
