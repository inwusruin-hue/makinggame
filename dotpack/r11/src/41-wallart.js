// ---- H9 고퀄 도트 성벽: 목책 → 석벽 → 철벽 → 룬벽 (성문 없음). 화면 2배 정수 배율(몬스터 도트와 같은 1도트=2px)
// 빛은 왼쪽 위, 그림자는 오른쪽 아래. 돌마다 모서리 빛·그림자, 줄눈, 이끼, 풍화, 횃불 자리. 손상 단계마다 금·빠진 성가퀴·그을음.
const R11_TW=36;                                   // 모서리 탑 반폭(월드)
const R11_GATE=['백호문','청룡문','주작문','현무문']; // 사장님 지정: 북 백호 · 동 청룡 · 남 주작 · 서 현무
function r11WallName(i){return dirs[i]+'벽 '+R11_GATE[i]}
const R11_BANNER=[['#f4f7fc','#aab6c8','#5d6a80'],['#4fe0cc','#1d8a88','#0f4a50'],['#ff7050','#c22a22','#6a1212'],['#5f8a74','#2a4a3a','#101c16']];
const R11_WPAL={
 1:{d:['#24150c','#3a2416','#5a3822','#7a4e2e','#9a6a40','#c08c58'],rope:'#cfae6e',ropeD:'#8a6a38',band:'#3c4048',bandL:'#7a8494',top:['#6a4a2c','#8a643c','#a87e4c']},
 2:{d:['#1a1d24','#2b303b','#3f4654','#58606f','#737d8d','#9aa3b0'],mortar:'#14161c',moss:['#24381f','#3b5a2c','#58803a','#7aa64a'],top:['#4a5260','#626b7a','#7e8796']},
 3:{d:['#14171c','#22272f','#333a45','#4a5360','#677283','#8e9bab'],mortar:'#0e1014',rust:['#4a2818','#6e3c20','#94542a'],rivet:'#d6dee8',top:['#3b414c','#525a68','#6c7686']},
 4:{d:['#0c0a14','#16122a','#211b3c','#2e2654','#40357a','#5a4ca8'],mortar:'#07060c',rune:['#145a72','#2fc4ea','#9af6ff','#effeff'],vio:'#b07aff',top:['#251f44','#332a5e','#463a7c']}
};
// 작은 도트 그리기 도구(Uint32 버퍼 → 캔버스)
const r11U32c=new Map();
function r11U32(hex,a=255){const k=hex+a;let v=r11U32c.get(k);if(v!==undefined)return v;const [r,g,b]=r11Rgb(hex);v=((a<<24)|(b<<16)|(g<<8)|r)>>>0;r11U32c.set(k,v);return v}
function r11Pix(W,H){
 const cv=off(W,H),g=cv.getContext('2d'),id=g.createImageData(W,H),u=new Uint32Array(id.data.buffer);
 return {W,H,u,cv,
  set(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)u[y*W+x]=c},
  get(x,y){x|=0;y|=0;return x>=0&&y>=0&&x<W&&y<H?u[y*W+x]:0},
  rect(x,y,w,h,c){const x0=Math.max(0,x|0),y0=Math.max(0,y|0),x1=Math.min(W,(x+w)|0),y1=Math.min(H,(y+h)|0);for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++)u[j*W+i]=c},
  done(){g.putImageData(id,0,0);return cv}}
}
// 픽셀 곱(어둡게/밝게)·섞기(따뜻한 빛)
function r11MulU(v,f){const r=Math.min(255,(v&255)*f),g=Math.min(255,((v>>8)&255)*f),b=Math.min(255,((v>>16)&255)*f);return ((v&0xff000000)|(b<<16)|(g<<8)|r)>>>0}
function r11MixU(v,rgb,t){const r=(v&255)+(rgb[0]-(v&255))*t,g=((v>>8)&255)+(rgb[1]-((v>>8)&255))*t,b=((v>>16)&255)+(rgb[2]-((v>>16)&255))*t;return ((v&0xff000000)|((b|0)<<16)|((g|0)<<8)|(r|0))>>>0}
function r11Up2(cv){const o=off(cv.width*2,cv.height*2),g=o.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(cv,0,0,o.width,o.height);return o}
function r11Rnd(seed){let s=seed>>>0||1;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
// 빨간 경고용 실루엣(30% 이하 깜빡임)
function r11Tint(cv,col){const o=off(cv.width,cv.height),g=o.getContext('2d');g.drawImage(cv,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);return o}

// 돌 한 장: 위·왼쪽 빛, 아래·오른쪽 그림자, 점무늬 풍화
function r11Block(P,x,y,w,h,pal,base,R,opt={}){
 const D=pal.d.map(c=>r11U32(c));const b=Math.max(1,Math.min(4,base));
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let k=b;if(j===0||i===0)k=b+1;if(j===h-1||i===w-1)k=b-1;
  const n=R();if(n<.07)k+=1;else if(n<.15)k-=1;
  if(opt.chip&&((i===w-1&&j===0)||(i===0&&j===h-1))&&R()<.5)k=0;
  P.set(x+i,y+j,D[Math.max(0,Math.min(5,k))])
 }
 if(opt.hi&&w>3)P.set(x+1,y+1,D[Math.min(5,b+2)])
}
// 금(손상): 위에서 아래로 갈지자
function r11Crack(P,x,y,len,R,dark,lite){let cx=x,cy=y;for(let i=0;i<len;i++){P.set(cx,cy,dark);P.set(cx+1,cy,lite);cy++;const r=R();if(r<.33)cx--;else if(r>.66)cx++}}

