// ---- 성벽 개편: H9 성문 제거·새 도트 성벽·대시로 넘기 / H10 성벽을 시즈 쪽으로 조임(reps) / H6 벽 이름
//      H11 강화 비용 상향 / H22 수리 25%씩(F 누르고 있으면 반복) / H27 붕괴 → Lv1 목책 / H28 30% 이하 빨간 경고 / H34 G 안내
const r11w={px:0,py:0,vault:null,wasDash:false,edge:[0,0,0,0]};

// 바닥(구운 지도): 땅 + 동서 성벽 + 시즈. 성문 그림 없음
function baseMap9(){
 let key='r11|'+(m.rows[0]+(+memory.fort[1]))*16+'|'+WX104+'|'+WY104;
 for(const i of [1,3]){const w=m.walls[i];key+='|'+w.grade108+'.'+dmg104(w)}
 if(key===base9key104&&base9state!==-1)return;
 base9key104=key;base9state=0;
 base9=base9||off(2520,1560);const cp=c;c=base9.getContext('2d',{alpha:false});
 c.resetTransform();c.imageSmoothingEnabled=false;c.drawImage(land,-180,-660);
 if(typeof r11MapDetail==='function')r11MapDetail();
 for(const i of [1,3]){const w=m.walls[i],A=r11StripArt(i,w);c.drawImage(A.cv,Math.round(1260+(w.x-O9)*1.2-A.cv.width/2),Math.round(780+(A.y0-O9)*1.2))}
 c.imageSmoothingEnabled=false;c.setTransform(1.2,0,0,1.2,1260-O9*1.2,780-O9*1.2);keepArt108();stamp9('keep',O9,O9+20);c.resetTransform();c=cp
}
// 매 프레임: 동서 벽 빛·횃불·위기 깜빡임, 무너진 벽 연기, 시즈 빛
function fort9(){
 const t=m.t,tr=stageMatrix10,k=1;
 for(const w of m.walls){
  if(!w.hp)halo87(1,w.x,w.y-9,61,.92,.62);
  if(w.blink>t||w.crack>t)glow(w.x,w.y,118,'#ff5032',.6)
 }
 c.save();c.resetTransform();
 for(const i of [1,3]){const w=m.walls[i];if(!w.hp)continue;const A=r11StripArt(i,w),W=A.cv.width*k,H=A.cv.height*k,X=Math.round(tr.e+w.x*1.2-W/2),Y=Math.round(tr.f+A.y0*1.2);
  if(X>1920||X+W<0||Y>1080||Y+H<0)continue;
  if(A.glow){c.globalCompositeOperation='lighter';c.globalAlpha=.35+.3*Math.sin(clock*2.2+i);c.drawImage(A.glow,X,Y,W,H);c.globalCompositeOperation='source-over';c.globalAlpha=1}
  if(w.hp<=w.max*.3)r11Red(A,X,Y,W,H);
  for(const s of A.spots)r11Torch(X+s[0]*2*k,Y+s[1]*2*k,i*29+(s[1]|0),w.tier)}
 c.restore();
 glow(O9,O9-110,74,'#43dcff',.43+Math.sin(t*.062)*.16);embers87(0,O9,O9-92,70,(t%90)/90,13)
}
// 남북 벽(깊이 정렬 안에서 그려짐). 남벽 뒤에 내가 서 있으면 반투명
function drawRow104(i,tr){
 const w=m.walls&&m.walls[i];if(!w)return;
 const A=r11RowArt(i,w),k=1,gl=O9+DY[i]*WY104+10,W=A.cv.width,H=A.cv.height;
 const X=Math.round(tr.e+(O9-A.half)*1.2),Y=Math.round(tr.f+gl*1.2-A.gy);
 if(X>1920||X+W<0||Y>1080||Y+H<0)return;
 const behind=i===2&&!m.respawn&&p.y<gl&&p.y>gl-100&&Math.abs(p.x-O9)<WX104+R11_TW;
 c.save();if(behind)c.globalAlpha=.5;
 c.drawImage(A.cv,X,Y,W,H);
 if(A.glow){c.globalCompositeOperation='lighter';c.globalAlpha*=.4+.3*Math.sin(clock*2.2+i);c.drawImage(A.glow,X,Y,W,H)}
 c.restore();
 if(w.hp>0&&w.hp<=w.max*.3)r11Red(A,X,Y,W,H);
 if(!w.hp)return;
 for(const s of A.spots)r11Torch(X+s[0]*2*k,Y+s[1]*2*k,i*37+(s[0]|0),w.tier)
}
function gateDip108(){}
// 벽 이름표: 이름 · Lv · 체력 막대, 30% 이하면 '⚠ 위기'
const r11Plq=[{},{},{},{}];
function wallFront104(){
 for(const w of m.walls){
  const i=w.i,hp=w.hp/w.max,warn=w.hp>0&&hp<=.3;
  const px=DX[i]?w.x-DX[i]*58:w.x,py=i===0?O9-WY104-82:i===2?O9+WY104+36:O9-26;
  const pl=r11Plq[i],key=Math.ceil(hp*50)+'|'+w.level+'|'+(warn?1:0)+'|'+(w.hp>0?1:0);
  if(key!==pl.key){
   pl.key=key;const prev=c,pic=pl.pic||(pl.pic=off(176,54));
   c=pic.getContext('2d');c.setTransform(1.2,0,0,1.2,0,0);c.clearRect(0,0,150,46);
   panel(4,3,138,36,warn?'#2a0608ee':'#061021e0',warn?'#ff5a4a':'#8c7a5e',6);
   r11Ico('wall',16,20,16);
   txt(r11WallName(i),80,14,12,warn?'#ffd0c8':ivory,'center',font,800,2);
   txt(w.hp>0?'Lv '+w.level:'무너짐',80,26,10,w.hp>0?'#e7d29a':'#ff9a8a','center',font,700,2);
   bar(14,32,118,3,hp,hpTint(w));c=prev
  }
  native10(pl.pic,px-73/1.2,py-24/1.2);
  if(warn){const s=.75+.25*Math.sin(clock*9);c.save();c.globalAlpha=s;txt('⚠ 위기',px,py-30,15,'#ff5a4a','center',font,900,3);c.restore()}
 }
}
// 수리 25%씩(무너진 벽은 Lv1 목책으로 25%), 강화는 체력 비율 유지
function fixWall104(w,up,steps){
 if(up){const left=w.max-w.hp;w.level=Math.min(300,w.level+steps);syncWall(w);w.hp=Math.max(1,w.max-left)}
 else if(!w.hp){w.hp=Math.round(w.max*.25);w.crack=0}
 else w.hp=Math.min(w.max,w.hp+Math.round(w.max*.25));
 if(w.hp>w.max*.25)w.panic=false;w.order=null;w.amp=m.t+120;base9state=-1;r11Stat(up?'upgrades':'repairs',1)
}
// 비용: 수리는 25% 몫(덜 깎였으면 그만큼만), 강화는 예전보다 약 2.7배(300단 합계 약 114만 골드)
function repairFee104(w){
 if(!w.hp)return 30+Math.ceil(1.2*w.level);
 const miss=Math.min(.25,(w.max-w.hp)/w.max);return Math.max(4,Math.ceil((12+.9*w.level)*miss/.25))
}
function upgradeFee104(w,steps){let f=0;for(let j=w.level;j<w.level+steps;j++)f+=Math.round(40+5*j+.1*j*j);return f}
function quote10(w){
 const full=w.hp>=w.max,steps=Math.min(testSpeed,300-w.level);
 const fee=!full||!w.hp?repairFee104(w):steps?upgradeFee104(w,steps):0;
 return {fee,steps,action:!w.hp?'다시 짓기 +25%':!full?'수리 +25%':steps?'강화 +'+steps:'최고 단계',color:full?gold:hpTint(w)}
}
// [F] 안내: 머리 위가 아니라 내가 선 벽 위에(시즈면 시즈 위)
function fPrompt104(){
 const k=wallCtx104();if(k===-2||m.respawn||mode!=='play')return;
 const q=k===-1?null:quote10(m.walls[k]),fee=q?q.fee:castleFee104(),poor=fee>m.scrap;
 const label=k===-1?'시즈 수리 +30%':q.action.startsWith('강화')?'성벽 강화':q.action.startsWith('다시')?'다시 짓기 +25%':'성벽 수리 +25%';
 // 화면 아래 가운데(기술 칸 위) 고정 자리: 캐릭터·벽 이름표와 절대 안 겹침
 const X=800,Y=768;
 const Wd=230;panel(X-Wd/2,Y-20,Wd,40,'#06101ee8',poor?'#7a5a5a':gold,9);
 r11Ico(k===-1?'crest':q.action.startsWith('강화')?'up':'hammer',X-Wd/2+19,Y,20);
 txt('[F] '+label,X-Wd/2+34,Y-1,15,poor?'#ff9a8a':'#ffe9a8','left',font,900,2);
 r11Gold(fee,X+Wd/2-10,Y,15,'right',false)
}
// ---- 매 tick: 붕괴·위기, 벽 통과 막기, 대시로 넘기
r11Hooks.tick.push(()=>{
 if(mode!=='play'||!m.walls)return;
 for(const w of m.walls){
  // 예전 저장(374·225 자리)에서 불러와도 새 자리로
  const ex=O9+DX[w.i]*WX104,ey=O9+DY[w.i]*WY104;
  if(w.x!==ex||w.y!==ey){w.x=ex;w.y=ey;if(w.gun){w.gun.x=ex-46*DX[w.i]+76*DY[w.i];w.gun.y=ey-46*DY[w.i]+56*DX[w.i]}base9state=-1}
  const prev=w.r11hp==null?w.hp:w.r11hp;
  if(prev>0&&w.hp<=0){w.level=1;syncWall(w);w.hp=0;base9state=-1;alert9(r11WallName(w.i)+' 붕괴  ·  목책 Lv 1로 다시 지어야 해요',110);r11Stat('wallLost',1)}
  const warn=w.hp>0&&w.hp<=w.max*.3;
  if(warn&&!w.r11warn&&m.t>(w.r11warnT||0)){w.r11warnT=m.t+300;r11Sfx('warn',.7);alert9('⚠ '+r11WallName(w.i)+' 위기!  가서 F로 수리',90)}
  w.r11warn=warn;w.r11hp=w.hp
 }
 r11WallMove()
});
const R11_WT=24;  // 플레이어가 벽선에서 떨어지는 거리(벽 두께 절반)
function r11WallMove(){
 if(r11w.vault){r11VaultStep();return}
 const o={x:r11w.px||p.x,y:r11w.py||p.y};
 if(!m.respawn&&p.hp>0&&!m.motionF){
  for(const w of m.walls){
   if(!w.hp)continue;const i=w.i,ex=ext104(i)+R11_TW*.5;
   if(Math.abs(along104(i,p))>ex&&Math.abs(along104(i,o))>ex)continue;
   const s0=sd104(i,o),s1=sd104(i,p),crossed=(s0<0)!==(s1<0)||Math.abs(s1)<R11_WT;
   if(!crossed)continue;
   const toward=(s0<0&&s1>s0)||(s0>=0&&s1<s0);
   if(p.dash>0&&toward){r11StartVault(w,s0);break}
   setSd104(i,p,s0<0?-R11_WT:R11_WT)
  }
 }
 r11w.px=p.x;r11w.py=p.y;r11w.wasDash=p.dash>0
}
function r11StartVault(w,s0){
 const i=w.i,a=along104(i,p),to={x:p.x,y:p.y};setSd104(i,to,s0<0?R11_WT+46:-(R11_WT+46));
 const ex=ext104(i)-10;if(DX[i])to.y=O9+clamp(a,-ex,ex);else to.x=O9+clamp(a,-ex,ex);
 r11w.vault={x0:p.x,y0:p.y,x1:to.x,y1:to.y,t0:m.t,dur:20,i};p.dash=0;p.inv=Math.max(p.inv||0,26);
 r11Sfx('vault',.9);fx('ring',{x:p.x,y:p.y},14,'#dfe8ff',60);r11Stat('vaults',1)
}
function r11VaultStep(){
 const v=r11w.vault,u=Math.min(1,(m.t-v.t0)/v.dur),e=u<.5?2*u*u:1-2*(1-u)*(1-u);
 p.x=v.x0+(v.x1-v.x0)*e;p.y=v.y0+(v.y1-v.y0)*e;p.lift=78*Math.sin(Math.PI*u);
 if(u%1===0||m.t%3===0)fx('drift',{x:p.x,y:p.y-p.lift-30},10,accents[role],40,Math.atan2(v.y1-v.y0,v.x1-v.x0));
 if(u>=1){p.lift=0;r11w.vault=null;r11w.px=p.x;r11w.py=p.y;fx('ring',{x:p.x,y:p.y},16,'#cfe6ff',86);r11Kick(0,1,2.4,.06);r11Sfx('heavy',.35)}
}
// 화면 가장자리 경고: 위기인 벽이 화면 밖이면 그쪽 가장자리에 빨간 화살표
function r11WallEdgeHUD(){
 if(!m||mode!=='play'||!m.walls)return;
 const tr=stageMatrix10;
 for(const w of m.walls){
  if(!(w.hp>0&&w.hp<=w.max*.3))continue;
  const X=(tr.e+w.x*tr.a)/1.2,Y=(tr.f+w.y*tr.d)/1.2;
  if(X>40&&X<1560&&Y>60&&Y<840)continue;
  const ex=clamp(X,70,1530),ey=clamp(Y,90,800),a=Math.atan2(Y-ey,X-ex),s=.6+.4*Math.sin(clock*9);
  c.save();c.globalAlpha=s;c.translate(ex,ey);c.rotate(a);c.fillStyle='#ff4a3a';c.beginPath();c.moveTo(22,0);c.lineTo(-8,-14);c.lineTo(-2,0);c.lineTo(-8,14);c.closePath();c.fill();c.restore();
  c.save();c.globalAlpha=s;txt('⚠ '+r11WallName(w.i),ex-Math.cos(a)*40,ey-Math.sin(a)*30,14,'#ff8a7a','center',font,900,3);c.restore()
 }
}
r11Hooks.over.push(r11WallEdgeHUD);
