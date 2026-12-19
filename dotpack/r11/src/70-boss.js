// ---- H29 보스: 체력·방어·성벽 피해 강화(벽 1~2개는 부숨), 12종 이름별 고유 필살기 + 예고 표시, 플레이어를 쫓는 추격 AI
// 상태: 추격 → (가까우면) 휘두르기 / (멀면) 돌진 / (때가 되면) 고유기 / (안쪽의 나를 막는 벽이 있으면) 벽 부수기
function raidHP108(n){return Math.round(raidHP108_r10(n)*1.8*r11K.bossHP)}
function r11BossTaken(e){return e.weak>0?1:.68}
function r11BossKey(){try{if(DP&&DP.bossKey){const k=DP.bossKey(m.wave);if(k&&k[0])return k[0]}}catch(z){}return ['titan','king_flame','king_storm','tyrant','king_frost','firedragon'][bossKind108()]||'titan'}
const R11_BSK={
 titan:['대지 분쇄','#ffb060','quake'],tyrant:['흑철 돌격','#d8e0f0','heavy'],wraithlord:['영혼 사슬','#9ff0ff','void'],
 king_flame:['화염 숨결','#ff6a2a','fire'],king_frost:['빙창 행렬','#8fdcff','ice'],king_storm:['연쇄 낙뢰','#ffe066','bolt'],
 king_venom:['독비','#8dff5a','fire'],king_bone:['뼈창 난사','#efe6d6','arrow'],king_blood:['피의 파동','#ff3a4a','void'],
 king_void:['공허 균열','#b07aff','gravity'],firedragon:['홍염 숨결 · 용암 분출','#ff5a1a','fire'],darkdragon:['흑염 급강하','#8a5aff','boom']
};
function r11BossName(){try{return bossName101()}catch(z){return '보스'}}
// 벽에 '최대 체력의 frac 만큼' 피해(원래 strike9 계산을 거꾸로 맞춤)
function r11WallHit(w,frac,e){if(!w||!w.hp)return;const d=frac*w.max/(DMG104*pressure108(m.wave,e)*(1-Math.min(.64,w.armor||0))*(m.hard?1.24:1));strike9(w,d,e)}
function r11PHit(src,n){if(m.respawn||p.hp<=0)return;hurt(src,n)}

