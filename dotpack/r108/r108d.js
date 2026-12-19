// ===================== R10.8-dotpack · 2026-12-19 =====================
// 도트 팩(siege-dot-pack.js v1.1) 합본 + 요구사항 1~27 보완.
// 이 블록은 게임 본문 맨 끝(boot106 앞)에 붙는다. 같은 이름 함수는 뒤에 있는 것이 이긴다.
var DP=null;
function dotInstall108(){
 try{if(window.SiegeDotPack&&SiegeDotPack.host){SiegeDotPack.host.install({});DP=SiegeDotPack.host}}
 catch(z){DP=null;console.warn('dot pack off',z)}
}

// ---- #7 #22 #23 #26 몬스터: 팩 도트(웨이브마다 3,420종 중 줄별 조합) / 아직 안 구워졌으면 원래 그림
function drawArmy(){
 let tr=stageMatrix10;c.save();c.resetTransform();let flares=0,row=0;
 const lines=[O9-WY104+10,O9+WY104+10],dp=DP,wave=m.wave,tick=m.t;
 for(let i=0;i<=ordered.length;i++){
  const a=ordered[i];
  while(row<2&&(!a||a.y>=lines[row])){drawRow104(row?2:0,tr);row++}
  if(!a)break;
  let b=bestiary102[a.skin],q=a.stride102||0;if(!b)continue;
  if(!a.stun&&(a.dx||a.dy||a.k===1||a.rush||!a.wind&&a.cd>26)){
    let f=q;q=a.stride102=q+b.step*1.34*(a.frost?.6:1)*(a.rush?2:1);
    if(a.titan&&Math.floor(f/PI)!==Math.floor(q/PI))a.landed108=m.t+7
  }
  const x=round(tr.e+a.x*1.2),y=round(tr.f+a.y*1.2)-(a.k===1?round(21+sin(q)*7):0);
  const guard=a.taunt108>tick?a.taunt108-tick:0;
  let d=null;if(dp){try{d=dp.frame(a,q,wave,tick,guard)}catch(z){d=null}}
  a._dpOK=!!d;
  let w,h,top;
  if(d){
   const ax=d.ax*d.k,ay=d.ay*d.k,half=max(ax,d.dw-ax);
   if(x-half>=1920||y-ay>=1080||x+half<=0||y<-8)continue;
   w=d.dw;h=d.dh;
   if(a.facing>0){c.setTransform(-1,0,0,1,x,0);c.drawImage(d.img,d.sx,d.sy,d.w,d.h,-ax,y-ay,w,h);c.resetTransform()}
   else c.drawImage(d.img,d.sx,d.sy,d.w,d.h,x-ax,y-ay,w,h);
   h=min(h,d.st+8);top=round(y-d.st)-7;a._dpSt=d.st;
   kitDot108(a,x,y,top,guard,w)
  }else{
   const pic=b.frames[Math.floor(q*1.27324)&7],k=(a.elite?1.27:1);
   w=round(pic.width*k);h=round(pic.height*k);const xx=x-(w>>1),yy=y-h+6;
   if(xx>=1920||yy>=1080||xx+w<=0||y<-8)continue;
   if(a.facing>0){c.setTransform(-1,0,0,1,x,0);k===1?c.drawImage(pic,-(w>>1),yy):c.drawImage(pic,-(w>>1),yy,w,h);c.resetTransform()}
   else k===1?c.drawImage(pic,xx,yy):c.drawImage(pic,xx,yy,w,h);
   kit108(a,b,x,y,w,h,q);
   top=round(y-(b.h*1.5||pic.height*.8)*k)-7
  }
  const cy=round(y-h*.53);
  if(a.wind||a.flash&&a.blast<=m.t){let s=a.flash?0:1;c.drawImage(sparkArt[s],x-21,cy-24,42,48)}
  const big=a.elite||a.titan||a.k===3,bw=big?42:30;
  const nt=nameTile104(a,b),ink=a.k===3?'#ff8834':a.elite?'#db7aff':a.titan?'#ffb24a':'#ff4d42',filled=max(1,round(bw*clamp(a.hp/a.max,0,1)));
  let mk=ink+bw,plate=nt[mk];
  if(!plate){
   const span=max(48,nt.width+2),hh=nt.height;
   plate=nt[mk]=render10(span,hh+13,()=>{
    c.drawImage(nt,round(span/2-nt.width/2),round(hh/2-7));
    c.fillStyle='#0b0812';c.fillRect((span-bw)>>1,hh,bw+2,5);
    c.fillStyle=ink;c.fillRect(((span-bw)>>1)+1,hh+1,bw,3)
   })
  }
  c.drawImage(plate,x-(plate.width>>1)-1,top-nt.height-1);
  if(filled<bw){c.fillStyle='#0b0812';c.fillRect(x-(bw>>1)+filled,top,bw-filled,3)}
  if(a.k===3||a.titan)c.drawImage(sparkArt[4],x-13,top-38,26,26);
  if(a.blast>m.t&&(a.big||flares++<42)){let pic2=(a.big?impact102:shards103)[a.brand]?.[Math.floor((12-a.blast+m.t)/2)],r=a.big?57:36;
    if(pic2)c.drawImage(pic2,x-r,cy-r,2*r,2*r)}
 }
 c.restore()
}
// 타이탄 착지 먼지 + 방패 막기 '팅!' 번쩍임 + 작은 도트 말풍선
function kitDot108(a,x,y,top,guard,w){
 if(a.titan&&a.landed108>m.t){const f=dust108[7-(a.landed108-m.t)];if(f)c.drawImage(f,x-76,y-48)}
 if(!guard)return;
 if(guard>22){const s=ting108d(),side=a.facing>0?1:-1,g=c.globalAlpha;c.globalAlpha=g*min(1,(guard-22)/6);c.drawImage(s,round(x+side*w*.26-s.width/2),round((y+top)/2-s.height/2-6));c.globalAlpha=g}
 const b=bubble108d(['끼이익!','크크..','흥!'][a.id%3]);c.drawImage(b,x-(b.width>>1),top-b.height-16)
}
const bub108d=new Map();let ting108=null;
function bubble108d(s){
 let t=bub108d.get(s);if(t)return t;
 const tile=labelTile(s,12,'#2a160c',font,900,0),W=Math.ceil(tile.width/2)+6,H=Math.ceil(tile.height/2)+7;
 t=render10(W*2,H*2,()=>{
  const P=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x*2,y*2,w*2,h*2)},o='#1b1024',f='#fff1cf',sh='#e6c48a',hy=H-5,cx=(W>>1)-1;
  P(2,0,W-4,1,o);P(0,2,1,hy-3,o);P(W-1,2,1,hy-3,o);P(1,1,1,1,o);P(W-2,1,1,1,o);P(1,hy-1,1,1,o);P(W-2,hy-1,1,1,o);P(2,hy,W-4,1,o);
  P(2,1,W-4,hy-1,f);P(1,2,W-2,hy-3,f);P(2,hy-1,W-4,1,sh);P(W-2,2,1,hy-3,sh);P(2,1,2,1,'#ffffff');
  P(cx,hy,3,1,f);P(cx-1,hy,1,2,o);P(cx+3,hy,1,1,o);P(cx,hy+1,2,1,f);P(cx+2,hy+1,1,1,o);P(cx,hy+2,1,1,f);P(cx+1,hy+2,1,1,o);P(cx-1,hy+2,1,2,o);P(cx,hy+3,1,1,o);
  c.drawImage(tile,round(W-tile.width/2),round(hy-tile.height/2))
 });
 bub108d.set(s,t);return t
}
function ting108d(){
 if(ting108)return ting108;
 return ting108=render10(26,26,()=>{
  const P=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x*2,y*2,w*2,h*2)};
  P(6,0,1,13,'#8ff6ff');P(0,6,13,1,'#8ff6ff');P(5,4,3,5,'#c8fbff');P(4,5,5,3,'#c8fbff');P(6,2,1,9,'#ffffff');P(2,6,9,1,'#ffffff');P(6,6,1,1,'#ffffff')
 })
}

