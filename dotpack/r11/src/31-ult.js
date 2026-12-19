// ---- H14 필살기(F) · H15 준필살기(T) 연출. 세계 좌표 그림은 r11World() 에서(영웅 뒤, 숫자·HUD 앞)
const r11Seq=[];   // 진행 중인 연출들 {kind,t0,...}
function r11U(k){return (1+.14*evolve10()+.075*(m.skills?.[k]||0)+.04*m.visualTier)*(k===10?.8+.034*(r11SkillLv(10)-1):1)}
function r11Hit(e,d,t,force=6){if(!e||e.hp<=0)return false;const was=m.fHit108;m.fHit108=true;try{return damage(e,d,t,force)}finally{m.fHit108=was}}
function r11View(){return {x0:cam.x-800/m.zoom,x1:cam.x+800/m.zoom,y0:cam.y-450/m.zoom,y1:cam.y+450/m.zoom}}
function r11OnScreen(e,pad=60){const v=r11View();return e.x>v.x0-pad&&e.x<v.x1+pad&&e.y>v.y0-pad&&e.y<v.y1+pad}
function r11Shake(n){m.shake=Math.max(m.shake,n);if(n>=6){r11Stop(n>=12?5:3);r11Kick(0,1,Math.min(10,n*.45),Math.min(.6,n*.03));r11Rumble(Math.min(1,n/16),.4,90)}}
function r11Flash(col,a=.6,len=14){r11Seq.push({kind:'flash',t0:m.t,len,col,a})}

// F 필살기: 준비 동작 뒤 발동. 서리·바람결은 새 연출, 별부름이는 원래 메테오(준비 동작 추가)
function r11UltWanted(i,goal){
 if(!unlocked104(8)||p.cd[i]>0||m.respawn||m.motionF||p.dash>0||m.roll104)return false;
 if(m.r11charge)return true;
 const e=goal||closest106(900),t=e?angle(p,e):face104();
 r11OnCast({k:8,t:m.t});
 r11Charge(8,role===1?26:32,t,e,()=>{
  if(role===1){const before=p.cd[i];skill_r10(i,e);if(p.cd[i]>0&&before<=0){m.r11cast={k:8,t:m.t,hits:0};r11GainSkill(8,3);r11Sfx('ult',.8);r11Stat('ults',1)}return}
  p.cd[i]=castTime106(8);m.r11cast={k:8,t:m.t,hits:0};r11GainSkill(8,3);r11Stat('ults',1);
  m.notice=names10[role][8];m.castTime=60;m.hitKind=8;m.hitEnd=m.t+200;
  if(role===0)r11FrostDance();else r11ArrowStorm()
 });
 return true
}