// ---- 위험 지대(예고 → 터짐): circle · cone · line · pool · pull · orb · proj · ring
const r11Hz=[];
function r11Hazard(o){if(r11Hz.length>48)r11Hz.shift();o.t0=m.t;r11Hz.push(o);return o}
function r11HzReset(){r11Hz.length=0}
function r11InCone(h,x,y){const dx=x-h.x,dy=y-h.y,d=Math.hypot(dx,dy);if(d>h.R)return false;let a=Math.atan2(dy,dx)-h.a;a=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(a)<=h.ha}
function r11InLine(h,x,y){const dx=x-h.x,dy=y-h.y,u=dx*Math.cos(h.a)+dy*Math.sin(h.a),v=-dx*Math.sin(h.a)+dy*Math.cos(h.a);return u>=0&&u<=h.L&&Math.abs(v)<=h.W/2}
function r11HzTick(){
 if(!m||mode!=='play'){return}
 const t=m.t,e=m.judge;
 for(let i=r11Hz.length-1;i>=0;i--){
  const h=r11Hz[i];
  if(h.kind==='circle'||h.kind==='bolt'){
   if(t===h.at&&h.absorb&&typeof r11RaidAbsorb==='function')r11RaidAbsorb(h);
   else if(t===h.at){
    if(Math.hypot(p.x-h.x,p.y-h.y)<h.r)r11PHit(h,h.dmg);
    if(h.wall)for(const w of m.walls)if(w.hp){const q=wallPt104(w,h);if(Math.hypot(q.x-h.x,q.y-h.y)<h.r+40)r11WallHit(w,h.wall,e||h)}
    if(h.slow&&Math.hypot(p.x-h.x,p.y-h.y)<h.r)m.hexUntil=Math.max(m.hexUntil||0,t+h.slow);
    fx('ring',h,18,h.col,h.r);if(h.kind==='bolt'){fx('bolt',h,16,h.col,h.r)}r11Sfx(h.sfx||'boom',h.big?1:.55,0,.9+Math.random()*.2);if(h.big)r11Shake(h.big);
    if(h.pool)r11Hazard({kind:'pool',x:h.x,y:h.y,r:h.r*.8,at:t,end:t+h.pool,dmg:h.pdmg||12,col:h.col})
   }
   if(t>h.at+18)r11Hz.splice(i,1);continue
  }
  if(h.kind==='cone'){
   if(e&&h.follow){h.x=e.x;h.y=e.y-40;if(h.sweep)h.a=h.a0+h.sweep*Math.sin((t-h.at)/(h.end-h.at)*Math.PI)}
   if(t>=h.at&&t<=h.end&&(t-h.at)%10===0&&r11InCone(h,p.x,p.y))r11PHit(h,h.dmg);
   if(t>=h.at&&t<=h.end&&(t-h.at)%14===0&&h.lava){const d=h.R*(.35+.55*Math.random()),aa=h.a+(Math.random()-.5)*h.ha*1.6;r11Hazard({kind:'pool',x:h.x+Math.cos(aa)*d,y:h.y+40+Math.sin(aa)*d,r:56,at:t,end:t+170,dmg:10,col:'#ff5a1a'})}
   if(t>h.end+6)r11Hz.splice(i,1);continue
  }
  if(h.kind==='line'){if(t===h.at&&r11InLine(h,p.x,p.y))r11PHit(h,h.dmg);if(t>h.at+12)r11Hz.splice(i,1);continue}
  if(h.kind==='pool'){if(t>=h.at&&(t-h.at)%30===15&&Math.hypot(p.x-h.x,p.y-h.y)<h.r)r11PHit(h,h.dmg);if(t>h.end)r11Hz.splice(i,1);continue}
  if(h.kind==='pull'){
   if(t>=h.at&&t<h.end){const d=Math.hypot(p.x-h.x,p.y-h.y);if(d<h.R&&d>8&&!p.dash){p.x+=(h.x-p.x)/d*2.3;p.y+=(h.y-p.y)/d*2.3}}
   if(t===h.end){if(Math.hypot(p.x-h.x,p.y-h.y)<h.r)r11PHit(h,h.dmg);fx('ring',h,22,h.col,h.r*1.4);r11Sfx('boom',1);r11Shake(9)}
   if(t>h.end+18)r11Hz.splice(i,1);continue
  }
  if(h.kind==='ring'){const R=(t-h.at)*h.v;if(t>=h.at&&!h.hit&&Math.abs(Math.hypot(p.x-h.x,p.y-h.y)-R)<26){h.hit=1;r11PHit(h,h.dmg);if(e&&e.hp>0)e.hp=Math.min(e.max,e.hp+e.max*.015)}if(R>h.R)r11Hz.splice(i,1);continue}
  if(h.kind==='orb'||h.kind==='proj'){
   if(t<h.at)continue;
   if(h.kind==='orb'){const a=Math.atan2(p.y-40-h.y,p.x-h.x),k=.06;h.vx+=(Math.cos(a)*h.s-h.vx)*k;h.vy+=(Math.sin(a)*h.s-h.vy)*k}
   h.x+=h.vx;h.y+=h.vy;
   if(Math.hypot(p.x-h.x,p.y-40-h.y)<34){r11PHit(h,h.dmg);fx('ring',h,12,h.col,40);r11Hz.splice(i,1);continue}
   if(t>h.end){r11Hz.splice(i,1);continue}
  }
 }
}
r11Hooks.tick.push(r11HzTick);