// ---- #16 이름: 팩 도트로 그린 몬스터는 팩 이름(예: 화염 오크 도끼병)
function nameTile104(a,b){
 const row=Math.floor(a.skin/10),pk=a._dpOK&&DP?DP.name(a):'';
 const name=a.rank===2&&captainNames[a.k]?captainNames[a.k]:(a.elite?'정예 ':'')+(pk||((a.crest108===2?prefixes108[a.hue108]+' ':'')+(a.spec108?tribes108[row][a.spec108-1]:(speciesNames[row]||'괴물'))));
 const key=name+(a.elite?1:0);let t=nameTiles104.get(key);
 if(!t){if(nameTiles104.size>900)nameTiles104.clear();t=labelTile(name,9,a.rank===2?'#ffcf6e':a.elite?'#f0b6ff':'#e9eef5',font,700,2);nameTiles104.set(key,t)}
 return t
}
// 죽을 때: 그 몬스터의 쓰러짐 프레임
function dieFx108d(r,x,y,a){
 const L=r.die,u=1-a,f=L[min(L.length-1,Math.floor(u*L.length*1.3))],s=r.k/1.2;
 c.save();c.globalAlpha*=min(1,a*2.4);c.translate(round(x),round(y));if(r.flip)c.scale(-1,1);
 c.drawImage(f.img,f.sx,f.sy,f.w,f.h,-f.ax*s,-f.ay*s,f.w*s,f.h*s);c.restore()
}

