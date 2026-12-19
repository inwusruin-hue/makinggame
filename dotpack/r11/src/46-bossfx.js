// ---- H35 보스 존재감(장난감 티 빼기 2): 시련 보스 발밑에 속성색 마법진·그림자, 몸 주변에 속성 입자(불티·서리·번개·독 거품·뼈 먼지·핏방울·공허 먼지)
//  발밑 그림자·마법진(선 2줄 + 작은 사각형) + 작은 점 22개라 FPS 비용이 거의 없음(몸 뒤 큰 빛·통짜 그림은 CPU 그리기 비용이 커서 뺌). 최종 레이드는 82-raid.js 가 따로 그림
const R11_BFX={titan:['dust','#ffd36b'],tyrant:['ember','#ff3a2a'],wraithlord:['wisp','#7ef9e0'],king_flame:['ember','#ff7a2a'],king_frost:['snow','#bff6ff'],
 king_storm:['spark','#ffe45c'],king_venom:['bubble','#8dff5a'],king_bone:['dust','#f0e6d0'],king_blood:['drop','#ff2a4a'],king_void:['wisp','#b07aff'],firedragon:['ember','#ff5a1a'],darkdragon:['wisp','#a06aff']};
var r11BfxOn=true;
// 발밑 마법진: 짙은 그림자 타원 + 속성색 테두리 2줄 + 룬 눈금 12개
// (그림 한 장을 찍으면 넓은 면적을 통째로 섞어 CPU 그리기에서 약 1ms 가 들어 → 선·작은 사각형으로 직접 그림)
function r11BfxGround(X,Y,big,col,pulse,dim){
 const rx=192*big,ry=60*big;
 c.globalAlpha=.3*dim;c.fillStyle='#06030e';c.beginPath();c.ellipse(X,Y-4,rx*.78,ry*.74,0,0,Math.PI*2);c.fill();
 c.strokeStyle=col;c.lineWidth=3;c.globalAlpha=(.7+.25*pulse)*dim;c.beginPath();c.ellipse(X,Y-4,rx,ry,0,0,Math.PI*2);c.stroke();
 c.lineWidth=2;c.globalAlpha=(.35+.2*pulse)*dim;c.beginPath();c.ellipse(X,Y-4,rx-26*big,ry-12*big,0,0,Math.PI*2);c.stroke();
 c.globalAlpha=(.8+.2*pulse)*dim;const sp=m.t*.004;
 for(let i=0;i<12;i++){const t=sp+i/12*Math.PI*2,x=Math.round(X+Math.cos(t)*(rx-13*big)),y=Math.round(Y-4+Math.sin(t)*(ry-6*big));c.fillStyle=col;c.fillRect(x-3,y-2,6,4);c.fillStyle='#ffffff';c.fillRect(x-1,y-1,2,2)}
}
boss101=(o=>function(e){
 if(!r11BfxOn||!e||e.r11raid||!m||!DP||!DP.bossReady||!DP.bossReady(m.wave))return o.apply(this,arguments);
 if(Math.abs(e.x-cam.x)>1020||e.y<cam.y-528||e.y>cam.y+1110)return o.apply(this,arguments);
 const kk=DP.bossKey(m.wave)||['titan',0],F=R11_BFX[kk[0]]||R11_BFX.titan,big=kk[1]?1.3:1,tr=stageMatrix10,X=Math.round(tr.e+e.x*1.2),Y=Math.round(tr.f+(e.y+2)*1.2),pulse=.5+.5*Math.sin(m.t*.08),dim=e.weak?.5:1;
 c.save();c.resetTransform();
 r11BfxGround(X,Y,big,F[1],pulse,dim); // 발밑 그림자 + 마법진(맥동, 룬 눈금이 천천히 돎)
 c.restore();
 o.apply(this,arguments);
 c.save();c.resetTransform();c.globalCompositeOperation=F[0]==='drop'||F[0]==='dust'?'source-over':'lighter';
 for(let i=0;i<22;i++){
  const ph=(m.t*.011+i*.0457)%1,sx=Math.sin(i*2.3+m.t*.02)*(60+i*7)*big;let x=X+sx,y,sz=6,a=1-ph;
  if(F[0]==='snow'||F[0]==='drop'){y=Y-430*big+ph*400*big;a=Math.min(1,(1-ph)*2)*.85}else y=Y-30-ph*420*big;
  if(F[0]==='spark'){if((m.t+i*7)%9>2)continue;sz=5+(i%3)*2}
  if(F[0]==='bubble'){sz=5+((i*5)%4)}
  c.globalAlpha=a*.9*dim;c.fillStyle=F[1];c.fillRect(Math.round(x)-(sz>>1),Math.round(y)-(sz>>1),sz,sz);
  if(i%3===0){c.fillStyle='#ffffff';c.fillRect(Math.round(x)-1,Math.round(y)-1,2,2)}
 }
 c.restore()
})(boss101);