// ===== 서리 검무: 거대 서리 대검 낙하 → 쾅 → 화면을 가르는 교차 참격(좌우·대각 X) → 대검 산산조각·전장 폭발
function r11FrostDance(){
 const v=r11View(),cx=(v.x0+v.x1)/2,cy=(v.y0+v.y1)/2+40,lv=r11SkillLv(8),n=4+Math.floor((lv-1)/7);
 r11Seq.push({kind:'frost',t0:m.t,cx,cy,n,u:r11U(8),lv,hitA:new Set()});
 r11Sfx('frostcast',1);r11Sfx('charge',.5,0,1.4)
}
const R11_SLASH=[[-1,0,1,0],[1,0,-1,0],[-1,-1,1,1],[1,-1,-1,1],[-1,1,1,-1],[0,-1,0,1],[1,1,-1,-1],[-1,-.4,1,.4]];
function r11FrostTick(s){
 const a=m.t-s.t0,S=r11Size(8);
 if(a===24){
  r11Shake(16);r11Flash('#e8ffff',.75,12);r11Sfx('heavy',1.2);r11Sfx('ice',1);r11Sfx('boom',.7);
  const R=330*S;for(const e of m.en)if(e.hp>0&&dist(e,s)<R){r11Hit(e,520*s.u,angle(s,e),12);e.frost=Math.max(e.frost||0,90)}
  for(let i=0;i<18;i++)fx('burstIce',{x:s.cx+cos(i*.35)*R*.6*Math.random(),y:s.cy+sin(i*.35)*R*.35*Math.random()},18,'#9af6ff',60+40*Math.random());
 }
 const st=34,gap=11;
 for(let j=0;j<s.n;j++)if(a===st+j*gap){
  const d=R11_SLASH[j%R11_SLASH.length],v=r11View(),w=(v.x1-v.x0)/2+80,h=(v.y1-v.y0)/2+60,off=(j%3-1)*h*.32;
  const L={x0:s.cx+d[0]*w,y0:s.cy+d[1]*h+(d[1]?0:off),x1:s.cx+d[2]*w,y1:s.cy+d[3]*h+(d[3]?0:off),t0:m.t};
  (s.lines??=[]).push(L);r11Sfx('swish',1);if(j%2)r11Sfx('slash',.7);r11Shake(5);
  const dx=L.x1-L.x0,dy=L.y1-L.y0,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,W=(70+40*r11LvT(8));
  for(const e of m.en)if(e.hp>0&&r11OnScreen(e,80)&&abs((e.x-L.x0)*nx+(e.y-L.y0)*ny)<W){r11Hit(e,230*s.u,Math.atan2(dy,dx),8);e.frost=Math.max(e.frost||0,40);fx('burstIce',e,14,'#bff9ff',44)}
 }
 const fin=st+s.n*gap+10;
 if(a===fin){
  r11Shake(22);r11Flash('#ffffff',.9,20);r11Sfx('shatter',1.2);r11Sfx('ult',1);
  for(const e of m.en)if(e.hp>0&&r11OnScreen(e,120)){r11Hit(e,640*s.u,angle(s,e),14);e.frost=Math.max(e.frost||0,130)}
  s.shards=Array.from({length:26},(_,i)=>({a:i*TAU/26+Math.random()*.2,v:9+Math.random()*12,r:Math.random()*TAU}))
 }
 return a>fin+40
}
let r11SwordArt=null;
function r11BigSword(){
 if(r11SwordArt)return r11SwordArt;
 r11SwordArt=r11Raster(28,96,a=>{
  a.poly([14,2,20,10,20,66,14,72,8,66,8,10],r11Grad('#ffffff','#5fc9f2',4,70));
  a.poly([14,6,16,12,16,64,14,68,12,64,12,12],r11Grad('#e9ffff','#a7ecff',6,68),1);
  a.rect(13,12,2,52,'#4aa9d8');
  a.poly([1,70,27,70,24,76,4,76],r11Grad('#d9f6ff','#3d7fb5',70,76));
  a.star(3,73,4,1.6,4,0,'#bff6ff');a.star(25,73,4,1.6,4,0,'#bff6ff');
  a.rect(11,76,6,14,r11Grad('#3a4f7a','#1c2747',76,90));for(let y=78;y<90;y+=3)a.rect(11,y,6,1,'#5e7bb0');
  a.circ(14,92,3.2,'#7fe9ff');a.dot(13,91,'#ffffff',1)
 },{light:.22});
 return r11SwordArt
}
function r11FrostArt(s){
 const a=m.t-s.t0,S=r11Size(8),col=r11LvCol('#7ef3ff',8);
 c.save();
 if(a<=24){ // 떨어지는 대검 + 커지는 그림자
  const k=a/24,y=s.cy-900*(1-k*k),art=r11BigSword(),h=420*(.8+.3*S);
  el(s.cx,s.cy+10,150*k*S,46*k*S,'#02121f80');
  c.globalCompositeOperation='lighter';glow(s.cx,y-h*.35,160,col,.55);c.globalCompositeOperation='source-over';
  c.imageSmoothingEnabled=false;c.drawImage(art,s.cx-h*28/96/2,y-h,h*28/96,h);
  c.globalCompositeOperation='lighter';for(let i=0;i<6;i++)line(xy(s.cx-30+i*12,y-h-60-80*Math.random(),s.cx-30+i*12,y-h*.2),col+'55',3)
 }else if(!s.shards){ // 꽂힌 대검
  const art=r11BigSword(),h=420*(.8+.3*S),sink=Math.min(1,(a-24)/6)*60;
  c.imageSmoothingEnabled=false;c.drawImage(art,s.cx-h*28/96/2,s.cy-h+sink,h*28/96,h);
  c.globalCompositeOperation='lighter';glow(s.cx,s.cy-h*.4,120,col,.35+.15*sin(m.t*.5))
 }
 c.globalCompositeOperation='lighter';
 if(a>=24&&a<64){const k=(a-24)/40;for(const r of [1,.62]){el(s.cx,s.cy,330*S*k*r+20,120*S*k*r+8,col,6*(1-k)+1)}if(a<34)txt('쾅!',s.cx,s.cy-230,62,'#ffffff','center',serif,900,8)}
 for(const L of s.lines||[]){
  const b=m.t-L.t0;if(b>16)continue;const k=Math.min(1,b/5),fade=1-Math.max(0,(b-5)/11);
  const x=L.x0+(L.x1-L.x0)*k,y=L.y0+(L.y1-L.y0)*k;
  c.globalAlpha=fade;line(xy(L.x0,L.y0,x,y),col+'66',34+20*r11LvT(8));line(xy(L.x0,L.y0,x,y),'#e8ffff',9+6*r11LvT(8));line(xy(L.x0,L.y0,x,y),'#ffffff',3);
  glow(x,y,70,col,.9);c.globalAlpha=1
 }
 if(s.shards){
  const b=m.t-(s.t0+34+s.n*11+10);
  c.globalAlpha=Math.max(0,1-b/40);
  glow(s.cx,s.cy-140,500*S*Math.min(1,b/8+.3),'#dfffff',.7);
  for(const q of s.shards){const r=q.v*b*1.4;gem(s.cx+cos(q.a)*r,s.cy-150+sin(q.a)*r*.8,9,'#e8ffff');gem(s.cx+cos(q.a)*r,s.cy-150+sin(q.a)*r*.8,4,col)}
  c.globalAlpha=1
 }
 c.restore()
}