// ---- #21 #25 시련 보스: 팩 레이드 보스 12종(거신 타이탄·흑철군주·망령왕·칠흑의 일곱 왕·홍염룡·흑요룡)
function boss101(e){
 if(!DP||!DP.bossReady(m.wave)){boss101_108(e);return}
 if(abs(e.x-cam.x)>1020||e.y<cam.y-528||e.y>cam.y+1110)return;
 const tr=stageMatrix10,sign=e.x>p.x?1:-1,X=round(tr.e+e.x*1.2),Y=round(tr.f+(e.y+2)*1.2),hot=lordColors108[bossKind108()]||'#ff6a3a';
 c.save();c.resetTransform();
 c.globalAlpha=.42;c.fillStyle='#05030a';c.beginPath();c.ellipse(X,Y-2,150,34,0,0,TAU);c.fill();c.globalAlpha=1;
 if(e.wind>0){const g=c.globalAlpha;c.globalAlpha=.55+.35*sin(m.t*.5);c.drawImage(sparkArt[4],X-40+sign*-70,Y-330,80,80);c.globalAlpha=g}
 DP.drawBoss(c,e,sign,m.wave,X,Y,softFlash,m.t);
 const step=Math.floor(m.t/6)&7;
 if(e._dpX!=null&&!e.wind&&!e.weak&&(step===0||step===4)&&e.dust108d!==m.t-(m.t%6))e.dust108d=m.t-(m.t%6);
 if(e.dust108d!=null&&m.t-e.dust108d<8){const f=dust108[min(6,m.t-e.dust108d)];if(f)c.drawImage(f,X-76+sign*-46,Y-48)}
 if(e.taunt108>m.t){
  const u=(e.taunt108-m.t)/34;c.globalAlpha=.25+.5*u;c.strokeStyle='#9ff4ff';c.lineWidth=4;c.beginPath();c.ellipse(X,Y-190,170,215,0,0,TAU);c.stroke();
  c.globalAlpha=1;const b=bubble108d(['크하하!','어림없다!','버텨 봐라..'][e.id%3]);c.drawImage(b,X-(b.width>>1),Y-470)
 }
 c.restore();
 if(e.weak){halo87(0,e.x,e.y-127,48);txt('약점   ×3',e.x,e.y-345,21,ivory,'center',font,800,4)}
}
// #27 보스 무기 휘두르기 전용 소리 (휙 + 쿵 + 쇳소리) — 한 번 합성해 둠
function swingArt108d(){
 if(!audio||mix9.buf.bossSwing108)return;
 const sr=audio.sampleRate,n=Math.ceil(.9*sr),buf=audio.createBuffer(1,n,sr),d=buf.getChannelData(0);
 let seed=91,low=0,band=0,ph=0,peak=0;
 for(let i=0;i<n;i++){
  const t=i/sr;seed=(Math.imul(1664525,seed)+1013904223)>>>0;const wn=seed/2147483648-1;
  const fc=t<.34?240+2100*Math.sin(PI*t/.34)**2:240,f=2*Math.sin(PI*min(fc,sr/6)/sr);
  low+=f*band;const high=wn-low-.42*band;band+=f*high;
  let v=band*(t<.36?Math.sin(PI*min(1,t/.36))**1.6:0)*.9;
  if(t>=.3){const u=t-.3;ph+=(72*Math.exp(-u*5)+38)/sr;
   v+=Math.sin(TAU*ph)*Math.exp(-u*7.5)*1.1;
   v+=(Math.sin(TAU*523*u)+.7*Math.sin(TAU*787*u)+.5*Math.sin(TAU*1213*u))*Math.exp(-u*11)*.22;
   if(u<.035)v+=wn*(1-u/.035)*.55}
  d[i]=v;peak=max(peak,abs(v))
 }
 for(let i=0;i<n;i++)d[i]=.92*Math.tanh(d[i]/peak*1.4);
 mix9.buf.bossSwing108=buf
}
function swingBoss108d(e){try{if(!mix9.buf.bossSwing108)swingArt108d();play9('bossSwing108',2.3,7);m.shake=max(m.shake||0,9)}catch(z){}}