// ---- 성벽 면(남북 줄): 가로 W도트, 위로 높이. 반환 {spots:[[x,y]], glow}
function r11FaceStone(P,G,x0,x1,top,bot,tier,pal,R,dmg){
 const M=r11U32(pal.mortar||'#111');
 P.rect(x0,top,x1-x0,bot-top,M);
 let row=0;
 for(let y=top;y<bot;y+=6,row++){
  const bh=Math.min(5,bot-y-1);if(bh<2)break;let x=x0-((row%2)?7:0);
  while(x<x1){
   const bw=tier===4?13+Math.floor(R()*7):8+Math.floor(R()*6),xs=Math.max(x0,x),xe=Math.min(x1,x+bw-1);
   if(xe-xs>1){
    const lowRow=y>bot-14,base=tier===3?(lowRow?2:2):2+(R()<.3?1:0)-(R()<.2?1:0);
    r11Block(P,xs,y,xe-xs,bh,pal,base,R,{chip:true,hi:R()<.4})
    if(tier===2&&y>bot-12&&R()<.45){const mc=pal.moss.map(c=>r11U32(c));for(let q=0;q<4+R()*6;q++)P.set(xs+R()*(xe-xs),y+bh-1-R()*2,mc[Math.floor(R()*3)])}
   }
   x+=bw
  }
 }
 // 룬 새김(룬벽): 가운데 띠 + 3×5 글자
 if(tier===4){
  const ry=top+Math.floor((bot-top)*.45),C=pal.rune.map(c=>r11U32(c)),GL=pal.rune.map(c=>r11U32(c));
  for(let x=x0+2;x<x1-2;x++){P.set(x,ry,C[0]);if(G)G.set(x,ry,GL[1])}
  for(let x=x0+8;x<x1-10;x+=22){const gl=Math.floor(R()*6);
   for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(((gl*7+i*3+j*5)%4)!==1&&!(i===1&&j===2&&gl%2)){P.set(x+i,ry-6+j,C[1]);if(G)G.set(x+i,ry-6+j,GL[2])}}
 }
}
function r11FaceIron(P,G,x0,x1,top,bot,pal,R){
 // 아래 절반 돌, 위 절반 리벳 철판 + 녹물
 const mid=top+Math.floor((bot-top)*.48);r11FaceStone(P,G,x0,x1,mid,bot,3,pal,R,0);
 {const B1=r11U32(pal.d[5]),B2=r11U32(pal.d[0]),B3=r11U32(pal.d[3]);for(let x=x0;x<x1;x++){P.set(x,mid-1,B1);P.set(x,mid,B3);P.set(x,mid+1,B2)}}
 const D=pal.d.map(c=>r11U32(c)),RV=r11U32(pal.rivet),RU=pal.rust.map(c=>r11U32(c));
 for(let y=top;y<mid;y+=10)for(let x=x0;x<x1;x+=16){
  const w=Math.min(16,x1-x),h=Math.min(10,mid-y);
  const pb=R()<.25?3:2;for(let j=0;j<h;j++)for(let i=0;i<w;i++){let k=pb;if(j===0||i===0)k=pb+1;if(j===h-1||i===w-1)k=pb-1;if(R()<.05)k--;if(j>1&&j<h-2&&i>1&&i<w-2&&(i+j*2)%11===0)k=pb+1;P.set(x+i,y+j,D[Math.max(0,k)])}
  for(const [a,b] of [[2,2],[w-3,2],[2,h-3],[w-3,h-3]])if(a>0&&b>0){P.set(x+a,y+b,RV);P.set(x+a+1,y+b+1,D[0])}
  if(R()<.45){const sx=x+2+Math.floor(R()*(w-4));for(let j=3;j<h+4&&y+j<bot;j++)if(R()<.8)P.set(sx,y+j,RU[Math.min(2,Math.floor(j/4))])}
 }
}
function r11FaceWood(P,x0,x1,top,bot,pal,R){
 const D=pal.d.map(c=>r11U32(c)),RP=r11U32(pal.rope),RD=r11U32(pal.ropeD),BD=r11U32(pal.band),BL=r11U32(pal.bandL);
 for(let x=x0;x<x1;x+=6){
  const w=Math.min(5,x1-x),tip=top-5-Math.floor(R()*4),old=R()<.18,base=old?1:2+(R()<.35?1:0)-(R()<.2?1:0);
  for(let y=tip;y<bot;y++){
   const pt=y-tip,ww=pt<3?Math.min(w,1+pt*2):w,ox=Math.floor((w-ww)/2);
   for(let i=0;i<ww;i++){let k=base;if(i===0)k=base+1;if(i===ww-1)k=base-1;if(R()<.12)k-=1;if((y+x*3)%7===0&&i===2)k-=1;if(pt<2&&i===Math.floor(ww/2))k=base+2;P.set(x+ox+i,y,D[Math.max(0,Math.min(5,k))])}
   if(R()<.02&&y>top+3&&y<bot-3){P.set(x+2,y,D[0]);P.set(x+1,y,D[1])}
  }
  P.set(x+w,top-1,D[0])
 }
 // 가로 띠(두 줄) + 밧줄 묶음
 for(const f of [.32,.7]){const y=top+Math.floor((bot-top)*f);
  for(let x=x0;x<x1;x++){P.set(x,y,BL);P.set(x,y+1,BD);P.set(x,y+2,D[0])}
  for(let x=x0+3;x<x1;x+=12){P.set(x,y-1,RP);P.set(x+1,y-1,RP);P.set(x,y+3,RD);P.set(x+1,y+3,RD)}
 }
}
// 성가퀴(앞쪽 흉벽): 6칸 막고 4칸 틈. 철벽은 쇠뿔, 룬벽은 빛나는 머리
function r11Merlons(P,G,x0,x1,top,tier,pal,R,dmg,grade){
 const D=pal.d.map(c=>r11U32(c)),T=pal.top.map(c=>r11U32(c)),GOLD=r11U32('#ffd86b'),GOLDD=r11U32('#a8781e');
 for(let x=x0;x<x1;x+=10){
  if(dmg>=2&&R()<.35){P.rect(x,top+4,6,3,D[1]);continue}       // 부서진 성가퀴
  const w=Math.min(6,x1-x),h=7;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let k=j===0?4:i===0?3:i===w-1?1:2;if(R()<.06)k--;P.set(x+i,top+j,D[Math.max(0,k)])}
  if(tier===3){P.set(x+2,top-1,T[2]);P.set(x+2,top-2,T[1]);P.set(x+3,top-1,T[1])}
  if(tier===4){const C=pal.rune.map(c=>r11U32(c));P.set(x+2,top+1,C[2]);P.set(x+3,top+1,C[1]);if(G){G.set(x+2,top+1,C[3]);G.set(x+3,top+1,C[2]);G.set(x+2,top,C[1])}}
  if(grade>=5){for(let i=0;i<w;i++)P.set(x+i,top,i===0?GOLD:i===w-1?GOLDD:GOLD)}
 }
}
// 모서리 탑: 더 높고 넓게, 깃발·창문 불빛
function r11Tower(P,G,cx,bot,tier,pal,R,i,dmg,grade,spots){
 const W=28,x0=cx-W/2,top=bot-(tier===1?50:54),D=pal.d.map(c=>r11U32(c));
 if(dmg>=3){const h=10+Math.floor(R()*6);for(let x=x0;x<x0+W;x+=4)r11Block(P,x,bot-h+Math.floor(R()*4),4,h,pal,2,R,{});return}
 if(tier===1){
  // 나무 망루: 기둥 4개 + 판자 벽 + 지붕
  for(let y=top+12;y<bot;y++)for(let x=x0;x<x0+W;x++){const pl=(x-x0)%5;let k=pl===0?1:pl===1?4:3;if(R()<.1)k--;P.set(x,y,D[k])}
  for(const px of [x0,x0+W-2])for(let y=top+10;y<bot;y++){P.set(px,y,D[1]);P.set(px+1,y,D[0])}
  const RF=['#4a1c14','#6a2a1c','#8a3a24','#a84c2c'].map(c=>r11U32(c));
  for(let j=0;j<12;j++){const hw=Math.floor(4+j*1.25);for(let x=cx-hw;x<cx+hw;x++){let k=(x+j)%4===0?0:j<2?3:2;if(x===cx-hw)k=3;P.set(x,top+j,RF[k])}}
  P.rect(cx-3,top+18,6,6,r11U32('#2a140a'));P.rect(cx-2,top+19,4,4,r11U32('#ffb050'));if(G)G.rect(cx-2,top+19,4,4,r11U32('#ffd080'));
  spots.push([cx,top+16])
 }else{
  const T=pal.top.map(c=>r11U32(c)),M=r11U32(pal.mortar||'#111');
  // 탑 윗면(걷는 곳) + 탑 성가퀴
  P.rect(x0,top,W,6,T[1]);for(let x=x0;x<x0+W;x+=3)P.set(x,top+2,T[0]);
  if(tier===3)r11FaceIron(P,G,x0,x0+W,top+12,bot,pal,R);else r11FaceStone(P,G,x0,x0+W,top+12,bot,tier,pal,R,dmg);
  for(let j=top+6;j<top+12;j++)P.set(x0,j,M);
  for(let x=x0;x<x0+W;x+=6)for(let j=0;j<6;j++)for(let q=0;q<4;q++)P.set(x+q,top+6+j,D[j===0?4:q===0?3:q===3?1:2]);
  // 화살창 + 따뜻한 불빛
  P.rect(cx-1,top+18,3,9,r11U32('#07080c'));P.set(cx,top+20,r11U32('#ffb050'));P.set(cx,top+21,r11U32('#ff8a30'));if(G){G.set(cx,top+20,r11U32('#ffd080'));G.set(cx,top+21,r11U32('#ffb050'))}
  if(tier===4){const C=pal.rune.map(c=>r11U32(c));for(let j=0;j<6;j++){P.set(cx-6,top+24+j,C[1]);P.set(cx+6,top+24+j,C[1]);if(G){G.set(cx-6,top+24+j,C[2]);G.set(cx+6,top+24+j,C[2])}}}
  if(grade>=5){const GO=r11U32('#ffd86b');for(let x=x0;x<x0+W;x++)P.set(x,top,GO)}
  if(tier===3){const S=['#1a1e26','#2c323e','#465062','#6a7890'].map(c=>r11U32(c));for(let j=0;j<10;j++){const hw=Math.max(1,Math.floor(12-j*1.15));for(let x=cx-hw;x<cx+hw;x++)P.set(x,top-1-j,S[x<cx-hw+2?3:x>cx+hw-3?0:(x+j)%3===0?1:2])}for(let j=10;j<15;j++)P.set(cx,top-1-j,r11U32('#c8d2de'))}
  if(tier===4){const C=pal.rune.map(c=>r11U32(c));const cy=top-10;for(let j=-6;j<=6;j++){const hw=Math.floor((6-Math.abs(j))*.7);for(let x=-hw;x<=hw;x++){const k=x<0?1:x>0?0:2;P.set(cx+x,cy+j,C[k]);if(G)G.set(cx+x,cy+j,C[k+1])}}}
  spots.push([x0+3,top+4],[x0+W-3,top+4])
 }
 // 깃발(벽마다 색)
 const B=R11_BANNER[i].map(c=>r11U32(c)),fx0=cx-1,fy=top-(tier===1?2:-1);
 for(let j=0;j<12;j++)P.set(fx0,fy-j,r11U32('#2a2a2a'));
 for(let j=0;j<7;j++)for(let q=0;q<6-Math.floor(j/3);q++)P.set(fx0+1+q,fy-11+j,B[q===0?0:j>4?2:1]);
 if(grade>=6){const RB=['#ff5a5a','#ffd84a','#5aff8a','#5ad8ff','#b07aff'].map(c=>r11U32(c));for(let q=0;q<5;q++)P.set(cx-2+q,top-3,RB[q])}
}
// ---- 남북 줄 그림(탑 포함). 캐시: 벽·등급·손상
const r11WArt=new Map();
function r11RowArt(i,w){
 const tier=w.tier||1,grade=w.grade108||1,dmg=dmg104(w),key='R'+i+'|'+grade+'|'+dmg+'|'+WX104;
 let A=r11WArt.get(key);if(A)return A;
 const half=WX104+R11_TW,Wa=Math.round(half*2*1.2/2),H=84,gy=H-5,pal=R11_WPAL[tier],R=r11Rnd(9001+i*313+tier*41+dmg*7);
 const P=r11Pix(Wa,H),G=tier===4||tier===1||tier>=2?r11Pix(Wa,H):null,spots=[];
 const tW=28,xl=tW,xr=Wa-tW,faceTop=gy-(tier===1?30:28);
 if(dmg<3){
  // 걷는 길(윗면) + 바깥 흉벽 뒷모습
  if(tier!==1){const T=pal.top.map(c=>r11U32(c));P.rect(xl,faceTop-13,xr-xl,6,T[1]);for(let x=xl;x<xr;x+=7)P.set(x,faceTop-11,T[0]);P.rect(xl,faceTop-15,xr-xl,2,T[0]);
   for(let x=xl+2;x<xr;x+=10)P.rect(x,faceTop-17,5,2,T[2])}
  else{const T=pal.top.map(c=>r11U32(c));P.rect(xl,faceTop-12,xr-xl,3,r11U32('#2a1a10'));for(let x=xl;x<xr;x+=4)P.set(x,faceTop-12,T[0])}
  if(tier===1)r11FaceWood(P,xl,xr,faceTop,gy,pal,R);
  else if(tier===3)r11FaceIron(P,G,xl,xr,faceTop,gy,pal,R);
  else r11FaceStone(P,G,xl,xr,faceTop,gy,tier,pal,R,dmg);
  if(tier!==1)r11Merlons(P,G,xl,xr,faceTop-7,tier,pal,R,dmg,grade);
  // 아랫단(받침돌) + 땅 그림자
  const D=pal.d.map(c=>r11U32(c));for(let x=xl-1;x<xr+1;x++){P.set(x,gy,D[1]);P.set(x,gy+1,D[0]);P.set(x,gy-1,D[3])}
  // 화살창·횃불 받침
  for(let x=xl+30;x<xr-20;x+=64){if(tier!==1){P.rect(x,faceTop+8,2,8,r11U32('#06070a'));P.set(x-1,faceTop+7,D[4]);P.set(x+2,faceTop+16,D[1])}}
  for(let x=xl+62;x<xr-30;x+=96){const S=r11U32('#2a2d33'),SL=r11U32('#7a8090');P.rect(x-1,faceTop+12,3,2,S);P.set(x,faceTop+11,SL);P.rect(x,faceTop+6,1,6,r11U32('#5a3a22'));spots.push([x+.5,faceTop+5])}
  r11RowDetail(P,G,xl,xr,faceTop,gy,tier,pal,R,i);
  // 손상: 금·그을음·떨어진 돌
  if(dmg>=1){const K=r11U32('#07080b'),L=r11U32(pal.d[4]);for(let q=0;q<(dmg===1?4:10);q++)r11Crack(P,xl+8+R()*(xr-xl-16),faceTop+2+R()*6,6+R()*14,R,K,L)}
  if(dmg>=2){for(let q=0;q<7;q++){const cx=xl+R()*(xr-xl),cy=faceTop+R()*(gy-faceTop);for(let j=-3;j<=3;j++)for(let k=-5;k<=5;k++)if(j*j*3+k*k<20&&R()<.6){const o=P.get(cx+k,cy+j);if(o)P.set(cx+k,cy+j,(o&0xff000000)|((o&0xfefefe)>>>1))}}
   for(let q=0;q<9;q++)r11Block(P,xl+R()*(xr-xl),gy-2-Math.floor(R()*2),3,2,pal,1,R,{})}
  r11RowLight(P,xl,xr,faceTop,gy,spots,tier);
 }else{
  // 무너짐: 잔해 더미
  for(let x=xl;x<xr;x+=3){const h=3+Math.floor(R()*7+3*Math.sin(x*.07));r11Block(P,x,gy-h,3+Math.floor(R()*3),h,pal,1+Math.floor(R()*2),R,{})}
 }
 r11Tower(P,G,tW/2,gy,tier,pal,R,i,dmg,grade,spots);r11Tower(P,G,Wa-tW/2,gy,tier,pal,R,i,dmg,grade,spots);
 const cv=r11Up2(P.done()),gl=G&&tier===4?r11Up2(G.done()):null;
 A={cv,glow:gl,spots,half,gy:gy*2+2,red:null,tier};
 if(r11WArt.size>=24)r11WArt.delete(r11WArt.keys().next().value);
 r11WArt.set(key,A);return A
}
// ---- 동서 줄(위에서 본 성벽 길): 폭 30도트
function r11StripArt(i,w){
 const tier=w.tier||1,grade=w.grade108||1,dmg=dmg104(w),key='S'+i+'|'+grade+'|'+dmg+'|'+WX104+'|'+WY104;
 let A=r11WArt.get(key);if(A)return A;
 const y0=O9-WY104+4,y1=O9+WY104-22,Ws=30,Hs=Math.round((y1-y0)*1.2/2),pal=R11_WPAL[tier],R=r11Rnd(7001+i*211+tier*37+dmg*5);
 const P=r11Pix(Ws+8,Hs),G=tier===4?r11Pix(Ws+8,Hs):null,spots=[],out=DX[i],D=pal.d.map(c=>r11U32(c)),T=pal.top.map(c=>r11U32(c));
 const ox=4,shadowX=out>0?ox+Ws:0;
 // 바깥쪽 땅 그림자
 for(let y=0;y<Hs;y++)for(let q=0;q<4;q++)P.set(shadowX+q,y,r11U32('#000000',out>0?110-q*25:35+q*25));
 if(dmg>=3){for(let y=0;y<Hs;y+=3)for(let x=ox+2;x<ox+Ws-2;x+=4)if(R()<.55)r11Block(P,x+Math.floor(R()*2),y,3+Math.floor(R()*2),3,pal,1+Math.floor(R()*2),R,{});A={cv:r11Up2(P.done()),glow:null,spots,y0,red:null};r11WArt.set(key,A);return A}
 // 길 바닥
 const fx0=ox+5,fx1=ox+Ws-5;
 if(tier===1){for(let y=0;y<Hs;y+=3)for(let x=fx0;x<fx1;x++){let k=(Math.floor(y/3)%2)?2:3;if(x===fx0)k=4;if(R()<.1)k--;P.set(x,y,D[k]);if(y%3===2)P.set(x,y,D[1])}for(let y=1;y<Hs;y+=9){P.set(fx0+2,y,D[5]);P.set(fx1-3,y,D[5])}}
 else if(tier===3){for(let y=0;y<Hs;y++)for(let x=fx0;x<fx1;x++){const g=(x-fx0)%4===0||y%4===0;P.set(x,y,g?D[3]:D[1])}}
 else{const M=r11U32(pal.mortar);P.rect(fx0,0,fx1-fx0,Hs,M);for(let y=0;y<Hs;y+=7)for(let x=fx0-((y/7)%2?3:0);x<fx1;x+=8){const xs=Math.max(fx0,x),xe=Math.min(fx1,x+7);if(xe-xs>1)r11Block(P,xs,y,xe-xs,6,{d:pal.top.concat(pal.top).slice(0,6).map((c,k)=>pal.d[Math.min(5,k+1)])},2,R,{})}}
 if(tier===4){const C=pal.rune.map(c=>r11U32(c)),cx=ox+Math.floor(Ws/2);for(let y=0;y<Hs;y++){P.set(cx,y,C[1]);if(G)G.set(cx,y,C[2])}for(let y=8;y<Hs-6;y+=24)for(let j=-2;j<=2;j++){P.set(cx+j,y,C[2]);P.set(cx,y+j,C[2]);if(G){G.set(cx+j,y,C[3]);G.set(cx,y+j,C[3])}}}
 // 양쪽 흉벽(위에서 본 성가퀴)
 for(const side of [ox,ox+Ws-5]){
  for(let y=0;y<Hs;y++)for(let q=0;q<5;q++)P.set(side+q,y,D[q===0?3:q===4?0:1]);
  for(let y=1;y<Hs-3;y+=7){if(dmg>=2&&R()<.3)continue;for(let j=0;j<4;j++)for(let q=0;q<5;q++)P.set(side+q,y+j,D[j===0?5:q===0?4:q===4?1:3]);
   if(tier===3){P.set(side+2,y+1,r11U32(pal.rivet))}
   if(tier===4&&G){const C=pal.rune.map(c=>r11U32(c));G.set(side+2,y+1,C[2])}
   if(grade>=5)for(let q=0;q<5;q++)P.set(side+q,y,r11U32('#ffd86b'))}
 }
 if(dmg>=1){const K=r11U32('#07080b'),L=r11U32(pal.d[4]);for(let q=0;q<(dmg===1?3:8);q++)r11Crack(P,ox+3+R()*(Ws-6),R()*Hs,5+R()*10,R,K,L)}
 for(let y=26;y<Hs-14;y+=70)spots.push([out>0?ox+2:ox+Ws-3,y]);
 const cv=r11Up2(P.done());
 A={cv,glow:G?r11Up2(G.done()):null,spots,y0,red:null};
 if(r11WArt.size>=24)r11WArt.delete(r11WArt.keys().next().value);
 r11WArt.set(key,A);return A
}
// 위기(30% 이하) 빨간 깜빡임
function r11Red(A,X,Y,W,H){
 if(!A.red)A.red=r11Tint(A.cv,'#ff2a2a');
 const a=.18+.22*(.5+.5*Math.sin(clock*9));c.save();c.globalAlpha*=a;c.drawImage(A.red,X,Y,W||A.cv.width,H||A.cv.height);c.restore()
}
// 횃불: 4프레임 불꽃 + 땅 빛 웅덩이
const r11Flames=[];
function r11FlameArt(kind){
 if(r11Flames[kind])return r11Flames[kind];
 const pals=[['#fff6c8','#ffd060','#ff8a20','#c03a10'],['#effeff','#9af6ff','#2fc4ea','#145a72']],pl=pals[kind].map(c=>r11U32(c)),fr=[];
 for(let f=0;f<4;f++){const P=r11Pix(7,11),R=r11Rnd(77+f*13+kind*101);
  for(let y=0;y<11;y++){const t=y/10,w=Math.max(0,Math.round((t<.6?t/.6:1-(t-.6)/.5)*3.2+(R()-.5)*1.2)),sway=Math.round(Math.sin(f*1.6+y*.7)*(1-t));
   for(let x=-w;x<=w;x++){const e=Math.abs(x)/(w+.5),k=e>.75?3:e>.45?2:t<.35?0:1;P.set(3+x+sway,10-y,pl[Math.min(3,k+(y>8?1:0))])}}
  fr.push(r11Up2(P.done()))}
 const g=off(96,96),gg=g.getContext('2d'),rg=gg.createRadialGradient(48,48,0,48,48,48);
 const col=kind?'47,196,234':'255,150,60';rg.addColorStop(0,`rgba(${col},.55)`);rg.addColorStop(.4,`rgba(${col},.2)`);rg.addColorStop(1,`rgba(${col},0)`);gg.fillStyle=rg;gg.fillRect(0,0,96,96);
 return r11Flames[kind]={fr,pool:g}
}
function r11Torch(X,Y,seed,tier){
 const F=r11FlameArt(tier===4?1:0),f=F.fr[(Math.floor(clock*10)+seed)&3],fl=.85+.15*Math.sin(clock*13+seed);
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.45*fl;c.drawImage(F.pool,X-48,Y-40,96,96);c.restore();
 c.drawImage(f,Math.round(X-7),Math.round(Y-20))
}
// 버팀벽(88도트마다)·벽 깃발(벽마다 색)
function r11RowDetail(P,G,xl,xr,faceTop,gy,tier,pal,R,i){
 const D=pal.d.map(c=>r11U32(c));
 for(let x=xl+44;x<xr-40;x+=88){
  const x0=x-4,x1=x+4,t0=faceTop-(tier===1?4:2);
  for(let y=t0;y<gy;y++)for(let q=x0;q<x1;q++){let k=q===x0?4:q===x1-1?1:tier===1?((q+y)%5===0?2:3):((y-t0)%6===0?1:3);if(tier===4&&q===x&&G){P.set(q,y,r11U32(pal.rune[1]));G.set(q,y,r11U32(pal.rune[2]));continue}if(R()<.08)k--;P.set(q,y,D[Math.max(0,k)])}
  for(let y=t0+2;y<gy;y++)for(let q=x1;q<x1+3;q++){const v=P.get(q,y);if(v)P.set(q,y,r11MulU(v,.62+.1*(q-x1)))}
  if(tier>=2)for(let q=x0-1;q<x1+1;q++){P.set(q,t0,D[5]);P.set(q,t0+1,D[3])}
 }
 const B=R11_BANNER[i].map(c=>r11U32(c)),rod=r11U32('#2a2420'),gold=r11U32('#e8c060');
 for(const f of [.27,.73]){
  const bx=Math.round(xl+(xr-xl)*f)-4,by=faceTop+1,bh=Math.min(19,gy-by-5);
  for(let q=-1;q<10;q++)P.set(bx+q,by,rod);P.set(bx-1,by-1,gold);P.set(bx+9,by-1,gold);
  for(let y=1;y<bh;y++)for(let q=0;q<9;q++){
   const cut=y>bh-4&&Math.abs(q-4)<(y-(bh-4))+0.5;if(cut)continue;
   let k=q%3===0?0:q%3===1?1:1;if(q===0||q===8)k=2;if(y===1)k=0;
   P.set(bx+q,by+y,B[k])
  }
  const ey=by+Math.floor(bh*.45);for(let j=-2;j<=2;j++)for(let q=-2;q<=2;q++)if(Math.abs(j)+Math.abs(q)<=2)P.set(bx+4+q,ey+j,Math.abs(j)+Math.abs(q)===2?gold:B[2]);
 }
}
// 땅에 가까울수록 어둡게(그늘) + 횃불 둘레 따뜻한 빛
function r11RowLight(P,xl,xr,faceTop,gy,spots,tier){
 for(let y=gy-9;y<gy;y++){const f=1-.055*(y-(gy-9));for(let x=xl;x<xr;x++){const v=P.get(x,y);if(v)P.set(x,y,r11MulU(v,f))}}
 const warm=tier===4?[90,220,255]:[255,176,96];
 for(const [sx,sy] of spots){if(sy<faceTop-4)continue;const r=15;for(let y=Math.max(0,sy-r);y<Math.min(P.H,sy+r);y++)for(let x=Math.max(0,sx-r);x<Math.min(P.W,sx+r);x++){const d=Math.hypot(x-sx,(y-sy)*1.3);if(d<r){const v=P.get(x,y);if(v)P.set(x,y,r11MixU(v,warm,.3*(1-d/r)))}}}
}