// ===== 바람결 천공 화살비: 준비 자세 → ①오→왼 ②왼→오 ③위→아래 ④아래→위 ⑤하늘 문이 열리며 빛화살 소나기
function r11ArrowStorm(){
 const lv=r11SkillLv(8);r11Seq.push({kind:'arrows',t0:m.t,u:r11U(8),lv,n:10+Math.floor(lv/3),hit:[new Set(),new Set(),new Set(),new Set()],rain:[]});
 r11Sfx('wind',1);r11Sfx('arrow',.9)
}
const R11_SWEEP=[[1,0],[-1,0],[0,1],[0,-1]];// 앞줄 진행 방향(x,y): 오→왼은 -x 진행이지만 시작이 오른쪽
function r11ArrowTick(s){
 const a=m.t-s.t0,v=r11View(),D=22;
 for(let j=0;j<4;j++){
  const b=a-j*(D+4);if(b<0||b>D)continue;if(b===0){r11Sfx('wind',.8);r11Sfx('arrow',.8,0,1.2);r11Shake(4)}
  const k=b/D,dir=R11_SWEEP[j];
  for(const e of m.en){if(e.hp<=0||s.hit[j].has(e.id)||!r11OnScreen(e,40))continue;
   const f=dir[0]>0?v.x1-(v.x1-v.x0)*k:dir[0]<0?v.x0+(v.x1-v.x0)*k:dir[1]>0?v.y0+(v.y1-v.y0)*k:v.y1-(v.y1-v.y0)*k,pos=dir[0]?e.x:e.y,passed=dir[0]>0?pos>=f:dir[0]<0?pos<=f:dir[1]>0?pos<=f:pos>=f;
   if(passed){s.hit[j].add(e.id);r11Hit(e,150*s.u,dir[0]>0?PI:dir[0]<0?0:dir[1]>0?PI/2:-PI/2,5);if(Math.random()<.4)r11Sfx('arrowhit',.35)}
  }
 }
 const R0=4*(D+4)+6;
 if(a===R0){r11Sfx('prism',1);r11Sfx('charge',.6,0,1.6);{const n=3+Math.floor(s.lv/12);s.portals=Array.from({length:n},(_,i)=>({x:v.x0+(v.x1-v.x0)*(i+1)/(n+1),y:v.y0+70}))}}
 if(a>=R0+14&&a<R0+14+70&&a%2===0){
  for(let i=0;i<2+Math.floor(s.lv/16);i++){const x=v.x0+60+(v.x1-v.x0-120)*Math.random(),y=v.y0+160+(v.y1-v.y0-220)*Math.random();s.rain.push({x,y,t0:m.t,hue:(i+a)%7})}
 }
 for(const q of s.rain)if(m.t-q.t0===8){
  r11Sfx('arrowhit',.5);for(const e of m.en)if(e.hp>0&&abs(e.x-q.x)<80&&abs(e.y-q.y)<55)r11Hit(e,120*s.u,PI/2,4);
  fx('burst',{x:q.x,y:q.y},12,'#c8ffd9',50)
 }
 if(a===R0+90){r11Shake(14);r11Flash('#eaffe0',.55,16);r11Sfx('boom',.9);for(const e of m.en)if(e.hp>0&&r11OnScreen(e,60))r11Hit(e,300*s.u,PI/2,8)}
 return a>R0+110
}
const R11_PRISM=['#ff5a6a','#ffa24a','#ffe45c','#7dff8a','#5cd8ff','#6a7dff','#c37dff'];
function r11ArrowArt(s){
 const a=m.t-s.t0,v=r11View(),D=22,col=r11LvCol('#9dffbf',8);
 c.save();c.globalCompositeOperation='lighter';
 for(let j=0;j<4;j++){
  const b=a-j*(D+4);if(b<0||b>D+6)continue;const k=Math.min(1,b/D),dir=R11_SWEEP[j],fade=b>D?1-(b-D)/6:1;c.globalAlpha=fade;
  const n=s.n;
  for(let i=0;i<n;i++){
   const r=((i*7919)%997)/997,lag=((i*37)%11)/11*60;
   if(dir[0]){const x=(dir[0]>0?v.x1-(v.x1-v.x0)*k:v.x0+(v.x1-v.x0)*k)+dir[0]*lag,y=v.y0+40+(v.y1-v.y0-80)*r,L=110;line(xy(x+dir[0]*L,y,x,y),col+'88',4);line(xy(x+dir[0]*22,y,x,y),'#ffffff',3);gem(x,y,4,'#eaffff')}
   else{const y=(dir[1]>0?v.y0+(v.y1-v.y0)*k:v.y1-(v.y1-v.y0)*k)-dir[1]*lag,x=v.x0+40+(v.x1-v.x0-80)*r,L=110;line(xy(x,y-dir[1]*L,x,y),col+'88',4);line(xy(x,y-dir[1]*22,x,y),'#ffffff',3);gem(x,y,4,'#eaffff')}
  }
 }
 c.globalAlpha=1;
 if(s.portals){const b=a-(4*(D+4)+6);
  for(const q of s.portals){const o=Math.min(1,b/14);el(q.x,q.y,90*o,26*o,'#d9ffe6',4);el(q.x,q.y,70*o,18*o,R11_PRISM[(b>>2)%7]+'aa',3);glow(q.x,q.y,120*o,'#c8ffd9',.5)}
  for(const q of s.rain){const b2=m.t-q.t0;if(b2>14)continue;const k=Math.min(1,b2/8),sx=q.x-60,sy=v.y0+60,x=sx+(q.x-sx)*k,y=sy+(q.y-sy)*k,cc=R11_PRISM[q.hue];
   if(b2<=8){line(xy(sx+(q.x-sx)*Math.max(0,k-.35),sy+(q.y-sy)*Math.max(0,k-.35),x,y),cc,5);line(xy(x-6,y-14,x,y),'#ffffff',3)}else{el(q.x,q.y,40*(b2-8)/6+10,14*(b2-8)/6+4,cc,3)}}
 }
 c.restore()
}