// ---- #4 대각선 시선 유지: 두 키를 떼는 사이(0.08초) 남은 한 키가 방향을 덮어쓰지 않게
function remember106(){
 const d=move();if(!d)return;
 if(!(d.x&&d.y)&&p.rel108>performance.now()&&(compass(face104())&1))return;
 p.rel108=0;p.face104=d.t;p.compass=compass(d.t);if(d.x)p.dir=d.x
}

// ---- #25 1,500 라운드: 15웨이브 = 1장, 100장(1,500웨이브)에서 최종 결전 → 클리어
function chapter102(){return min(100,1+Math.floor((m.wave-1)/15))+'장'}
function road102(){
 const w=m.wave;if(w>=1500)return '1500  최종 결전  ·  마지막 웨이브';
 let j=Math.floor((w-1)/15),b=j*15;
 return (b+5)+' 보스  ›  '+(b+10)+' 중간 보스  ›  '+(b+15)+' 최종 보스  ›  '+(j<99?(j+2)+'장':'1500 최종 결전')
}
function final108d(){m.loss='';alert9('1500 웨이브 돌파  ·  시즈 수호 완료!',300);try{play9('victory',1,9)}catch(z){}settleRun(true)}

// ---- #19 그림자 지원: 다른 두 직업이 항상 함께 (키운 캐릭이 없으면 지금 캐릭 힘의 80% 기준), 피해 50%, 투명도 70%
function ghostStart(){
 m.echo=null;m.allies108=[];accessory108.clear();
 for(let i=0;i<3;i++){
  if(i===role)continue;
  const a=memory.heroes?.[i],own=!!(a&&a.level),side=m.allies108.length?1:-1;
  m.allies108.push({role:i,x:O9+side*110,y:O9+24,tier:own?a.visualTier||0:0,power:own?(a.power108||oldPower108(i,a.level)):max(1,heroPower108()*.8),side,base:own?(a.base108||65):65,target:-1,next:m.t+24,spell:m.t+90,dir:side>0?2:6,walk:0,hit:0,rank:own?(a.skills?.[0]||1):1,stand108d:!own})
 }
}

