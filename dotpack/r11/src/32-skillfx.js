// ---- H13 Lv 따라 커지고 진해지는 효과, H2 시전음, H17 다단 손맛·빙륜 마무리, H23~H26 별부름이 개편
const r11ColCache=new Map();
function r11LvCol(col,k){
 if(typeof col!=='string'||col[0]!=='#'||(col.length!==7&&col.length!==9))return col;
 const t=r11LvT(k),key=col+'|'+Math.round(t*12);let v=r11ColCache.get(key);if(v)return v;
 const [r,g,b]=r11Rgb(col.slice(0,7)),[h,s,l]=rgb2hsl108(r,g,b);
 const s2=Math.min(1,s*(.42+.78*t)),l2=l+(.84-l)*(1-t)*.58-(t>.7?(t-.7)*.12:0);
 v=r11Hex(hsl2rgb108(h,s2,Math.max(.12,Math.min(.95,l2))))+(col.length===9?col.slice(7):'');
 if(r11ColCache.size>600)r11ColCache.clear();r11ColCache.set(key,v);return v
}
function rgb2hsl108(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),n=Math.min(r,g,b),l=(M+n)/2;if(M===n)return[0,0,l];const d=M-n,s=l>.5?d/(2-M-n):d/(M+n);let h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;return[h/6,s,l]}
function hsl2rgb108(h,s,l){if(!s)return[l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p2=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p2+(q-p2)*6*t:t<.5?q:t<2/3?p2+(q-p2)*(2/3-t)*6:p2};return[f(h+1/3)*255,f(h)*255,f(h-1/3)*255]}
const R11_NOSCALE=new Set(['num','spark','stain','dust102','scar9','drift','heal','stuck','melt']);
function r11SkillCtx(){return m&&m.hitEnd>m.t&&m.hitKind>=0&&m.hitKind<=10&&!m.ghost102&&!m.structure}
function fx(k,o,life,color,r=0,t=0,extra=bareFx){
 if(m&&mode==='play'){
  if(k==='pillar'&&role===1&&m.r11noPillar>m.t)return;
  if(role===1&&k==='ring'&&color===accents[0]&&r>=280&&o===p)r11IceBurst(r);
  if(!R11_NOSCALE.has(k)&&r11SkillCtx()&&r){const K=m.hitKind;r*=r11Size(K);color=r11LvCol(color,K)}
 }
 return fx_r10(k,o,life,color,r,t,extra)
}
// 피해: 그림자 배율·보스 방어 + 기술 적중 경험치
function damage(e,d,t,force=0,melee=false){
 if(!e||!(e.hp>0))return damage_r10(e,d,t,force,melee);
 if(m.ghost102)d*=(m.r11ghostMul||1)*r11K.ghost;
 if(e.k===4&&m.judge===e)d*=r11BossTaken(e);
 if(!m.ghost102&&!m.structure)d*=r11HfMul();
 const cc=r11CCWanted();if(cc){m.focus=(m.focus||0)+1;d*=1.25}
 const before=e.hp,crit=damage_r10(e,d,t,force,melee);
 if(e.hp<before){
  if(cc)r11CCFired();
  if(r11SkillCtx()||m.fHit108)r11SkillHit(e);if(crit&&!m.ghost102)r11Stat('crits',1);
  r11Impact(e,before-e.hp,!!crit,Number.isFinite(t)?t:angle(p,e),cc)
 }else if(cc)m.focus=Math.max(0,(m.focus||0)-1);
 return crit
}
// 시전음(직업·칸별로 겹쳐 쌓기)
const R11_CAST=[[['slash'],['slash','ice'],['frostcast'],['wind','slash']],[['pillar'],['summon'],['bolt'],['void']],[['arrow','prism'],['arrow','arrow'],['wind','arrow'],['boom']]];
function r11CastSfx(k){
 const set=R11_CAST[role][k];if(set)set.forEach((n,i)=>r11Sfx(n,.85,i*.05));
 if(k<4&&r11SkillLv(k)>=11)r11Echo(k)
}
// Lv 11·21·31·41 마다 한 번씩 더 터지는 메아리 타격
function r11Echo(k){
 const n=r11Hits(k)-1;if(n<=0)return;const e=closest106(role===0?380:700),o=e?{x:e.x,y:e.y}:at(p,face104(),190),u=r11U(k),col=r11LvCol(accents[role],k);
 for(let h=1;h<=n;h++)event(9*h+4,()=>{if(mode!=='play')return;const R=(110+12*h)*r11Size(k);fx('ring',o,18,col,R);fx('impact',o,12,col,R*.6);r11Sfx(role===1?'bounce':role===2?'arrowhit':'slash',.5);for(const a of m.en)if(a.hp>0&&dist(a,o)<R+(a.rad||0))r11Hit(a,95*u,angle(o,a),5)})
}
// ---- H17 서리 빙륜 돌격: 회전 돌진이 끝나면 '탁!' 얼음 충격파 내리치기
r11Hooks.tick.push(()=>{
 if(mode!=='play'||role!==0)return;
 if(m.roll104){m.r11roll=true;return}
 if(m.r11roll){m.r11roll=false;const u=r11U(3),S=r11Size(3),R=200*S+60;
  r11Shake(11);r11Sfx('heavy',1.1);r11Sfx('ice',.9,.03);
  for(const e of m.en)if(e.hp>0&&dist(e,p)<R+(e.rad||0)){r11Hit(e,260*u,angle(p,e),14);e.frost=Math.max(e.frost||0,85)}
  r11Seq.push({kind:'slam',t0:m.t,x:p.x,y:p.y,R,len:30,art:s=>{const a=m.t-s.t0,k=a/30;c.save();c.globalCompositeOperation='lighter';el(s.x,s.y,s.R*Math.min(1,k*2.2),s.R*.42*Math.min(1,k*2.2),r11LvCol('#9af4ff',3),8*(1-k)+1);for(let i=0;i<12;i++){const t2=i*TAU/12,r=s.R*Math.min(1,k*1.6);line(xy(s.x+cos(t2)*r*.5,s.y+sin(t2)*r*.2,s.x+cos(t2)*r,s.y+sin(t2)*r*.42-20*(1-k)),'#e6ffff',3)}if(a<12)txt('탁!',s.x,s.y-150,40,'#ffffff','center',serif,900,6);c.restore()}})
 }
});