// ===== T 준필살기
function r11TSkill(t,e){
 const u=r11U(10),lv=r11SkillLv(10);m.r11cast={k:10,t:m.t,hits:0};m.hitKind=-1;
 if(role===0){r11Seq.push({kind:'tFrost',t0:m.t,x:p.x,y:p.y-30,t,u,lv,hit:new Set(),spikes:[]});r11Sfx('slash',1);r11Sfx('frostcast',.8);r11Shake(6)}
 else if(role===1){const first=e&&e.hp>0?e:closest106(900);r11Seq.push({kind:'tFire',t0:m.t,x:p.x,y:p.y-60,from:{x:p.x,y:p.y-60},to:first,u,lv,left:4+Math.floor((lv-1)/8),hop:0,hopT:m.t,trail:[],hitIds:new Set()});r11Sfx('fire',1)}
 else{const g=e&&e.hp>0?{x:e.x,y:e.y}:at(p,t,520);r11Seq.push({kind:'tGrav',t0:m.t,x:p.x,y:p.y-40,sx:p.x,sy:p.y-40,gx:g.x,gy:g.y,u,lv});r11Sfx('gravity',.9);r11Sfx('arrow',1)}
}
function r11TFrostTick(s){
 const a=m.t-s.t0,S=r11Size(10),len=760*S+200,sp=34;
 const d=Math.min(len,a*sp),x=s.x+cos(s.t)*d,y=s.y+sin(s.t)*d;s.hx=x;s.hy=y;
 if(d<len){
  for(const e of m.en)if(e.hp>0&&!s.hit.has(e.id)&&dist(e,{x,y:y+30})<(95*S+40)){s.hit.add(e.id);for(let h=0;h<r11Hits(10);h++)event(h*5,()=>{if(e.hp>0)r11Hit(e,190*s.u,s.t,6)});e.frost=Math.max(e.frost||0,80)}
  if(a%2===0)s.spikes.push({x:x+(Math.random()-.5)*60,y:y+30+(Math.random()-.5)*30,t0:m.t+4})
 }
 for(const q of s.spikes)if(m.t-q.t0===0){r11Sfx('ice',.35);for(const e of m.en)if(e.hp>0&&abs(e.x-q.x)<50&&abs(e.y-q.y)<34)r11Hit(e,70*s.u,-PI/2,3)}
 if(a===Math.ceil(len/sp)+2){r11Sfx('shatter',.7);r11Shake(8);for(const e of m.en)if(e.hp>0&&dist(e,{x:s.hx,y:s.hy+30})<170*S)r11Hit(e,260*s.u,s.t,10);fx('burstIce',{x:s.hx,y:s.hy+30},20,'#c8faff',140)}
 return a>Math.ceil(len/sp)+30
}
function r11TFrostArt(s){
 const a=m.t-s.t0,S=s.S??r11Size(10),col=r11LvCol('#83f2ff',10);
 c.save();c.globalCompositeOperation='lighter';
 for(const q of s.spikes){const b=m.t-q.t0;if(b<0||b>26)continue;const h=Math.min(1,b/4)*(46+30*S)*(1-Math.max(0,b-14)/12);line(xy(q.x-12,q.y,q.x,q.y-h,q.x+12,q.y),col+'cc',2,true);line(xy(q.x-4,q.y-4,q.x,q.y-h*.9,q.x+3,q.y-4),'#ffffff',1,true)}
 if(s.hx!=null&&a<40){
  const k=Math.max(0,1-Math.max(0,a-22)/18),R=(120+60*S);c.globalAlpha=k;
  c.save();c.translate(s.hx,s.hy);c.rotate(s.t);
  c.beginPath();c.ellipse(-30,0,R*.75,R,0,-PI/2,PI/2);c.lineWidth=26*S+10;c.strokeStyle=col+'66';c.stroke();c.lineWidth=10*S+4;c.strokeStyle='#e9ffff';c.stroke();
  line(xy(R*.55,-14,R*.95,0,R*.55,14),'#ffffff',1,true);gem(R*.45,-8,5,'#0c4d73');
  c.restore();glow(s.hx,s.hy,R*1.2,col,.5);c.globalAlpha=1
 }
 c.restore()
}
function r11TFireTick(s){
 const a=m.t-s.hopT,HOP=9;
 if(!s.to||s.to.hp<=0){ // 대상이 없으면 가장 가까운 적
  let best=null,d=420;for(const e of m.en)if(e.hp>0&&!s.hitIds.has(e.id)&&dist(e,s)<d){d=dist(e,s);best=e}s.to=best;if(!best){s.done=s.done||m.t;return m.t-s.done>24}
 }
 const k=Math.min(1,a/HOP);s.x=s.from.x+(s.to.x-s.from.x)*k;s.y=s.from.y+(s.to.y-30-s.from.y)*k-sin(k*PI)*70;
 s.trail.push({x:s.x,y:s.y,t:m.t});if(s.trail.length>26)s.trail.shift();
 if(k>=1){
  const S=r11Size(10),R=80*S+30;r11Sfx('bounce',.9);r11Shake(5);
  for(const e of m.en)if(e.hp>0&&dist(e,s.to)<R){r11Hit(e,(e===s.to?240:120)*s.u,angle(s.to,e),7);e.burn9=m.t+120}
  fx('burst',s.to,14,'#ffb347',R);(s.embers??=[]).push({x:s.to.x,y:s.to.y-30,t0:m.t});
  s.hitIds.add(s.to.id);s.hop++;s.left--;s.from={x:s.x,y:s.y};s.hopT=m.t;
  let best=null,d=380;for(const e of m.en)if(e.hp>0&&e!==s.to&&!s.hitIds.has(e.id)&&dist(e,s.to)<d){d=dist(e,s.to);best=e}
  if(s.left<=0||!best){r11Sfx('boom',.9);r11Shake(10);for(const e of m.en)if(e.hp>0&&dist(e,s.to)<R*1.7)r11Hit(e,300*s.u,angle(s.to,e),10);fx('burst',s.to,22,'#ff7a2a',R*1.8);s.boomAt={x:s.to.x,y:s.to.y,t0:m.t};s.to=null;s.done=m.t;return false}
  s.to=best
 }
 return false
}
function r11TFireArt(s){
 const col=r11LvCol('#ff8a2a',10),S=s.S??r11Size(10);c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<s.trail.length;i++){const q=s.trail[i],k=i/s.trail.length;glow(q.x,q.y,(10+26*k)*(.7+.5*S),k>.7?'#ffd36b':col,.25+.5*k)}
 if(!s.done){glow(s.x,s.y,70*S+30,'#ff6a1c',.9);el(s.x,s.y,22*S+10,22*S+10,'#ffcf6a');el(s.x-4,s.y-4,10*S+4,10*S+4,'#fff6d8')}
 for(const q of s.embers||[]){const b=m.t-q.t0;if(b>30)continue;for(let i=0;i<10;i++){const a2=i*.63+q.x*.01,r=b*(3+i%3);rect(q.x+cos(a2)*r,q.y+sin(a2)*r*.6+b*b*.05,3,3,i%2?'#ffd36b':'#ff6a1c')}}
 if(s.boomAt){const b=m.t-s.boomAt.t0;if(b<20){el(s.boomAt.x,s.boomAt.y,(160*S+60)*b/20,(60*S+20)*b/20,'#ffb347',4);glow(s.boomAt.x,s.boomAt.y-30,180*S,'#ff7a2a',1-b/20)}}
 c.restore()
}
function r11TGravTick(s){
 const a=m.t-s.t0,S=r11Size(10),fly=14;
 if(a<=fly){const k=a/fly;s.x=s.sx+(s.gx-s.sx)*k;s.y=s.sy+(s.gy-30-s.sy)*k;return false}
 const b=a-fly,R=240*S+60,L=40+Math.floor(r11LvT(10)*30);
 if(b===0){r11Sfx('gravity',1);r11Shake(6)}
 if(b<L){for(const e of m.en)if(e.hp>0&&e.k!==4&&dist(e,{x:s.gx,y:s.gy})<R){const d=dist(e,{x:s.gx,y:s.gy})||1,pull=Math.min(d,6+4*S);e.x+=(s.gx-e.x)/d*pull;e.y+=(s.gy-e.y)/d*pull;if(b%10===0)r11Hit(e,40*s.u,angle(e,{x:s.gx,y:s.gy}),0)}}
 if(b===L){r11Sfx('boom',1);r11Sfx('prism',.6);r11Shake(14);r11Flash('#d9b8ff',.45,12);for(const e of m.en)if(e.hp>0&&dist(e,{x:s.gx,y:s.gy})<R*1.1){r11Hit(e,420*s.u,angle({x:s.gx,y:s.gy},e),12);e.frost=Math.max(e.frost||0,70);e.r11stun=m.t+70}}
 return b>L+26
}
function r11TGravArt(s){
 const a=m.t-s.t0,S=s.S??r11Size(10),fly=14,col=r11LvCol('#b98cff',10);c.save();c.globalCompositeOperation='lighter';
 if(a<=fly){line(xy(s.x-cos(angle({x:s.sx,y:s.sy},{x:s.gx,y:s.gy}))*60,s.y-sin(angle({x:s.sx,y:s.sy},{x:s.gx,y:s.gy}))*60,s.x,s.y),col,5);glow(s.x,s.y,40,col,.9)}
 else{const b=a-fly,R=240*S+60,L=s.ghost?40:40+Math.floor(r11LvT(10)*30);
  if(b<=L){for(let i=0;i<4;i++){const k=((b*.05+i/4)%1),r=R*(1-k);el(s.gx,s.gy,r,r*.42,col,2+3*k)}
   c.globalCompositeOperation='source-over';el(s.gx,s.gy-10,34+16*S,34+16*S,'#07020f');c.globalCompositeOperation='lighter';el(s.gx,s.gy-10,40+16*S,40+16*S,'#e2c8ff',3);
   for(let i=0;i<10;i++){const t2=i*.628+b*.08,r=R*(.3+.7*((i*.37+b*.03)%1));line(xy(s.gx+cos(t2)*r,s.gy+sin(t2)*r*.45,s.gx+cos(t2+.2)*r*.8,s.gy+sin(t2+.2)*r*.36),col+'aa',2)}}
  else{const k=(b-L)/26;el(s.gx,s.gy,R*1.3*k+20,R*.5*k+10,'#f2e6ff',6*(1-k)+1);glow(s.gx,s.gy-20,R*(1-k*.5),col,1-k)}
 }
 c.restore()
}