// ---- #3 심장소리: 노트북·휴대폰 스피커에서도 들리게 중음 '쿵' 성분 + 더 크게, 위기·보스 땐 더 크고 빠르게
function beat106(amplitude,preview=false){
 if(!audio||!master||silent||heartLevel<=0)return;
 if(!heart106||!heart106.v108){
  const sr=audio.sampleRate,len=Math.ceil(.6*sr);
  heart106=audio.createBuffer(1,len,sr);heart106.v108=1;
  const out=heart106.getChannelData(0);let seed=5,lp=0,peak=0;
  for(let j=0;j<2;j++){
   const off=Math.round(j*.205*sr),g=j?.8:1,up=j?1.12:1;
   for(let i=0;i<Math.round(.34*sr)&&off+i<len;i++){
    const t=i/sr,att=min(1,t*260);seed=(Math.imul(1664525,seed)+1013904223)>>>0;lp+=((seed/2147483648-1)-lp)*.08;
    const sub=Math.sin(TAU*(50*up*t+18*(1-Math.exp(-22*t))/22))*Math.exp(-9*t);
    const body=Math.sin(TAU*(96*up*t+40*(1-Math.exp(-30*t))/30))*Math.exp(-16*t);
    const knock=Math.sin(TAU*(210*up*t+110*(1-Math.exp(-45*t))/45))*Math.exp(-34*t);
    const thud=lp*Math.exp(-48*t)*2.2;
    out[off+i]+=g*att*(.55*sub+.62*body+.58*knock+.35*thud)
   }
  }
  for(let i=0;i<len;i++){out[i]=Math.tanh(out[i]*1.7);peak=max(peak,abs(out[i]))}
  for(let i=0;i<len;i++)out[i]*=.97/peak;
  if(!beatBus106){beatBus106=audio.createGain();beatBus106.connect(master)}
 }
 let t=audio.currentTime;
 if(preview&&beatVoice106)beatVoice106.stop();
 let s=beatVoice106=audio.createBufferSource();s.buffer=heart106;
 beatBus106.gain.setTargetAtTime(min(1.6,amplitude*1.45)*heartLevel/100,t,.006);
 s.connect(beatBus106);s.start(t+.008);
 if(amplitude>=.85&&mode==='play')duck9(.74,.24)
}
function danger10(){
 if(!reel101.done||!audio||!master)return;
 let live=mode==='play',state=mode==='over'?m.won?'VICTORY':'DEFEAT':mode==='prep'?'PREP':!live?'TITLE':m.trial&&m.judge?.hp>0?'BOSS':'BATTLE';
 if(mode==='settings'||mode==='pause')state=mix10.want||'TITLE';
 if(lastBeat106!==mode){
  lastBeat106=mode;mix9.next=0;
  if(beatBus106)beatBus106.gain.setTargetAtTime(0,audio.currentTime,.01)
 }
 song10(state);
 if(!live&&mode!=='title'&&mode!=='prep'||audio.state!=='running'||silent||!heartLevel)return;
 if(audio.currentTime<mix9.next)return;
 let risk=0;const boss=live&&m.trial&&m.judge?.hp>0;
 if(live){
  let r=min(1,p.hp/p.max,m.heart.hp/m.heart.max,1-m.en.length/120);
  for(let w of m.walls)r=min(r,w.hp/w.max);
  risk=max(1-clamp(r,0,1),boss?.72:0)
 }
 bpm=live?round(boss?104+40*risk:74+64*risk**1.3):72;
 beat106(live?(boss?1:max(.6,.62+.36*risk)):.5);
 mix9.next=audio.currentTime+60/bpm
}