// ---- 고유기
function r11BossCast(e){
 const B=e.r11,key=B.key,[nm,col,sfx]=R11_BSK[key]||R11_BSK.titan,t=m.t,a=Math.atan2(p.y-e.y,p.x-e.x),low=1-e.hp/e.max;
 alert9(r11BossName()+'  ·  '+nm+'!',90);r11Sfx('warn',.8);B.cast=nm;B.castCol=col;
 let T=54;
 switch(key){
  case 'titan':T=70;r11Hazard({kind:'circle',x:e.x,y:e.y,r:290,at:t+T,dmg:95,col,wall:.3,big:12,sfx:'quake',crack:1});break;
  case 'tyrant':T=52;B.dash={a,until:0,n:0};r11Hazard({kind:'line',x:e.x,y:e.y,a,L:700,W:120,at:t+T,dmg:0,col,tele:1});break;
  case 'wraithlord':T=40;for(let j=0;j<5;j++){const q=j/5*Math.PI*2;r11Hazard({kind:'orb',x:e.x+Math.cos(q)*90,y:e.y-90+Math.sin(q)*50,vx:0,vy:0,s:3.1+low,at:t+T,end:t+T+320,dmg:45,col})}
   for(let j=0;j<3;j++)r11Hazard({kind:'circle',x:p.x+(j-1)*110,y:p.y+(j%2)*60,r:66,at:t+T+40+j*12,dmg:50,col,sfx:'void'});break;
  case 'king_flame':T=46;r11Hazard({kind:'cone',x:e.x,y:e.y-40,a,ha:.42,R:470,at:t+T,end:t+T+72,dmg:22,col,follow:1,a0:a,sweep:0,lava:1,fire:1});break;
  case 'king_frost':T=40;for(let j=0;j<9;j++){const d=90+j*78;r11Hazard({kind:'circle',x:e.x+Math.cos(a)*d,y:e.y+Math.sin(a)*d,r:60,at:t+T+j*6,dmg:55,col,slow:90,sfx:'ice',spike:1})}break;
  case 'king_storm':T=44;for(let j=0;j<8;j++){const q=Math.random()*Math.PI*2,d=j?60+Math.random()*230:0;r11Hazard({kind:'bolt',x:p.x+Math.cos(q)*d,y:p.y+Math.sin(q)*d*.7,r:70,at:t+T+j*9,dmg:50,col,sfx:'bolt'})}break;
  case 'king_venom':T=50;for(let j=0;j<10;j++){const q=j/10*Math.PI*2,d=j?120+Math.random()*150:0;r11Hazard({kind:'circle',x:p.x+Math.cos(q)*d,y:p.y+Math.sin(q)*d*.7,r:72,at:t+T+j*5,dmg:38,col,pool:240,pdmg:12,sfx:'fire'})}break;
  case 'king_bone':T=38;for(let j=0;j<11;j++){const q=a+(j-5)*.12;r11Hazard({kind:'proj',x:e.x,y:e.y-70,vx:Math.cos(q)*10.5,vy:Math.sin(q)*10.5,at:t+T+(j%2)*5,end:t+T+90,dmg:40,col,bone:1})}r11Hazard({kind:'cone',x:e.x,y:e.y-40,a,ha:.7,R:420,at:t+T,end:t+T,dmg:0,col,tele:1});break;
  case 'king_blood':T=42;for(let j=0;j<3;j++)r11Hazard({kind:'ring',x:e.x,y:e.y,R:430,v:9,at:t+T+j*22,dmg:42,col});r11Hazard({kind:'circle',x:e.x,y:e.y,r:430,at:t+T,dmg:0,col,tele:1});break;
  case 'king_void':T=50;r11Hazard({kind:'pull',x:p.x,y:p.y,R:340,r:160,at:t+T-20,end:t+T+90,dmg:90,col});break;
  case 'firedragon':T=52;r11Hazard({kind:'cone',x:e.x,y:e.y-50,a,ha:.36,R:560,at:t+T,end:t+T+96,dmg:24,col,follow:1,a0:a,sweep:.9,lava:1,fire:1});
   for(let j=0;j<6;j++){const q=Math.random()*Math.PI*2,d=80+Math.random()*240;r11Hazard({kind:'circle',x:p.x+Math.cos(q)*d,y:p.y+Math.sin(q)*d*.7,r:76,at:t+T+30+j*12,dmg:48,col,pool:150,pdmg:10,sfx:'fire'})}break;
  case 'darkdragon':T=70;B.dive={x:p.x,y:p.y};r11Hazard({kind:'circle',x:p.x,y:p.y,r:230,at:t+T,dmg:100,col,big:11,sfx:'boom',dive:1,wall:.25});break;
 }
 e.wind=T;e.step=2;e.tx=p.x;e.ty=p.y;B.s='cast';B.n++;
 B.next=t+T+Math.round(260-130*low);
 if(B.n%2===0&&m.en.length<110)for(let i=0;i<3;i++)queue10((i+B.n)%4,i===1?2:7);
}