// ===== 진행·그림
r11Hooks.tick.push(()=>{
 if(mode!=='play')return;
 for(let i=r11Seq.length-1;i>=0;i--){const s=r11Seq[i];let done=false;
  try{done=s.kind==='frost'?r11FrostTick(s):s.kind==='arrows'?r11ArrowTick(s):s.kind==='tFrost'?r11TFrostTick(s):s.kind==='tFire'?r11TFireTick(s):s.kind==='tGrav'?r11TGravTick(s):s.kind==='flash'?m.t-s.t0>s.len:(s.tick?s.tick(s):m.t-s.t0>(s.len||60))}catch(z){done=true;log106(z)}
  if(done)r11Seq.splice(i,1)}
});
function r11SeqArt(){
 for(const s of r11Seq){if(s.kind==='flash')continue;try{
  if(s.kind==='frost')r11FrostArt(s);else if(s.kind==='arrows')r11ArrowArt(s);else if(s.kind==='tFrost')r11TFrostArt(s);else if(s.kind==='tFire')r11TFireArt(s);else if(s.kind==='tGrav')r11TGravArt(s);else if(s.art)s.art(s)
 }catch(z){s.art=null}}
}
function r11FlashArt(){for(const s of r11Seq)if(s.kind==='flash'){const k=1-(m.t-s.t0)/s.len;if(k>0){c.save();c.globalAlpha=s.a*k;rect(0,0,1600,900,s.col);c.restore()}}}
r11Hooks.over.push(()=>{if(m&&(mode==='play'||mode==='pause'))r11FlashArt()});
// 새 판이 시작되면 연출 비우기
function r11ResetSeq(){r11Seq.length=0}