// ---- #11 동·서 성벽·성문: 양옆에 두꺼운 석재 성곽 (밝은 돌·금테·청록 룬·총안·횃불). 그림 폭 40 → 78 도트
const SW108D=19;
function rampart108d(g,x0,R,tier,outer,gg,spots,dmg){
 const P=tier===4?PAL104.rune:PAL104.stone,W=SW108D,gold1='#f6c955',gold0='#a8741e',teal='#7ef9ff',teal0='#1aa6d6';
 const ox=outer?x0:x0+W-4,ix=outer?x0+W-2:x0;
 pr104(g,x0,2,W,186,'#0a0d14');
 for(let y=3;y<187;y+=7){const off2=((y/7|0)%2)?5:0;
  for(let x=x0+1-off2;x<x0+W-1;x+=10){const a=max(x,x0+1),b=min(x+9,x0+W-1);if(b<=a)continue;const c0=R();
   pr104(g,a,y,b-a,6,tier===4?(c0<.5?P.l:P.h):(c0<.45?P.h:c0<.8?P.l:P.t));
   pr104(g,a,y,b-a,1,tier===4?P.h:'#c9d6e4');pr104(g,a,y+5,b-a,1,P.d);pr104(g,b-1,y,1,6,P.d)}}
 for(let y=4;y<186;y+=8){pr104(g,ox,y,4,5,P.d);pr104(g,ox,y,4,1,tier===4?P.h:P.t);pr104(g,ox+(outer?0:3),y+1,1,3,'#05070c')}
 pr104(g,ix,2,2,186,gold0);pr104(g,ix+(outer?1:0),2,1,186,gold1);
 for(let y=14;y<180;y+=24){const gx=x0+(W>>1)-1;pr104(g,gx-1,y-1,4,4,'#0b1a26');pr104(g,gx,y,2,2,teal);pr104(g,gx,y,1,1,'#e9feff');pr104(g,gx-1,y+2,1,1,teal0);if(gg)pr104(gg,gx-1,y-1,4,4,teal)}
 pr104(g,x0,2,W,2,'#05070c');pr104(g,x0,186,W,2,'#05070c');
 for(const y of [48,138]){const tx=x0+(W>>1);pr104(g,tx-2,y-1,5,3,'#30353f');pr104(g,tx-1,y-2,3,1,'#8a96a8');spots.push([tx+.5,y-1])}
 if(dmg)for(let k=0;k<(dmg===2?14:6);k++){let x=x0+2+(R()*(W-4)|0),y=6+(R()*176|0);for(let s=0;s<4+(R()*6|0);s++){pr104(g,x,y,1,1,'#05070c');x+=R()<.5?1:-1;y+=1;if(x<=x0||x>=x0+W-1)break}}
}
function stripArt104(i,w){
 const tier=w.tier,dmg=dmg104(w),key=w.grade108+'|'+'S'+i+'|'+tier+'|'+dmg;
 let A=wallArt104.get(key);if(A)return A;
 const W=40+SW108D*2,cv=off(W,190),g=cv.getContext('2d'),gv=tier===4&&dmg<3?off(W,190):null,gg=gv&&gv.getContext('2d');
 const R=rnd104(7919+i*331+tier*29+dmg*5),out=DX[i],spots=[];
 if(dmg<3){rampart108d(g,0,R,tier,out<0,gg,spots,dmg);rampart108d(g,W-SW108D,R,tier,out>0,gg,spots,dmg)}
 g.save();g.translate(SW108D,0);if(gg){gg.save();gg.translate(SW108D,0)}
 const local=[];
 if(dmg===3)rubbleStrip104(g,R,tier);
 else{
  const segs=[[4,26],[162,186]];
  g.save();g.fillStyle='#000';for(const [a,b] of segs){g.globalAlpha=.4;g.fillRect(out>0?29:8,a+2,3,b-a);g.globalAlpha=.2;g.fillRect(out>0?8:29,a+2,3,b-a)}g.restore();
  for(const [a,b] of segs)stripBody104(g,7,33,a,b,tier,R,gg,out);
  road104(g,8,32,26,162,R);
  local.push(topTower104(g,20,12,26,24,7,tier,R,gg,true),topTower104(g,20,162,176,24,7,tier,R,gg,true));
  for(let side of [-1,1]){let x=20+side*12;
   for(let j=28;j<162;j+=8){pr104(g,x-1,j,3,7,'#273444');pr104(g,x,j,1,7,'#edbb74')}
   for(let j of [27,161]){pr104(g,x-2,j-2,5,5,'#241720');pr104(g,x-1,j-1,3,3,'#ffc047');local.push([x,j])}
  }
  if(dmg)crackStrip104(g,R,dmg)
 }
 g.restore();if(gg)gg.restore();
 for(const s of local)if(s)spots.push([s[0]+SW108D,s[1]]);
 if(w.grade108>=5&&dmg<3)accentWall108(g,w.grade108,cv.width,cv.height);
 A={cv:up104(cv),glow:gv&&up104(gv),spots:spots.filter(Boolean),pad:SW108D};
 if(wallArt104.size>=16)wallArt104.delete(wallArt104.keys().next().value);
 wallArt104.set(key,A);return A
}
function baseMap9(){
 let key=(m.rows[0]+(+memory.fort[1]))*16+'';
 for(const i of [1,3]){const w=m.walls[i];key+='|'+w.grade108+'.'+dmg104(w)}
 if(key===base9key104&&base9state!==-1)return;
 base9key104=key;base9state=0;
 base9=base9||off(2520,1560);let cp=c;c=base9.getContext('2d',{alpha:false});
 c.resetTransform();c.imageSmoothingEnabled=false;c.drawImage(land,-180,-660);c.imageSmoothingEnabled=false;
 for(const i of [1,3]){const w=m.walls[i],A=stripArt104(i,w);c.drawImage(A.cv,round(1260+(w.x-(20+(A.pad||0))*U104-O9)*1.2),round(780-235*1.2))}
 c.imageSmoothingEnabled=false;c.setTransform(1.2,0,0,1.2,1260-O9*1.2,780-O9*1.2);keepArt108();stamp9('keep',O9,O9+20);c.resetTransform();c=cp
}
function fort9(){
 let o=O9,t=m.t;const tr=stageMatrix10;
 for(const w of m.walls){
  const i=w.i,gx=O9+DX[i]*WX104,gy=O9+DY[i]*WY104,near=w.hp>0&&!m.respawn&&abs(sd104(i,p))<146&&abs(along104(i,p))<ext104(i)+25;
  gate104o[i]=clamp(gate104o[i]+(near?.14:-.1),0,1);
  if(!w.hp)halo87(1,w.x,w.y-9,61,.92,.62);
  if(w.blink>t||w.crack>t)glow(w.x,w.y,118,'#ff5032',.6);
  if(DX[i]&&w.hp)gateLeaves104(w)
 }
 c.save();c.resetTransform();
 for(const i of [1,3]){const w=m.walls[i];if(!w.hp)continue;const A=stripArt104(i,w),X=round(tr.e+(w.x-(20+(A.pad||0))*U104)*1.2),Y=round(tr.f+(O9-235)*1.2);
  if(A.glow){c.globalCompositeOperation='lighter';c.globalAlpha=.35+.3*sin(clock*2.2+i);c.drawImage(A.glow,X,Y);c.globalCompositeOperation='source-over';c.globalAlpha=1}
  for(const s of A.spots)flame104(X+s[0]*3,Y+s[1]*3,i*29+(s[1]|0))}
 c.restore();
 glow(o,o-110,74,'#43dcff',.43+sin(t*.062)*.16);embers87(0,o,o-92,70,(t%90)/90,13)
}

// ---- 화면 가장자리: 몬스터 위 저주 표시 높이를 팩 그림 키에 맞춤
function skulls102(){
 let tr=stageMatrix10;c.save();c.resetTransform();
 for(let e of m.en)if(e.curse>0&&e.hp>0&&here(e)&&(e.machine||bestiary102[e.skin])){
  let boss=e.machine,large=boss||e.titan,im=curses101[((m.t>>2)+e.id)%12][large?0:m.en.length>22?1:0];
  const hgt=boss?1.5*(m.wave%15?382:476):e._dpOK&&e._dpSt?e._dpSt+30:1.5*(bestiary102[e.skin].h*(e.elite?1.27:1)+29);
  let x=round(e.x*1.2+tr.e),y=round(e.y*1.2+tr.f-(e.k===1?26:0)-hgt-6*sin(m.t*.1+e.id));
  c.drawImage(im,x-(im.width>>1),max(2,y-(im.height>>1)))
 }c.restore()
}