// ---- 보스 AI(원래 boss9 대신)
function boss9(e){
 if(!e.r11){e.r11={s:'hunt',n:0,next:m.t+170,melee:m.t+60,lunge:m.t+240,key:r11BossKey(),smash:-1};r11HzReset()}
 const B=e.r11,t=m.t,low=1-e.hp/e.max;
 if(e.weak>0){e.weak--;if(!e.weak)play9('boss1');return}
 // 급강하(흑요룡): 하늘로 → 표시된 곳에 내려찍기
 if(B.dive&&e.wind>0){e.wind--;e.r11air=1;if(e.wind===0){e.x=B.dive.x;e.y=B.dive.y-10;e.r11air=0;e.r11skip=t;B.dive=null;e.swing108=t+24;swingBoss108d(e);B.s='hunt'}return}
 if(e.wind>0){
  if(B.s==='smash'&&B.smash>=0){const w=m.walls[B.smash];e.tx=wallPt104(w,e).x;e.ty=wallPt104(w,e).y}
  if(--e.wind===0){
   e.swing108=t+24;
   if(B.s==='swing'){swingBoss108d(e);const a=Math.atan2(p.y-e.y,p.x-e.x)-B.swA;if(Math.hypot(p.x-e.x,p.y-e.y)<215&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<1.05)r11PHit(e,70);r11Shake(6);B.s='hunt'}
   else if(B.s==='smash'){swingBoss108d(e);const w=m.walls[B.smash];r11WallHit(w,.55,e);r11Shake(10);fx('quake',wallPt104(w,e),20,'#ff955d',160);
    if(!w.hp){B.smash=-1;B.s='hunt';bossBreak9(e)}else{B.s='smash';B.again=t+36}}
   else if(B.s==='lunge'){e.rush=18;e.heading=Math.atan2(e.ty-e.y,e.tx-e.x);B.s='rush'}
   else if(B.s==='cast'){if(B.dash){e.rush=24;e.heading=B.dash.a;B.s='rush';B.dash=null}else B.s='hunt';if(B.n%3===0){e.weak=110;alert9(r11BossName()+' 지침  ·  피해 3배',110)}}
  }
  return
 }
 if(e.rush>0){
  const sp=B.n&&R11_BSK[B.key]&&B.key==='tyrant'?24:20;e.x+=Math.cos(e.heading)*sp;e.y+=Math.sin(e.heading)*sp;e.facing=Math.cos(e.heading)>0?1:-1;
  if(Math.hypot(p.x-e.x,p.y-e.y)<110&&!B.rushHit){B.rushHit=1;r11PHit(e,B.key==='tyrant'?85:60)}
  if(!inside104(e)){const wi=wallOf104(e),w=m.walls[wi];if(w.hp&&sd104(wi,e)<40&&sd104(wi,e)>-30&&!B.rushWall){B.rushWall=1;r11WallHit(w,B.key==='tyrant'?.45:.25,e);r11Shake(8);e.rush=1}}
  if(--e.rush<=0){B.rushHit=0;B.rushWall=0;B.s='hunt';if(Math.hypot(e.x-O9,e.y-O9)<235)strike9(m.heart,160,e)}
  return
 }
 // 벽 부수기 중
 if(B.s==='smash'&&B.smash>=0){
  const w=m.walls[B.smash];if(!w.hp){B.smash=-1;B.s='hunt'}
  else{const q=wallPt104(w,e);if(Math.hypot(q.x-e.x,q.y-e.y)>150)approach9(e,q,e.speed*1.1);else if(!B.again||t>=B.again){e.wind=58;e.step=1;e.tx=q.x;e.ty=q.y;alert9(dirs[w.i]+'벽 '+R11_GATE[w.i]+' 파괴 준비  ·  막거나 피하세요',80);play9('boss2')}return}
 }
 // 고유기
 if(t>=B.next&&!m.respawn&&p.hp>0){r11BossCast(e);return}
 // 목표: 나(살아 있으면) / 아니면 시즈
 const goal=m.respawn||p.hp<=0?m.heart:p,d=Math.hypot(goal.x-e.x,goal.y-e.y);
 // 안쪽에 있는 나를 막는 벽 → 부수기
 if(!inside104(e)&&inside104(goal)){const wi=wallOf104(e),w=m.walls[wi];if(w.hp&&sd104(wi,e)<170){B.s='smash';B.smash=wi;return}}
 if(inside104(e)&&!inside104(goal)){const wi=wallOf104(goal),w=m.walls[wi];if(w.hp&&sd104(wi,e)>-170){B.s='smash';B.smash=wi;return}}
 if(goal===p&&d<175&&t>=B.melee){B.s='swing';B.swA=Math.atan2(p.y-e.y,p.x-e.x);e.wind=Math.round(38-12*low);e.step=1;e.tx=p.x;e.ty=p.y;B.melee=t+Math.round(95-35*low);play9('boss2',.6);return}
 if(goal===p&&d>430&&t>=B.lunge){B.s='lunge';e.wind=36;e.step=2;e.tx=p.x;e.ty=p.y;B.lunge=t+Math.round(300-120*low);r11Hazard({kind:'line',x:e.x,y:e.y,a:Math.atan2(p.y-e.y,p.x-e.x),L:Math.min(560,d+60),W:110,at:t+36,dmg:0,col:'#ff8a4a',tele:1});return}
 approach9(e,goal,(2.2+1.3*low)*(m.hard?1.1:1))
}