// ---- 별부름이 Q 화염 기둥: 0.3초 불의 룬 원 예고 → 땅에서 하늘로 솟는 거대 불기둥
// ---- 별부름이 W 소환술: 회전하는 소환진 → 원소 정령들이 날아가 폭발
// ---- 별부름이 R 블랙홀: 바라보는 쪽에서 적이 가장 많이 몰린 곳 한가운데
function r11Densest(t,range=760,R=170){
 let best=null,score=0;
 for(const a of m.en){if(a.hp<=0||dist(a,p)>range)continue;if(cos(angle(p,a)-t)<.15)continue;let n=0;for(const b of m.en)if(b.hp>0&&abs(b.x-a.x)<R&&abs(b.y-a.y)<R)n++;if(n>score){score=n;best=a}}
 if(!best)return null;let sx=0,sy=0,n=0;for(const b of m.en)if(b.hp>0&&abs(b.x-best.x)<R&&abs(b.y-best.y)<R){sx+=b.x;sy+=b.y;n++}
 return {x:sx/n,y:sy/n,id:-7,hp:0,rad:0}
}
function skill(i,autoGoal=null){
 if(m&&mode==='play'&&role===1&&!m.r11charge){
  const k=slot10.indexOf(i);
  if((k===0||k===1)&&p.cd[i]<=0&&unlocked104(k)&&!m.respawn&&!m.motionF&&!(p.dash>0)){return r11MageCast(k,i,autoGoal)}
  if(k===3&&!autoGoal&&p.cd[i]<=0){const t=face104(),d=r11Densest(t)||r11Densest(t,900,240);if(d)autoGoal=d}
 }
 return r11SkillA(i,autoGoal)
}
function r11MageCast(k,i,goal){
 const e=goal&&goal.hp>0?goal:closest106(700),t=e?angle(p,e):face104(),o=e?{x:e.x,y:e.y}:at(p,t,320),u=r11U(k),lv=r11SkillLv(k),S=r11Size(k);
 p.cd[i]=castTime106(k);p.cast=true;p.atk=12;p.atkLen=12;lock10(t);m.notice=names10[1][k];m.castTime=45;m.hitKind=k;m.hitEnd=m.t+60;m.bloom108=m.t+22;
 m.r11cast={k,t:m.t,hits:0};r11GainSkill(k,3);r11Stat('casts',1);
 if(k===0){
  const n=1+Math.floor((lv-1)/12);r11Sfx('fire',.6);
  for(let j=0;j<n;j++){const q=j?at(o,t+TAU*(j-1)/Math.max(1,n-1),160+20*(j%2)):o;
   r11Seq.push({kind:'pillar',t0:m.t+j*6,x:q.x,y:q.y,u,S,len:66,tick:r11PillarTick,art:r11PillarArt})}
 }else{
  const n=3+Math.floor((lv-1)/10);r11Sfx('summon',1);
  r11Seq.push({kind:'summon',t0:m.t,x:o.x,y:o.y,u,S,n,len:70,spirits:[],tick:r11SummonTick,art:r11SummonArt})
 }
 trigger106(6,e||o,t);r11CastSfx(k)
}
function r11PillarTick(s){
 const a=m.t-s.t0;
 if(a===18){r11Sfx('pillar',1);r11Shake(7);fx('melt',s,78,'#ff8453',108*s.S);const R=(150+6*min(10,m.magicLevel))*s.S;for(const e of m.en)if(e.hp>0&&dist(e,s)<R+(e.rad||0)){damage(e,270*s.u,angle(s,e),10);e.burn9=m.t+110}contact(3)}
 return a>s.len
}
function r11PillarArt(s){
 const a=m.t-s.t0;if(a<0)return;const S=s.S,col=r11LvCol('#ff7a2a',0),R=(95+40*S);
 c.save();c.globalCompositeOperation='lighter';
 if(a<18){const k=a/18;el(s.x,s.y,R*k,R*.38*k,col,3);el(s.x,s.y,R*.7*k,R*.27*k,'#ffd27a',2);for(let i=0;i<8;i++){const t2=i*TAU/8+a*.08;rect(s.x+cos(t2)*R*.85*k-3,s.y+sin(t2)*R*.32*k-3,6,6,'#ffe08a')}}
 else{const b=a-18,rise=Math.min(1,b/7),fade=b>34?1-(b-34)/14:1,H=(360+260*S)*rise,W=(46+40*S);c.globalAlpha=Math.max(0,fade);
  const g=c.createLinearGradient(0,s.y-H,0,s.y);g.addColorStop(0,'#ff3d0000');g.addColorStop(.25,col);g.addColorStop(.7,'#ffb347');g.addColorStop(1,'#fff3c4');
  c.fillStyle=g;c.beginPath();c.moveTo(s.x-W,s.y);for(let y=0;y<=1;y+=.1)c.lineTo(s.x-W*(1-y*.55)+sin(m.t*.6+y*9)*8*S,s.y-H*y);for(let y=1;y>=0;y-=.1)c.lineTo(s.x+W*(1-y*.55)+sin(m.t*.5+y*8)*8*S,s.y-H*y);c.closePath();c.fill();
  const w2=W*.45;c.fillStyle='#fff4d0';c.globalAlpha=.7*Math.max(0,fade);c.fillRect(s.x-w2*.5+sin(m.t*.9)*3,s.y-H*.92,w2,H*.92);
  c.globalAlpha=Math.max(0,fade);el(s.x,s.y,W*1.6,W*.55,'#ffb347',4);glow(s.x,s.y-H*.4,W*2.4,'#ff7a2a',.7);
  for(let i=0;i<10;i++){const y=(b*9+i*53)%H,x=s.x+sin(i*2.1+b*.3)*W*.9;rect(x,s.y-y,4,4,i%2?'#ffe08a':'#ff5a1f')}}
 c.restore()
}
function r11SummonTick(s){
 const a=m.t-s.t0;
 if(a===16){for(let j=0;j<s.n;j++){const el2=j%3;s.spirits.push({x:s.x,y:s.y-40,el:el2,t0:m.t+j*4,to:null,done:false,trail:[]})}r11Sfx('summon',.8,0,1.3)}
 for(const q of s.spirits){if(q.done||m.t<q.t0)continue;
  if(!q.to||q.to.hp<=0){let best=null,d=520;for(const e of m.en)if(e.hp>0&&dist(e,s)<d&&!s.spirits.some(z=>z!==q&&z.to===e&&!z.done)){d=dist(e,s);best=e}q.to=best||{x:s.x+(Math.random()-.5)*300,y:s.y+(Math.random()-.5)*200,hp:1,fake:true}}
  const dx=q.to.x-q.x,dy=q.to.y-30-q.y,d=Math.hypot(dx,dy),sp=13;q.trail.push({x:q.x,y:q.y});if(q.trail.length>10)q.trail.shift();
  if(d<sp){q.done=true;const R=(121+6*min(10,m.magicLevel))*s.S;r11Sfx(q.el===1?'ice':q.el===2?'bolt':'bounce',.55);fx('burst',q.to,14,['#ff8a3a','#9af4ff','#c29bff'][q.el],R*.8);
   for(const e of m.en)if(e.hp>0&&dist(e,q.to)<R+(e.rad||0)){damage(e,136*s.u,angle(q.to,e),8);if(q.el===1)e.frost=Math.max(e.frost||0,70);if(q.el===0)e.burn9=m.t+90}}
  else{q.x+=dx/d*sp;q.y+=dy/d*sp+sin((m.t+q.t0)*.4)*2}
 }
 return a>s.len&&s.spirits.every(q=>q.done)||a>200
}
function r11SummonArt(s){
 const a=m.t-s.t0,S=s.S,R=(110+60*S),col=r11LvCol('#c49bff',1);c.save();c.globalCompositeOperation='lighter';
 const k=Math.min(1,a/12),fade=a>50?Math.max(0,1-(a-50)/20):1;c.globalAlpha=fade;
 el(s.x,s.y,R*k,R*.4*k,col,3);el(s.x,s.y,R*.78*k,R*.31*k,'#ffe7a8',2);el(s.x,s.y,R*.5*k,R*.2*k,col,2);
 for(let i=0;i<6;i++){const t2=i*TAU/6+a*.05,x=s.x+cos(t2)*R*.78*k,y=s.y+sin(t2)*R*.31*k;gem(x,y,6,'#ffe7a8');line(xy(x,y,s.x+cos(t2+2.09)*R*.78*k,s.y+sin(t2+2.09)*R*.31*k),col+'88',1.5)}
 glow(s.x,s.y-20,R*.9*k,col,.35);c.globalAlpha=1;
 for(const q of s.spirits){if(q.done||m.t<q.t0)continue;const cc=['#ff8a3a','#9af4ff','#c29bff'][q.el];
  for(let i=0;i<q.trail.length;i++)glow(q.trail[i].x,q.trail[i].y,6+i*1.6,cc,.15+i*.05);
  glow(q.x,q.y,26,cc,.95);el(q.x,q.y,9,10,'#ffffff');el(q.x-3,q.y-2,2,2,'#203050');el(q.x+3,q.y-2,2,2,'#203050');
  line(xy(q.x-9,q.y-4,q.x-20,q.y-14+sin(m.t*.8)*4,q.x-12,q.y),cc,1,true);line(xy(q.x+9,q.y-4,q.x+20,q.y-14+sin(m.t*.8)*4,q.x+12,q.y),cc,1,true)}
 c.restore()
}
// 블랙홀 그림: 짙은 사건의 지평선 구체 + 밝은 강착 원반 + 안으로 빨려드는 줄무늬
function r11HoleArt(){
 const v=m.arc102;if(!v||v.j!==1)return;const age=m.t-v.t,k=Math.min(1,age/14),fade=age>104?Math.max(0,1-(age-104)/12):1,S=r11Size(3),R=v.r;
 if(v!==r11.lastHole){r11.lastHole=v;r11Sfx('void',1);r11Sfx('gravity',.6,.1)}
 c.save();c.globalAlpha=fade;c.globalCompositeOperation='lighter';
 for(let i=0;i<26;i++){const t2=i*2.399+age*.02,ph=((age*.035+i*.137)%1),r=R*(1-ph);line(xy(v.x+cos(t2)*r,v.y-30+sin(t2)*r*.5,v.x+cos(t2+.35)*r*.72,v.y-30+sin(t2+.35)*r*.36),i%3?'#a77dff88':'#ffd6ff99',2+2*ph)}
 for(let i=0;i<3;i++){c.save();c.translate(v.x,v.y-30);c.rotate(-.3+i*.05);c.beginPath();c.ellipse(0,0,(70+40*S+i*18)*k,(18+10*S+i*5)*k,0,0,TAU);c.lineWidth=5-i;c.strokeStyle=['#ffe2ff','#c78bff','#7a4dff'][i];c.stroke();c.restore()}
 glow(v.x,v.y-30,(120+70*S)*k,'#9a5cff',.6);
 c.globalCompositeOperation='source-over';const r=(30+20*S)*k*(1+.04*sin(age*.4));
 const g=c.createRadialGradient(v.x,v.y-30,r*.2,v.x,v.y-30,r);g.addColorStop(0,'#000000');g.addColorStop(.8,'#07020f');g.addColorStop(1,'#2a0f4a');c.fillStyle=g;c.beginPath();c.arc(v.x,v.y-30,r,0,TAU);c.fill();
 c.globalCompositeOperation='lighter';c.beginPath();c.arc(v.x,v.y-30,r+2,0,TAU);c.lineWidth=2.5;c.strokeStyle='#f4dcff';c.stroke();
 c.restore()
}
// 얼쓰 퀘이크: 땅이 갈라지는 균열(불빛 틈) + 바위 파편·흙먼지 + 연쇄 충격파
function r11QuakeArt(){
 const q=m.quake102;if(!q)return;const age=m.t-q.t;if(age>70)return;
 if(q!==r11.lastQuake){r11.lastQuake=q;r11Sfx('quake',1);r11Shake(9);const S=r11Size(5),cracks=[];
  for(let i=0;i<7+Math.floor(r11LvT(5)*6);i++){let a=i*TAU/(7+Math.floor(r11LvT(5)*6))+Math.random()*.4,x=q.x,y=q.y,pts=[x,y];const L=(220+200*S)*(0.7+Math.random()*.5);for(let d=0;d<L;d+=26){a+=(Math.random()-.5)*.7;x+=cos(a)*26;y+=sin(a)*26*.55;pts.push(x,y)}cracks.push(pts)}
  q.r11={cracks,rocks:Array.from({length:22},()=>({a:Math.random()*TAU,r:Math.random()*(200+150*S),v:4+Math.random()*7,s:3+Math.random()*6}))}}
 const z=q.r11;if(!z)return;const grow=Math.min(1,age/14),fade=age>50?1-(age-50)/20:1;
 c.save();c.globalAlpha=Math.max(0,fade);
 for(const pts of z.cracks){const n=Math.max(4,Math.floor(pts.length*grow/2)*2);c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<n;i+=2)c.lineTo(pts[i],pts[i+1]);c.lineWidth=11;c.strokeStyle='#1a0d06';c.stroke();c.lineWidth=5;c.strokeStyle='#ff6a1c';c.stroke();c.lineWidth=2;c.strokeStyle='#ffe08a';c.stroke()}
 c.globalCompositeOperation='lighter';for(let j=0;j<6;j++){const b=age-(1+j*5);if(b<0||b>18)continue;const r=(140+j*70)*r11Size(5)*(b/18);el(q.x,q.y,r,r*.45,'#ffb35c',6*(1-b/18)+1)}
 c.globalCompositeOperation='source-over';
 for(const k of z.rocks){const b=Math.min(age,40),x=q.x+cos(k.a)*k.r,y=q.y+sin(k.a)*k.r*.5-(k.v*b-0.35*b*b);if(y>q.y+sin(k.a)*k.r*.5+2)continue;rect(x,y,k.s,k.s,'#5a4434');rect(x,y,k.s*.6,k.s*.6,'#8a6a4a')}
 for(let i=0;i<8;i++){const t2=i*TAU/8,r=60+age*3;glow(q.x+cos(t2)*r,q.y+sin(t2)*r*.45-age,40+age,'#8a7460',.18*fade)}
 c.restore()
}
// 빙결 장벽(얼음): 얼음 결정 가시가 둥글게 솟고 산산조각
function r11IceBurst(r){
 r11Sfx('ice',1);r11Sfx('frostcast',.5);const S=r11Size(4);
 r11Seq.push({kind:'iceburst',t0:m.t,x:p.x,y:p.y,r,S,len:40,art:s=>{const a=m.t-s.t0,k=Math.min(1,a/10),f=a>24?1-(a-24)/16:1;c.save();c.globalAlpha=Math.max(0,f);c.globalCompositeOperation='lighter';
  const n=14+Math.floor(10*r11LvT(4));for(let i=0;i<n;i++){const t2=i*TAU/n,R=s.r*(.55+.4*((i*.37)%1))*k,x=s.x+cos(t2)*R,y=s.y+sin(t2)*R*.45,h=(30+40*s.S)*(1-Math.max(0,a-18)/22);line(xy(x-8,y,x,y-h,x+8,y),'#9af4ffcc',1,true);line(xy(x-3,y-3,x,y-h*.9,x+2,y-3),'#ffffff',1,true)}
  el(s.x,s.y,s.r*k,s.r*.45*k,'#c8fbff',4);glow(s.x,s.y-30,s.r*.7,'#9af4ff',.4);c.restore()}})
}
// ---- 세계 좌표 그림 묶음 (battlefield 안, 영웅 뒤)
function r11World(){
 if(!m)return;
 try{r11ChargeArt()}catch(z){}
 if(role===1){try{r11HoleArt()}catch(z){}try{r11QuakeArt()}catch(z){}}
 r11SeqArt();
 for(const f of r11Hooks.world||[])try{f()}catch(z){console.warn('r11 world',z)}
}
r11Hooks.world=[];
