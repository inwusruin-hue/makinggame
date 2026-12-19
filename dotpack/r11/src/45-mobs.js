// ---- H20 H32 몬스터: 짝대기(직선) 선 전부 제거 → 진짜 투사체(화살·창·도끼·불덩이·마법탄·돌) + 근접 휘두르기/찌르기 궤적,
//      방패 막기 '팅!' + '씨익' 말풍선(도트 표정) 또렷하게, 팩 도트 몬스터도 맞으면 하얗게 번쩍, 밀도 70%(한 마리 체력·보상 보정)

// 밀도 70%: 웨이브 마릿수 ×0.7, 한 마리 체력 ×1.15, 처치 골드 ×1.43, 룬은 5마리마다
function waveCount108(n,hard){return Math.max(8,Math.round(waveCount108_r10(n,hard)*.7))}
function r11Spawned(a){if(!a||a.k===4)return;a.hp=a.max=Math.round(a.max*1.15*r11ShadowPressure()*r11K.mobHP);if(r11K.mobSpd!==1&&a.speed)a.speed*=r11K.mobSpd}

// ---- 팩 도트 몬스터 그리기(+ 하얀 번쩍임). 흰 실루엣은 아틀라스마다 한 번, 잠깐 뒤에 만들어 둠
const r11WhiteMap=new WeakMap();
function r11White(img){
 let v=r11WhiteMap.get(img);if(v!==undefined)return v;r11WhiteMap.set(img,null);
 setTimeout(()=>{try{const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const g=cv.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffffff';g.fillRect(0,0,cv.width,cv.height);r11WhiteMap.set(img,cv)}catch(z){}},0);
 return null
}
function r11MobDraw(a,d,x,y,ax,ay,w,h){
 const fl=a.r11fl>clock&&!softFlash?r11White(d.img):null;
 if(a.facing>0){c.setTransform(-1,0,0,1,x,0);c.drawImage(d.img,d.sx,d.sy,d.w,d.h,-ax,y-ay,w,h);
  if(fl){const g=c.globalAlpha;c.globalAlpha=g*.86;c.drawImage(fl,d.sx,d.sy,d.w,d.h,-ax,y-ay,w,h);c.globalAlpha=g}c.resetTransform()}
 else{c.drawImage(d.img,d.sx,d.sy,d.w,d.h,x-ax,y-ay,w,h);
  if(fl){const g=c.globalAlpha;c.globalAlpha=g*.86;c.drawImage(fl,d.sx,d.sy,d.w,d.h,x-ax,y-ay,w,h);c.globalAlpha=g}}
}

// ---- 이름으로 무기·속성 고르기(한 번만 계산)
function r11MobName(e){if(!e)return '';if(e.r11nm!=null)return e.r11nm;let s='';try{s=e._dpOK&&DP?DP.name(e)||'':''}catch(z){}if(!s)s=speciesNames[Math.floor((e.skin|0)/10)]||'';return e.r11nm=s}
function r11Elem(e){const s=r11MobName(e);return /화염|용암|불꽃|염/.test(s)?'fire':/빙결|서리|얼음|빙/.test(s)?'frost':/뇌전|번개|뇌/.test(s)?'spark':/역병|독|부패/.test(s)?'poison':/신성|빛|성/.test(s)?'holy':/공허|암흑|그림자|심연|흑/.test(s)?'void':''}
function r11Weapon(e){if(e.r11wp)return e.r11wp;const s=r11MobName(e);return e.r11wp=/창/.test(s)?'spear':/도끼/.test(s)?'axe':/활|궁|석궁|저격/.test(s)?'bow':/주술|마법|술사|사제|무녀|마녀/.test(s)?'staff':/망치|철퇴|곤봉/.test(s)?'mace':'blade'}
const R11_ELEMCOL={fire:['#ff7a2a','#ffd27a'],frost:['#7fd8ff','#e8fbff'],spark:['#ffe066','#ffffff'],poison:['#7dff6a','#e8ffd0'],holy:['#ffe9a0','#ffffff'],void:['#b07aff','#f0e0ff'],'':['#ff9a4a','#ffe8c0']};

// ---- 투사체 그림(도트, 오른쪽을 향함)
let R11_PROJ=null;
function r11ProjArt(){
 if(R11_PROJ)return R11_PROJ;
 R11_PROJ={
  arrow:r11Raster(26,7,a=>{a.rect(4,3,17,1.4,'#8a5a32');a.poly([20,1,25.5,3.6,20,6.2],r11Grad('#f2f6fa','#8a96a8',1,6));a.poly([0,.6,6,3,0,3],'#d8443a');a.poly([0,6.4,6,4,0,4],'#a82a22')},{light:.35}),
  spear:r11Raster(38,7,a=>{a.rect(2,3,27,1.6,r11Grad('#a87848','#5a3a1a',2,5));a.poly([28,.6,37.5,3.7,28,6.6],r11Grad('#ffffff','#7a8698',1,6));a.rect(26,2.4,2,3,'#c8a050')},{light:.35}),
  axe:r11Raster(16,16,a=>{a.seg(3,13,11,5,2,'#7a5028');a.poly([8,2,15,4,13,10,10,7],r11Grad('#eef2f8','#6a7486',3,10));a.dot(12,4,'#ffffff')},{light:.3}),
  rock:r11Raster(16,16,a=>{a.circ(8,8,6.8,r11Grad('#a89a86','#4e4436',2,15));a.circ(6,6,2,'#bcae98');a.seg(9,5,11,10,1,'#3a3226');a.dot(5,10,'#3a3226');a.dot(11,12,'#6a5e4c')},{light:.25})
 };
 return R11_PROJ
}
function r11ProjKind(w){
 if(w.r11k)return w.r11k;const e=w.from;let k='arrow';
 if(w.sourceK===3)k='rock';
 else if(w.sourceK===5){const el=r11Elem(e);k=el==='frost'?'frost':el==='spark'?'spark':el==='void'||el==='poison'||el==='holy'?'orb':'fire'}
 else{const wp=e?r11Weapon(e):'bow';k=wp==='spear'?'spear':wp==='axe'?'axe':wp==='staff'?'orb':'arrow'}
 return w.r11k=k
}
function r11ProjPos(w,u){return {x:w.x+(w.ox-w.x)*u,y:w.y+(w.oy-w.y)*u-27-(w.sourceK===3?150:w.sourceK===5?110:70)*Math.sin(u*Math.PI),gx:w.x+(w.ox-w.x)*u,gy:w.y+(w.oy-w.y)*u}}
function r11Proj(w,h,t){
 const u=Math.max(0,h/Math.max(1,w.span)),P=r11ProjPos(w,u),Q=r11ProjPos(w,Math.min(1,u+.06)),ang=Math.atan2(P.y-Q.y,P.x-Q.x),k=r11ProjKind(w),A=r11ProjArt();
 // 땅 그림자
 const hgt=P.gy-P.y;c.save();c.globalAlpha*=Math.max(.12,.38-hgt/500);c.fillStyle='#000';c.beginPath();c.ellipse(P.gx,P.gy-4,10+(k==='rock'?8:0),4,0,0,Math.PI*2);c.fill();c.restore();
 c.save();c.imageSmoothingEnabled=false;
 if(k==='arrow'||k==='spear'){
  const art=A[k],s=k==='spear'?1.7:1.6;c.translate(P.x,P.y);c.rotate(ang);
  const g=c.globalAlpha;c.globalAlpha=g*.22;c.drawImage(art,-art.width*s-16,-art.height*s/2,art.width*s,art.height*s);c.globalAlpha=g*.45;c.drawImage(art,-art.width*s-8,-art.height*s/2,art.width*s,art.height*s);c.globalAlpha=g;
  c.drawImage(art,-art.width*s,-art.height*s/2,art.width*s,art.height*s)
 }else if(k==='axe'||k==='rock'){
  const art=A[k],s=k==='rock'?2.4:1.8;c.translate(P.x,P.y);c.rotate(t*(k==='rock'?.25:.55));c.drawImage(art,-art.width*s/2,-art.height*s/2,art.width*s,art.height*s)
 }else{
  const col=k==='fire'?R11_ELEMCOL.fire:k==='frost'?R11_ELEMCOL.frost:k==='spark'?R11_ELEMCOL.spark:R11_ELEMCOL[r11Elem(w.from)||'void'];
  c.globalCompositeOperation='lighter';
  for(let j=5;j>=1;j--){const T=r11ProjPos(w,Math.min(1,u+j*.035));c.globalAlpha=.11*(6-j);c.fillStyle=col[0];c.beginPath();c.arc(T.x,T.y,9-j,0,Math.PI*2);c.fill()}
  glow(P.x,P.y,30,col[0],.75);c.globalAlpha=1;c.fillStyle=col[0];c.beginPath();c.arc(P.x,P.y,8,0,Math.PI*2);c.fill();
  c.fillStyle=col[1];c.beginPath();c.arc(P.x-1.5,P.y-1.5,4,0,Math.PI*2);c.fill();
  if(k==='spark'&&t%3===0){c.strokeStyle=col[1];c.lineWidth=1.5;c.beginPath();c.moveTo(P.x,P.y);c.lineTo(P.x+(Math.random()-.5)*26,P.y+(Math.random()-.5)*26);c.stroke()}
 }
 c.restore()
}

// ---- 근접: 휘두르기 초승달 궤적 / 창은 찌르기
function r11Swing(e,t){
 const s=(e.swing108-t)/9;if(s<=0||s>1)return;
 const x=e.x,y=e.y-34,a=Math.atan2(e.ty-y-10,e.tx-x),wp=r11Weapon(e),el=R11_ELEMCOL[r11Elem(e)],big=e.elite||e.titan?1.35:1;
 c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(a);
 if(wp==='spear'){
  const ext=Math.sin((1-s)*Math.PI),L=(26+46*ext)*big;
  c.globalAlpha=.75*s+.2;c.fillStyle=el[0];c.fillRect(14,-4,L,8);c.fillStyle=el[1];c.fillRect(14,-1.5,L+6,3);
  c.globalAlpha=s;c.fillStyle='#ffffff';c.beginPath();c.moveTo(14+L+14,0);c.lineTo(14+L,-5);c.lineTo(14+L,5);c.fill();
  if(s>.5){c.globalAlpha=(s-.5)*1.6;c.fillRect(14+L+10,-1,10,2);c.fillRect(14+L+14,-5,2,10)}
 }else{
  const r=(wp==='mace'||wp==='axe'?38:44)*big,span=2.3,p=Math.min(1,(1-s)*1.8),a0=-span/2,a1=a0+span*p;
  c.lineCap='round';
  c.globalAlpha=.42*s+.12;c.strokeStyle=el[0];c.lineWidth=12*big;c.beginPath();c.arc(-8,0,r,a0,a1);c.stroke();
  c.globalAlpha=.95*s;c.strokeStyle=el[1];c.lineWidth=3.2*big;c.beginPath();c.arc(-8,0,r,Math.max(a0,a1-.9),a1);c.stroke();
  if(s>.55){c.globalAlpha=(s-.55)*2;c.fillStyle='#ffffff';const hx=-8+r*Math.cos(a1),hy=r*Math.sin(a1);c.fillRect(hx-1,hy-6,2,12);c.fillRect(hx-6,hy-1,12,2)}
 }
 c.restore()
}

// ---- 지원 사격 줄(수비대 등)도 직선 대신 날아가는 빛 화살 / 연쇄 번개는 지그재그 번개
function r11Tracers(t){
 for(const q of m.tracers){
  const life=7,pr=Math.min(1,Math.max(0,1-(q.end-t)/life)),dx=q.u-q.x,dy=q.v-q.y,L=Math.hypot(dx,dy)||1,col=q.color||'#adffff';
  if(col==='#ffe066'){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=col;c.lineWidth=2.5;c.globalAlpha=.85*(1-pr*.6);c.beginPath();c.moveTo(q.x,q.y);
   const n=Math.max(3,Math.round(L/34));for(let i=1;i<n;i++){const f=i/n,j=((i*7+t)%5-2)*7;c.lineTo(q.x+dx*f-dy/L*j,q.y+dy*f+dx/L*j)}c.lineTo(q.u,q.v);c.stroke();c.restore();continue}
  const hx=q.x+dx*Math.min(1,pr*1.25),hy=q.y+dy*Math.min(1,pr*1.25),tl=Math.min(44,L*.45);
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  c.globalAlpha=.35;c.strokeStyle=col;c.lineWidth=7;c.beginPath();c.moveTo(hx-dx/L*tl,hy-dy/L*tl);c.lineTo(hx,hy);c.stroke();
  c.globalAlpha=.95;c.strokeStyle='#ffffff';c.lineWidth=2.2;c.beginPath();c.moveTo(hx-dx/L*tl*.6,hy-dy/L*tl*.6);c.lineTo(hx,hy);c.stroke();
  if(pr>=.78){c.globalAlpha=(1-pr)*4;glow(q.u,q.v,18,col,.9)}
  c.restore()
 }
}

// ---- 원래 tele9 대신: 직선 표시 없음. 원거리가 '나'를 노릴 때만 땅 표시, 곧 칠 때 '!'
function tele9(){
 const t=m.t;let budget=14,sw=40;
 r11Tracers(t);
 for(const w of m.zones){
  const h=w.at-t;if(h<0)continue;
  if(w.special){c.drawImage(ringlets[1][t%12],w.x-w.r,w.y-w.r,2*w.r,2*w.r);el(w.x,w.y,w.r*.79,w.r*.79,'#ff7351',3,-PI/2,TAU*(1-h/52)-PI/2);continue}
  if(w.from)r11Proj(w,h,t);
  if(!w.from||w.r>40&&w.v===p)c.drawImage(ringlets[w.from?1:3][t%12],w.x-w.r,w.y-w.r*.7,2*w.r,w.r*1.4)
 }
 for(const e of m.en){
  if(e.tag&&here(e)){const g=c.globalAlpha;c.globalAlpha=g*.62;c.drawImage(sparkArt[2],e.x-7,e.y-90,14,16);c.globalAlpha=g}
  if(e.swing108>t&&e.k!==2&&e.k!==5&&e.k!==3&&e.k!==4&&sw>0&&here(e)){sw--;r11Swing(e,t)}
  if(!e.wind||!here(e))continue;
  if(e.k===4)continue;
  if(budget<=0)continue;
  if((e.k===2||e.k===5||e.k===3)&&e.tgt===p){budget--;c.drawImage(ringlets[1][t%12],e.tx-34,e.ty-19,68,38)}
  if(e.wind<14){budget--;txt('!',e.x,e.y-106,24,'#ffb24f','center',serif,900,4)}
 }
}
// 원래 effects10 에서 공격 준비 주황 직선만 뺌
function effects10(){
 if(m.beam&&m.beam.end>m.t){let a=m.beam;c.save();c.translate(a.x,a.y-40);c.rotate(a.t);c.globalAlpha=(a.end-m.t)/15;c.drawImage(shaft,-80,-55,1230,110);c.restore()}
 if(m.tierUp>0){c.save();c.globalAlpha=m.tierUp/(softFlash?110:42);halo87(role,p.x,p.y-50,120);c.restore()}
 const atlas=alertMark103;
 for(const e of m.en)if((e.k===0||e.k===3||e.k===5)&&here(e)&&(e.wind>0||e.k===3||e.elite))native10(atlas,e.x-atlas.width/2.4,e.y-101-atlas.height/2.4)
}

// ---- 방패 막기: 방패 번쩍 + 크게 '팅!' + '씨익' 말풍선(도트 웃는 얼굴)
function guard108(e){const r=guard108_r10(e);if(r){r11Sfx('ting',.95,0,.95+Math.random()*.12);r11Stop(1);if(here(e))r11Kick(Math.cos(angle(p,e)),Math.sin(angle(p,e)),2.5,.04)}return r}
const r11Bub=new Map();let r11TingTile=null;
function r11Smirk(){return r11IcoArt('smirk')}
R11_ICON_N.smirk=10;R11_ICONS.smirk=a=>{a.circ(5,5,4.6,r11Grad('#ffe066','#e0a020',1,9));a.rect(2.6,3.6,1.6,1,'#3a2410');a.rect(6,3.4,1.8,1.2,'#3a2410');a.poly([3,7,6.4,6.6,7.6,5.6,7.8,6.6,6.4,7.8,3,7.8],'#3a2410')};
function r11GuardBubble(i){
 const s=['씨익','끼이익!','씨익'][i],key=s;let t=r11Bub.get(key);if(t)return t;
 const tile=labelTile(s,12,'#2a160c',font,900,0),ic=i===1?null:r11Smirk(),icW=ic?11:0,W=Math.ceil(tile.width/2)+6+icW,H=Math.ceil(tile.height/2)+7;
 t=render10(W*2,H*2,()=>{
  const P=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x*2,y*2,w*2,h*2)},o='#1b1024',f='#fff1cf',sh='#e6c48a',hy=H-5,cx=(W>>1)-1;
  P(2,0,W-4,1,o);P(0,2,1,hy-3,o);P(W-1,2,1,hy-3,o);P(1,1,1,1,o);P(W-2,1,1,1,o);P(1,hy-1,1,1,o);P(W-2,hy-1,1,1,o);P(2,hy,W-4,1,o);
  P(2,1,W-4,hy-1,f);P(1,2,W-2,hy-3,f);P(2,hy-1,W-4,1,sh);P(W-2,2,1,hy-3,sh);P(2,1,2,1,'#ffffff');
  P(cx,hy,3,1,f);P(cx-1,hy,1,2,o);P(cx+3,hy,1,1,o);P(cx,hy+1,2,1,f);P(cx+2,hy+1,1,1,o);P(cx,hy+2,1,1,f);P(cx+1,hy+2,1,1,o);P(cx-1,hy+2,1,2,o);P(cx,hy+3,1,1,o);
  c.drawImage(tile,Math.round(W-icW-tile.width/2),Math.round(hy-tile.height/2));
  if(ic){c.imageSmoothingEnabled=false;c.drawImage(ic,(W-icW-2)*2,Math.round(hy-5)*2-2,20,20)}
 });
 r11Bub.set(key,t);return t
}
function kitDot108(a,x,y,top,guard,w){
 if(a.titan&&a.landed108>m.t){const f=dust108[7-(a.landed108-m.t)];if(f)c.drawImage(f,x-76,y-48)}
 if(!guard)return;
 const side=a.facing>0?1:-1,g=c.globalAlpha,sx=round(x+side*w*.24),sy=round((y+top)/2-6),k=Math.min(1,(guard-20)/8);
 if(guard>20){const s=ting108d();c.save();c.globalCompositeOperation='lighter';c.globalAlpha=g*k;
  const z=1.6+.8*k;c.drawImage(s,round(sx-s.width*z/2),round(sy-s.height*z/2),s.width*z,s.height*z);
  c.strokeStyle='#bff8ff';c.lineWidth=3;c.beginPath();c.arc(sx,sy,14+(1-k)*26,0,Math.PI*2);c.stroke();c.restore()}
 if(guard>12){const T=r11TingTile||(r11TingTile=labelTile('팅!',17,'#e9fdff',font,900,4)),pop=guard>28?1.35-(guard-28)*.05:1;
  c.save();c.globalAlpha=g*Math.min(1,(guard-12)/6);c.drawImage(T,round(sx-T.width*pop/2),round(top-T.height*pop-38),T.width*pop,T.height*pop);c.restore()}
 const b=r11GuardBubble(a.id%3);c.drawImage(b,x-(b.width>>1),top-b.height-16)
}