// ---- 그리기(세계 좌표): 예고(빨강·주황 채워짐) → 터짐 / 숨결 / 독·용암 웅덩이 / 영혼 구슬 / 뼈창
function r11HzArt(){
 if(!m||!r11Hz.length)return;const t=m.t;
 c.save();
 for(const h of r11Hz){
  const col=h.col||'#ff6a3a';
  if(h.kind==='circle'||h.kind==='bolt'){
   if(t<h.at){const u=(t-h.t0)/Math.max(1,h.at-h.t0);
    c.globalAlpha=.16+.1*Math.sin(t*.5);c.fillStyle=col;c.beginPath();c.ellipse(h.x,h.y,h.r,h.r*.62,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.42;c.beginPath();c.ellipse(h.x,h.y,h.r*u,h.r*.62*u,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.9;c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.ellipse(h.x,h.y,h.r,h.r*.62,0,0,Math.PI*2);c.stroke();
    if(h.crack){c.globalAlpha=.5*u;c.lineWidth=3;for(let j=0;j<8;j++){const q=j/8*Math.PI*2+.3;c.beginPath();c.moveTo(h.x,h.y);let x=h.x,y=h.y;for(let s=1;s<=4;s++){x=h.x+Math.cos(q+(s%2?.12:-.1))*h.r*s/4*u;y=h.y+Math.sin(q+(s%2?.12:-.1))*h.r*.62*s/4*u;c.lineTo(x,y)}c.stroke()}}
    if(h.dive&&m.judge){c.globalAlpha=.7;c.fillStyle='#000';c.beginPath();c.ellipse(h.x,h.y,90*u+30,30*u+10,0,0,Math.PI*2);c.fill()}
   }else{const k=(t-h.at)/18;c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,.8-k);
    if(h.kind==='bolt'){c.strokeStyle='#ffffff';c.lineWidth=5;c.beginPath();let x=h.x,y=h.y-520;c.moveTo(x,y);for(let s=1;s<=7;s++){x=h.x+((s*37+h.x)%50-25)*(1-s/7);y=h.y-520+s*520/7;c.lineTo(x,y)}c.stroke();c.strokeStyle=col;c.lineWidth=12;c.globalAlpha*=.4;c.stroke()}
    if(h.spike){c.fillStyle='#e8fbff';for(let j=0;j<5;j++){const ox=(j-2)*h.r*.32,hh=(60+((j*13)%30))*(1-k*.6);c.beginPath();c.moveTo(h.x+ox-9,h.y);c.lineTo(h.x+ox,h.y-hh);c.lineTo(h.x+ox+9,h.y);c.fill()}}
    c.fillStyle=col;c.beginPath();c.ellipse(h.x,h.y,h.r*(1+k*.4),h.r*.62*(1+k*.4),0,0,Math.PI*2);c.fill();c.globalCompositeOperation='source-over'}
   continue
  }
  if(h.kind==='cone'){
   const on=t>=h.at,u=on?1:(t-h.t0)/Math.max(1,h.at-h.t0);
   c.beginPath();c.moveTo(h.x,h.y);c.arc(h.x,h.y,h.R*(on?1:u),h.a-h.ha,h.a+h.ha);c.closePath();
   if(!on||h.tele){c.globalAlpha=.2+.12*Math.sin(t*.5);c.fillStyle=col;c.fill();c.globalAlpha=.85;c.strokeStyle=col;c.lineWidth=3;c.stroke()}
   else if(h.fire){c.globalCompositeOperation='lighter';c.globalAlpha=.35;c.fillStyle=col;c.fill();
    for(let j=0;j<16;j++){const q=h.a+(((j*.618+t*.07)%1)-.5)*h.ha*2,d=((j*53+t*9)%h.R);const s=10+d*.06;c.globalAlpha=.55*(1-d/h.R);c.fillStyle=j%3?col:'#ffe08a';c.beginPath();c.arc(h.x+Math.cos(q)*d,h.y+Math.sin(q)*d,s,0,Math.PI*2);c.fill()}
    c.globalCompositeOperation='source-over'}
   continue
  }
  if(h.kind==='line'){const u=Math.min(1,(t-h.t0)/Math.max(1,h.at-h.t0));c.save();c.translate(h.x,h.y);c.rotate(h.a);
   c.globalAlpha=.18+.1*Math.sin(t*.6);c.fillStyle=col;c.fillRect(0,-h.W/2,h.L,h.W);c.globalAlpha=.45;c.fillRect(0,-h.W/2,h.L*u,h.W);
   c.globalAlpha=.9;c.strokeStyle=col;c.lineWidth=3;c.strokeRect(0,-h.W/2,h.L,h.W);
   for(let j=1;j<5;j++){const x=h.L*j/5;c.beginPath();c.moveTo(x-16,-14);c.lineTo(x,0);c.lineTo(x-16,14);c.stroke()}c.restore();continue}
  if(h.kind==='pool'){const left=Math.min(1,(h.end-t)/30);c.globalAlpha=.32*left;c.fillStyle=col;c.beginPath();c.ellipse(h.x,h.y,h.r,h.r*.6,0,0,Math.PI*2);c.fill();
   c.globalAlpha=.55*left;c.strokeStyle=col;c.lineWidth=2;c.stroke();if((t+h.x|0)%9===0)r11Mote(h.x+(Math.random()-.5)*h.r,h.y,col,.5);continue}
  if(h.kind==='pull'){const on=t>=h.at,u=Math.min(1,(t-h.t0)/Math.max(1,h.at-h.t0));
   c.globalAlpha=.25;c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.ellipse(h.x,h.y,h.R,h.R*.62,0,0,Math.PI*2);c.stroke();
   c.globalCompositeOperation='lighter';for(let j=0;j<10;j++){const q=j/10*Math.PI*2+t*.08,d=h.R*(1-((t*.02+j*.1)%1));c.globalAlpha=.5;c.fillStyle=col;c.fillRect(h.x+Math.cos(q)*d-2,h.y+Math.sin(q)*d*.62-2,5,5)}
   c.globalCompositeOperation='source-over';c.globalAlpha=.9;c.fillStyle='#05020c';c.beginPath();c.arc(h.x,h.y-30,30*u+(on?8*Math.sin(t*.4):0),0,Math.PI*2);c.fill();
   c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.arc(h.x,h.y-30,34*u,0,Math.PI*2);c.stroke();continue}
  if(h.kind==='ring'&&t>=h.at){const R=(t-h.at)*h.v;c.globalAlpha=.75*(1-R/h.R);c.strokeStyle=col;c.lineWidth=14;c.beginPath();c.ellipse(h.x,h.y,R,R*.62,0,0,Math.PI*2);c.stroke();continue}
  if(h.kind==='orb'&&t>=h.at){c.globalCompositeOperation='lighter';glow(h.x,h.y,26,col,.8);c.globalAlpha=.95;c.fillStyle='#e8fdff';c.beginPath();c.arc(h.x,h.y,7,0,Math.PI*2);c.fill();c.globalCompositeOperation='source-over';continue}
  if(h.kind==='proj'&&t>=h.at){const a=Math.atan2(h.vy,h.vx);c.save();c.translate(h.x,h.y);c.rotate(a);c.globalAlpha=1;c.fillStyle='#efe6d6';c.fillRect(-22,-3,34,6);c.beginPath();c.moveTo(12,-7);c.lineTo(26,0);c.lineTo(12,7);c.fill();c.fillStyle='#8a7a66';c.fillRect(-22,-3,6,6);c.restore()}
 }
 c.restore();
 // 보스 시전 중: 머리 위 기술 이름
 const e=m.judge;if(e&&e.hp>0&&e.r11&&e.r11.s==='cast'&&e.wind>0&&here(e)){c.save();c.globalAlpha=.9;txt(e.r11.cast,e.x,e.y-380,24,e.r11.castCol||'#ffb060','center',serif,900,5);c.restore()}
}
(r11Hooks.world||(r11Hooks.world=[])).unshift(r11HzArt);

// 흑요룡 급강하 착지 순간은 벽 막기 건너뜀
function mobClamp104(e,ox,oy){if(e.r11skip===m.t)return -1;return mobClamp104_r10(e,ox,oy)}
