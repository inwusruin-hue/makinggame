// ---- V5 최종 레이드: 75웨이브(그 뒤 75의 배수마다) '종언의 공성왕 · 바르드락'
//  체력 2.5배 · 3막: ①흑철·거신의 기본기 → ②(66%) 일곱 왕의 기술을 돌려 쓰며 소환 + 네 성벽 충격파
//  → ③(33%) 운석 비(떨어지는 불덩이 예고) · 150초 넘으면 광폭화. 그림은 흑철군주 큰 도트를 핏빛으로 물들이고 1.2배.
const R11_RAID_NM='종언의 공성왕 · 바르드락',R11_RAID_SKIN=30;
const R11_RAID_ROT=['king_flame','king_frost','king_storm','king_venom','king_bone','king_blood','king_void'];
function r11RaidWave(w){return w>0&&w%75===0}
function r11RaidName(){return m&&mode!=='title'&&r11RaidWave(m.wave)?R11_RAID_NM:''}
begin9=(o=>function(){
 const was=mode;const r=o.apply(this,arguments);
 try{if(was==='prep'&&mode==='play'&&m.trial&&m.judge&&r11RaidWave(m.wave)&&!m.judge.r11raid)r11RaidSetup(m.judge)}catch(z){console.warn('r11 raid',z)}
 return r
})(begin9);
function r11RaidSetup(b){
 b.r11raid=1;b.max=b.hp=Math.round(b.max*2.5);b.rad=110;
 b.r11={s:'hunt',n:0,next:m.t+150,melee:m.t+60,lunge:m.t+220,key:'tyrant',smash:-1,ph:1,rot:-1,met:0,enr:0};
 alert9('최종 레이드  ·  '+R11_RAID_NM+'!',220);r11Shake(14);r11Flash('#ff2a3a',.5,28);
 try{r11Sfx('warn',1);r11Sfx('quake',.8,.15)}catch(z){}
 r11Toast('portal','최종 레이드 시작','종언의 공성왕 바르드락  ·  3막을 버텨 내세요','#ff8a7a',1)
}
function r11RaidPhase(e,ph){
 const B=e.r11;B.next=m.t+70;
 alert9(ph===2?'바르드락 2막  ·  일곱 왕의 힘을 빼앗는다!':'바르드락 3막  ·  종언의 운석 비!',170);
 r11Shake(16);r11Flash(ph===2?'#b07aff':'#ff3a1a',.5,26);try{r11Sfx('quake',1);r11Sfx('warn',.8,.1)}catch(z){}
 fx('ring',e,26,ph===2?'#b07aff':'#ff5a1a',420);fx('quake',e,24,'#ff955d',320);
 if(ph===2)for(const w of m.walls)if(w.hp){const q=wallPt104(w,e);r11WallHit(w,.1,e);fx('quake',{x:q.x,y:q.y},20,'#ff955d',200)}
 if(ph===2)r11RaidShades(e);else if(m.en.length<108)for(let i=0;i<4;i++)queue10((i+B.n)%4,i%2?2:7);
 if(ph===3){B.met=m.t+40;B.abs=0;alert9('바르드락 3막  ·  운석 비!  ·  시즈 곁 룬 수호진 안의 운석은 막아 내요',190)}
}
// 2막 보강 '왕의 그림자': 정예 2기(체력 4배) · 둘 다 쓰러뜨리면 바르드락이 5초 비틀거림(피해 3배)
function r11RaidShades(e){
 const B=e.r11;B.shades=[];
 // 자리가 없으면 플레이어에게서 가장 먼 졸개를 그림자가 삼킴
 for(let n=0;n<4&&m.en.length>117;n++){let j=-1,d0=-1;for(let i=0;i<m.en.length;i++){const a=m.en[i];if(a.k===4||a.elite||a.rank)continue;const d=Math.hypot(a.x-p.x,a.y-p.y);if(d>d0){d0=d;j=i}}if(j<0)break;m.en.splice(j,1)}
 for(let i=0;i<2;i++){const a=queue10((B.n+i*2)%4,i?7:2,true);if(!a)continue;a.r11shade=1;a.max=a.hp=Math.round(a.max*4);B.shades.push(a);fx('ring',a,20,'#b04aff',120)}
 if(B.shades.length)alert9('바르드락 2막  ·  왕의 그림자 '+B.shades.length+'기!  ·  모두 쓰러뜨리면 비틀거려요',190)
}
// 3막 보강 '룬 수호진': 시즈 둘레 큰 룬 원 안에 떨어지는 운석은 막아 내고, 6개를 막으면 되받아쳐 3초 약점
const R11_RUNE_R=300;
function r11InRune(x,y){const dx=(x-O9)/R11_RUNE_R,dy=(y-O9-20)/(R11_RUNE_R*.62);return dx*dx+dy*dy<1}
function r11RaidAbsorb(h){
 fx('ring',h,16,'#7ef9ff',h.r*.9);fx('burst',h,12,'#bff6ff',60);try{r11Sfx('ice',.5,0,1.2)}catch(z){}
 const e=m.judge;if(!e||!e.r11raid||e.hp<=0||!e.r11)return;const B=e.r11;B.abs=(B.abs||0)+1;
 if(B.abs>=6){B.abs=0;e.weak=Math.max(e.weak||0,180);alert9('룬 수호진이 운석을 되받아쳤다!  ·  바르드락 약점 노출 3초',150);r11Flash('#7ef9ff',.35,18);r11Shake(8);fx('ring',e,24,'#7ef9ff',240);try{r11Sfx('ult',.7)}catch(z){}}
}
function r11RaidMeteor(e){
 const t=m.t,col='#ff5a1a',fast=e.r11.enr;
 for(let j=0;j<(fast?8:6);j++){const q=Math.random()*Math.PI*2,d=j?70+Math.random()*280:0;
  const o={kind:'circle',x:p.x+Math.cos(q)*d,y:p.y+Math.sin(q)*d*.72,r:84,at:t+48+j*7,dmg:62,col,pool:110,pdmg:9,sfx:'boom',big:j?0:7,meteor:1};
  if(r11InRune(o.x,o.y)){o.absorb=1;o.col='#7ef9ff';o.pool=0}r11Hazard(o)}
 const w=m.walls[(Math.random()*4)|0];
 if(w&&w.hp){const q=wallPt104(w,p);r11Hazard({kind:'circle',x:q.x,y:q.y,r:110,at:t+62,dmg:40,col,wall:.07,sfx:'boom',big:6,meteor:1})}
 try{r11Sfx('warn',.45)}catch(z){}
}
r11Hooks.tick.push(()=>{
 if(!m||mode!=='play')return;
 // 레이드 보스 도트는 70웨이브부터 미리 구워 둠
 if(m.wave%75>=70&&!r11.raidBake&&DP&&DP.bossReady){r11.raidBake=1;try{DP.bossReady(R11_RAID_SKIN)}catch(z){}}
 const e=m.judge;
 // 이어하기로 레이드 도중에 돌아온 경우: 표시가 빠진 보스를 다시 레이드로(체력은 저장된 값 그대로)
 if(e&&!e.r11raid&&e.hp>0&&m.trial&&e.raid108!=null&&r11RaidWave(m.wave)){const hp=e.hp,mx=e.max;r11RaidSetup(e);if(mx>raidHP108(m.wave)*1.5){e.max=mx;e.hp=hp}else e.hp=Math.round(e.max*Math.min(1,hp/Math.max(1,mx)))}
 if(!e||!e.r11raid||e.hp<=0||!e.r11)return;
 const B=e.r11,f=e.hp/e.max,ph=f>.66?1:f>.33?2:3;
 if(ph!==B.ph){B.ph=ph;r11RaidPhase(e,ph)}
 // 고유기가 끝날 때마다 다음 기술을 고름: 1막 흑철↔거신, 2막부터 일곱 왕 순환
 if(B.s!=='cast'&&B.rot!==B.n){B.rot=B.n;B.key=ph===1?(B.n%2?'titan':'tyrant'):R11_RAID_ROT[(B.n*3+ph)%7]}
 if(B.shades&&B.shades.length&&B.shades.every(a=>!(a.hp>0)||!m.en.includes(a))){B.shades=null;e.weak=Math.max(e.weak||0,300);alert9('왕의 그림자 소멸!  ·  바르드락이 비틀거린다  ·  피해 3배 5초',160);r11Flash('#b04aff',.35,20);r11Shake(9);fx('ring',e,26,'#b04aff',260);try{r11Sfx('ult',.7)}catch(z){}}
 if(ph===3&&m.t>=B.met){B.met=m.t+(B.enr?90:140);r11RaidMeteor(e)}
 if(!B.enr&&m.t-(e.birth108||0)>60*150){B.enr=1;e.speed=(e.speed||2.65)*1.25;alert9('바르드락 광폭화!  ·  더 빨라지고 운석이 쏟아져요',150);r11Flash('#ff2a2a',.45,22);r11Shake(10)}
});
// 룬 수호진(3막) · 왕의 그림자 표시
(r11Hooks.world||(r11Hooks.world=[])).push(()=>{
 const e=m&&m.judge;if(!e||!e.r11raid||!e.r11||e.hp<=0||mode!=='play')return;const B=e.r11;
 if(B.ph===3){const a=.55+.25*Math.sin(clock*3),inR=r11InRune(p.x,p.y);
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a*(inR?.9:.6);c.strokeStyle='#7ef9ff';c.lineWidth=4;c.setLineDash([22,12]);c.lineDashOffset=clock*30;
  c.beginPath();c.ellipse(O9,O9+20,R11_RUNE_R,R11_RUNE_R*.62,0,0,Math.PI*2);c.stroke();c.setLineDash([]);c.globalAlpha=a*.35;c.lineWidth=2;c.beginPath();c.ellipse(O9,O9+20,R11_RUNE_R*.86,R11_RUNE_R*.53,0,0,Math.PI*2);c.stroke();
  for(let i=0;i<8;i++){const q=i/8*Math.PI*2+clock*.4;c.globalAlpha=a*.8;glow(O9+Math.cos(q)*R11_RUNE_R,O9+20+Math.sin(q)*R11_RUNE_R*.62,22,'#7ef9ff',.8)}
  c.restore();
  txt('룬 수호진  '+(B.abs|0)+' / 6',O9,O9+20+R11_RUNE_R*.62+30,18,'#bff6ff','center',font,900,3)}
 if(B.shades)for(const a of B.shades)if(a.hp>0&&m.en.includes(a)){c.save();c.globalCompositeOperation='lighter';glow(a.x,a.y-30,80,'#b04aff',.7);c.restore();txt('왕의 그림자',a.x,a.y-(a.rad||40)*2.4-24,17,'#d8b0ff','center',font,900,3)}
});
// 떨어지는 불덩이(운석 예고 원 위로)
(r11Hooks.world||(r11Hooks.world=[])).push(()=>{
 if(!m||!r11Hz.length)return;const t=m.t;let any=0;
 for(const h of r11Hz){if(!h.meteor||t>=h.at)continue;const u=1-(h.at-t)/Math.max(1,h.at-h.t0),y=h.y-(1-u)*620,x=h.x+(1-u)*160;
  if(!any){c.save();c.globalCompositeOperation='lighter';any=1}
  c.globalAlpha=.35;c.strokeStyle='#ff7a2a';c.lineWidth=14;c.beginPath();c.moveTo(x+60,y-150);c.lineTo(x,y);c.stroke();
  glow(x,y,46,'#ff6a1a',.9);c.globalAlpha=1;c.fillStyle='#ffe2a0';c.beginPath();c.arc(x,y,13+6*u,0,Math.PI*2);c.fill()}
 if(any)c.restore()
});
// 그리기: 흑철군주 큰 도트를 핏빛으로 물들여 1.2배로
//  매 프레임 큰 캔버스에 다시 칠하지 않고, 도트팩이 고른 프레임 그림을 받아 적은 뒤(가짜 붓)
//  그 프레임만 한 번 물들여 보관해 두고 다시 씀 → 보통 보스 그리기와 거의 같은 비용
var r11RaidTint=new Map(),r11RaidAura={};
function r11RaidTinted(img){
 let t=r11RaidTint.get(img);if(t)return t;
 const w=img&&img.width,h=img&&img.height;if(!w||!h)return img;
 if(r11RaidTint.size>240)r11RaidTint.clear();
 t=off(w,h);const g=t.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(img,0,0);
 g.globalCompositeOperation='source-atop';
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(40,0,12,.42)');gr.addColorStop(.55,'rgba(90,0,20,.34)');gr.addColorStop(1,'rgba(255,60,20,.30)');
 g.fillStyle=gr;g.fillRect(0,0,w,h);r11RaidTint.set(img,t);return t
}
function r11RaidAuraArt(col){
 let a=r11RaidAura[col];if(a)return a;a=r11RaidAura[col]=off(128,128);const g=a.getContext('2d');
 const gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,col);gr.addColorStop(.45,col+'88');gr.addColorStop(1,col+'00');
 g.fillStyle=gr;g.fillRect(0,0,128,128);return a
}
function r11RaidPen(){
 const ops=[],R={ops,imageSmoothingEnabled:false,globalAlpha:1,globalCompositeOperation:'source-over',
  save(){ops.push(0)},restore(){ops.push(1)},setTransform(){ops.push(2)},
  translate(x,y){ops.push([3,x,y])},scale(x,y){ops.push([4,x,y])},
  drawImage(...a){ops.push([5,a,R.globalAlpha])}};
 return R
}
boss101=(o=>function(e){if(e&&e.r11raid)try{if(r11RaidDraw(e))return}catch(z){console.warn('r11 raid draw',z)}return o.apply(this,arguments)})(boss101);
function r11RaidDraw(e){
 if(!DP||!DP.drawBoss||!DP.bossReady(R11_RAID_SKIN))return false;
 if(Math.abs(e.x-cam.x)>1150||e.y<cam.y-640||e.y>cam.y+1250)return true;
 const S=1.2,tr=stageMatrix10,sign=e.x>p.x?1:-1,X=Math.round(tr.e+e.x*1.2),Y=Math.round(tr.f+(e.y+2)*1.2);
 const R=r11RaidPen();if(!DP.drawBoss(R,e,sign,R11_RAID_SKIN,X,Y,softFlash,m.t))return false;
 const ph=e.r11?.ph||1,pulse=.5+.5*Math.sin(m.t*.09),col=ph===3?'#ff5a1a':ph===2?'#b04aff':'#ff2a3a';
 c.save();c.resetTransform();
 c.globalAlpha=.5;c.fillStyle='#05030a';c.beginPath();c.ellipse(X,Y-2,190,44,0,0,Math.PI*2);c.fill();
 c.globalCompositeOperation='lighter';c.globalAlpha=.3+.16*pulse;c.drawImage(r11RaidAuraArt(col),X-250,Y-470,500,540);
 c.globalCompositeOperation='source-over';c.globalAlpha=1;c.imageSmoothingEnabled=false;
 // 받아 적은 그리기를 1.2배로 다시 그림(첫 그림 = 몸, 둘째 = 맞을 때 하얀 번쩍임은 그대로)
 let first=1;
 for(const op of R.ops){
  if(op===0)c.save();else if(op===1)c.restore();else if(op===2)c.setTransform(S,0,0,S,X*(1-S),Y*(1-S));
  else if(op[0]===3)c.translate(op[1],op[2]);else if(op[0]===4)c.scale(op[1],op[2]);
  else if(op[0]===5){const a=op[1].slice();if(first){a[0]=r11RaidTinted(a[0]);first=0}c.globalAlpha=op[2];c.imageSmoothingEnabled=false;c.drawImage(...a)}
 }
 c.resetTransform();c.globalAlpha=1;
 // 떠오르는 불티
 c.globalCompositeOperation='lighter';
 for(let i=0;i<14;i++){const u=((m.t*.012+i*.0713)%1),x=X+Math.sin(i*2.3+m.t*.02)*(80+i*9),y=Y-30-u*420;c.globalAlpha=(1-u)*.8;c.fillStyle=i%3?'#ff6a2a':'#ffd36b';c.fillRect(Math.round(x),Math.round(y),4,4)}
 c.restore();
 if(e.weak){halo87(0,e.x,e.y-150,54);txt('약점   ×3',e.x,e.y-400,21,ivory,'center',font,800,4)}
 return true
}
function r11RaidReward(e){
 const k=Math.max(1,Math.round(m.wave/75)),g=12000*k;
 r11Stat('raid',1);r11GiveGold(g);r11GiveStars(10);r11GiveEss('rand',3,true);
 alert9('종언의 공성왕 토벌!  ·  '+g.toLocaleString('ko-KR')+' 골드 · 별 10 · 보스 정수 3',260);
 r11Toast('portal','바르드락 토벌!','+'+g.toLocaleString('ko-KR')+' 골드 · 별 10 · 보스 정수 3','#ff8a7a',1);
 r11Flash('#ffd36b',.55,30);r11Shake(14);try{r11Sfx('levelup',1);play9('win',1,6)}catch(z){}
}
