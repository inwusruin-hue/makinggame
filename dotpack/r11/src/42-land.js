// ---- H33 생생한 도트 바닥: 장(15웨이브)마다 테마가 바뀜. 포석 광장·자갈길·이끼·균열·그을음·횃불 빛 웅덩이·마법진.
// 1440×1440 도트로 한 번 굽고 2배로 키워 land 에 넣음 → 매 프레임은 원래대로 한 장 찍기만(FPS 비용 0)
const R11_LANDN=1440,R11_LK=2400/1440;   // 도트 1개 = 1.667 월드 단위(=화면 2px)
const R11_THEMES=[
 {name:'이끼 성채',stone:[[98,98,96],[108,106,100],[90,92,94],[118,114,106],[100,102,108]],mortar:[30,34,32],earth:[52,62,42],grass:[[60,104,54],[80,132,62],[48,86,50]],moss:[84,142,66],acc:['#ffd75e','#d68cf0','#8fd8ff','#ff8f8f'],light:[255,178,96],amb:[180,182,190],deco:'flowers'},
 {name:'잿빛 전장',stone:[[96,90,86],[106,98,92],[86,82,80],[114,106,98],[94,90,92]],mortar:[26,22,22],earth:[66,52,42],grass:[[92,78,54],[106,86,58],[76,64,48]],moss:[122,96,58],acc:['#ff8a3a','#ffc35a','#ff5a2a','#ffe08a'],light:[255,140,64],amb:[186,170,162],deco:'embers'},
 {name:'서리 요새',stone:[[104,114,126],[116,126,138],[94,102,116],[126,136,148],[108,114,128]],mortar:[34,42,56],earth:[76,90,110],grass:[[176,206,228],[146,180,206],[198,224,238]],moss:[168,218,238],acc:['#a8eaff','#e6fbff','#8fc8ff','#c8b8ff'],light:[160,214,255],amb:[158,168,186],deco:'snow'},
 {name:'공허 균열',stone:[[86,84,96],[96,92,106],[78,76,88],[104,100,114],[90,88,98]],mortar:[22,18,30],earth:[50,42,60],grass:[[88,66,112],[104,78,134],[70,54,94]],moss:[132,96,186],acc:['#c88cff','#9a6cff','#ff8ce6','#8cf8ff'],light:[196,128,255],amb:[168,162,186],deco:'crystals'},
 {name:'핏빛 왕도',stone:[[100,88,86],[112,98,94],[90,80,80],[120,104,98],[98,90,92]],mortar:[30,18,20],earth:[66,44,40],grass:[[104,62,54],[122,74,60],[86,52,48]],moss:[140,70,62],acc:['#ff6a6a','#ffb08a','#e04a7a','#ffd36b'],light:[255,118,92],amb:[182,164,164],deco:'bones'}
];
function r11Th(){return m&&m.wave?Math.floor((Math.max(1,m.wave)-1)/15)%R11_THEMES.length:0}
function r11H(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1013904223))|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
function r11Lat(step,seed){const n=R11_LANDN/step,g=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)g[y*n+x]=r11H(x,y,seed);return {n,s:step,g}}
function r11Samp(L,i,j){
 const fx=i/L.s,fy=j/L.s,x0=fx|0,y0=fy|0,tx=fx-x0,ty=fy-y0,n=L.n,g=L.g,xa=x0%n,xb=(x0+1)%n,ya=(y0%n)*n,yb=((y0+1)%n)*n;
 const a=g[ya+xa],b=g[ya+xb],c2=g[yb+xa],d=g[yb+xb],sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
 return a+(b-a)*sx+(c2-a)*sy+(a-b-c2+d)*sx*sy
}
const R11_BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// 화로(바닥 불): 광장 네 모서리 + 길가. 월드 좌표(시즈 기준)
const R11_BRAZ=[[-560,-400],[560,-400],[-560,400],[560,400],[-150,-470],[150,-470],[-150,470],[150,470],[-760,-90],[760,-90],[-760,90],[760,90]];
function r11BakeLand(th){
 const t0=performance.now(),T=R11_THEMES[th],N=R11_LANDN,C=N/2,k=R11_LK;
 const dot=off(N,N),g=dot.getContext('2d'),img=g.createImageData(N,N),D=img.data;
 const n1=r11Lat(80,11+th),n2=r11Lat(20,23+th),n3=r11Lat(6,37+th);
 // 빛 지도(4도트당 1칸): 기본 어둠 + 화로·벽 횃불 따뜻한 빛 + 마법진 은은한 빛
 const LN=N/4,lc=off(LN,LN),lg=lc.getContext('2d');lg.fillStyle='rgb('+T.amb.join(',')+')';lg.fillRect(0,0,LN,LN);
 const toL=(wx,wy)=>[(C+wx/k)/4,(C+wy/k)/4],pool=(wx,wy,r,col,a)=>{const [x,y]=toL(wx,wy),R=r/k/4,gr=lg.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'rgba('+col.join(',')+','+a+')');gr.addColorStop(1,'rgba('+col.join(',')+',0)');lg.fillStyle=gr;lg.fillRect(x-R,y-R,R*2,R*2)};
 lg.globalCompositeOperation='multiply';
 {const gr=lg.createRadialGradient(LN/2,LN/2,LN*.16,LN/2,LN/2,LN*.62);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#9a9aa6');lg.fillStyle=gr;lg.fillRect(0,0,LN,LN)}
 lg.globalCompositeOperation='lighter';
 for(const [x,y] of R11_BRAZ)pool(x,y,250,T.light,.42);
 for(const [x,y] of [[-340,-120],[-340,120],[340,-120],[340,120],[-170,-205],[170,-205],[-170,205],[170,205]])pool(x,y,170,T.light,.22);
 pool(0,0,330,[120,150,200],.18);
 const LD=lg.getImageData(0,0,LN,LN).data;
 const st=T.stone,mo=T.mortar,mos=T.moss,ea=T.earth,gr=T.grass;
 // 판석 줄(높이 11~19도트)·줄마다 돌 너비(14~39도트) 미리 정함
 const rowOf=new Int32Array(N),rowY0=[],rowH=[],rowB=[];
 for(let y=0,r=0;y<N;r++){const h=11+((r11H(r,1,th)*9)|0);for(let t=0;t<h&&y+t<N;t++)rowOf[y+t]=r;rowY0.push(y);rowH.push(h);
  const b=[];let x=-((r11H(r,2,th)*30)|0),q2=0;while(x<N+40){b.push(x);x+=14+((r11H(r,q2,17+th)*26)|0);q2++}b.push(x);rowB.push(b);y+=h}
 for(let j=0;j<N;j++){
  const dy=(j-C)*k,row=rowOf[j],v=j-rowY0[row],hh=rowH[row],B=rowB[row];let sp=0;
  for(let i=0;i<N;i++){
   const dx=(i-C)*k,q=(i+j*N)*4,nA=r11Samp(n1,i,j),nB=r11Samp(n2,i,j),nC=r11Samp(n3,i,j);
   let r,gg,b;
   const pz=Math.max(Math.abs(dx)/530,Math.abs(dy)/372)+(nB-.5)*.1;
   const ad=Math.abs(dx),ay=Math.abs(dy),dg1=Math.abs(dx-dy)*.7071,dg2=Math.abs(dx+dy)*.7071;
   const road=Math.min(ay+(nB-.5)*14,ad+(nB-.5)*14,dg1+(nB-.5)*12,dg2+(nB-.5)*12);
   if(pz<1){ // 포석 광장(엇갈려 쌓은 큰 돌)
    while(B[sp+1]<=i)sp++;
    const u=i-B[sp],w=B[sp+1]-B[sp],key=r11H(row,sp,91+th),chip=(u<=1||u>=w-2)&&(v<=1||v>=hh-2);
    if(u===0||v===0||chip){const ms=nB>.6&&nC>.42;r=ms?mos[0]*.78:mo[0];gg=ms?mos[1]*.78:mo[1];b=ms?mos[2]*.78:mo[2]}
    else if(key<.035){const dd=(nC-.5)*18;r=ea[0]*.8+dd;gg=ea[1]*.8+dd;b=ea[2]*.8+dd;if(nC>.78){r+=40;gg+=38;b+=34}}  // 빠진 돌: 흙·자갈
    else{const s=st[((key*7.3)%1*st.length)|0],tone=(r11H(row,sp,5)-.5)*16,w2=tone+(nC-.5)*14+(nA-.5)*14+(u===1||v===1?14:0)-(u===w-1||v===hh-1?20:0);r=s[0]+w2;gg=s[1]+w2;b=s[2]+w2;
     if(nB>.68&&(u<3||v<3||u>w-4||v>hh-4)&&nC>.5){r=(r+mos[0])/2;gg=(gg+mos[1])/2;b=(b+mos[2])/2}}
    if(pz>.84&&nA*.6+nC*.4>.5+(1-pz)*2.2){const t=.75,dd=(nC-.5)*12;r=r*(1-t)+(ea[0]+dd)*t;gg=gg*(1-t)+(ea[1]+dd)*t;b=b*(1-t)+(ea[2]+dd)*t}  // 가장자리는 흙이 덮음
    // 성채 마당 마법진(금빛 상감 고리·바퀴살·룬)
    if(ad<330&&ay<215){const e=Math.hypot(dx/300,dy/188);
     if((e>.945&&e<.968)||(e>.80&&e<.815)){r=214;gg=178;b=104;if((e>.955&&e<.962)||(e>.805&&e<.809)){r=255;gg=232;b=160}}
     else if(e>.815&&e<.945){const a=Math.atan2(dy/188,dx/300),sp=((a+Math.PI)/(Math.PI/8))%1;if(sp<.035||sp>.965){r=196;gg=162;b=96}
      else if(e>.845&&e<.915){const s=Math.floor((a+Math.PI)/(Math.PI/24)),h=r11H(s,3,5),bit=(Math.floor((e-.845)/.0175)*3+Math.floor(sp*16*3)%3);if(h>.35&&(r11H(s,bit,9)>.55)){r=150;gg=210;b=255}}}}
   }else if(road<60){ // 자갈길(둥근 돌)
    const cx=Math.floor(i/10),cy=Math.floor(j/10);let f1=1e9,f2=1e9,py=0,ci=0;
    for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const X=cx+ox,Y=cy+oy,px=(X+.2+.6*r11H(X,Y,3))*10,qy=(Y+.2+.6*r11H(X,Y,4))*10,d=(px-i)*(px-i)+(qy-j)*(qy-j);if(d<f1){f2=f1;f1=d;py=qy;ci=r11H(X,Y,5)}else if(d<f2)f2=d}
    const edge=Math.sqrt(f2)-Math.sqrt(f1);
    if(edge<1.5){r=mo[0]+12;gg=mo[1]+12;b=mo[2]+12;if(nB>.6){r=mos[0]*.75;gg=mos[1]*.75;b=mos[2]*.75}}
    else{const s=st[(ci*st.length)|0],w=(j<py-2?14:j>py+2?-16:0)+(nC-.5)*12+12;r=s[0]+w;gg=s[1]+w;b=s[2]+w}
    if(road>48&&nC>.5){const t=(road-48)/12;r=r*(1-t)+ea[0]*t;gg=gg*(1-t)+ea[1]*t;b=b*(1-t)+ea[2]*t}
   }else{ // 거친 땅: 흙과 풀 무늬
    const t=Math.min(1,Math.max(0,(nA*.7+nB*.3-.38)*2.4)),G=gr[(nC*2.99)|0],dd=(nC-.5)*14;
    r=ea[0]*(1-t)+G[0]*t+dd;gg=ea[1]*(1-t)+G[1]*t+dd;b=ea[2]*(1-t)+G[2]*t+dd
   }
   // 빛(4단계 디더링으로 도트 느낌)
   const li=((j>>2)*LN+(i>>2))*4,th2=R11_BAYER[(i&3)+((j&3)<<2)]/16;
   const lr=Math.floor(LD[li]/14+th2)*14/196,lgv=Math.floor(LD[li+1]/14+th2)*14/196,lb=Math.floor(LD[li+2]/14+th2)*14/196;
   D[q]=r*lr;D[q+1]=gg*lgv;D[q+2]=b*lb;D[q+3]=255
  }
 }
 g.putImageData(img,0,0);
 r11LandDeco(g,T,th,n1,n2);
 const L=off(2880,2880),lc2=L.getContext('2d',{alpha:false});lc2.imageSmoothingEnabled=false;lc2.drawImage(dot,0,0,2880,2880);
 land=L;mini=off(140,140);const z=mini.getContext('2d');for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)z.drawImage(land,35+i*70,35+j*70,70,70);
 base9state=-1;base9key104='';R11_LAND_STATE.theme=th;R11_LAND_STATE.ms=Math.round(performance.now()-t0)
}
const R11_LAND_STATE={theme:-1,ms:0};
// 장식 도장(작은 도트 그림을 정수 위치에 찍음)
function r11LandSprites(T,th){
 const key='s'+th;if(r11LandSprites[key])return r11LandSprites[key];
 const G=T.grass.map(c=>'rgb('+c.join(',')+')'),M='rgb('+T.moss.join(',')+')';
 const tuft=[0,1,2].map(v=>r11Raster(7,7,a=>{a.seg(1,6,0+v*.5,2,1,G[v]);a.seg(3,6,3,0,1,G[(v+1)%3]);a.seg(5,6,6-v*.5,2,1,G[(v+2)%3]);a.dot(3,0,'#ffffff40')},{line:false}));
 const flower=T.acc.map(cc=>r11Raster(5,6,a=>{a.seg(2,5,2,3,1,G[0]);a.dot(2,1,cc);a.dot(1,2,cc);a.dot(3,2,cc);a.dot(2,3,cc);a.dot(2,2,'#fff6c8')},{line:false}));
 const rock=[0,1,2].map(v=>r11Raster(10,8,a=>{a.ell(5,4.5,4-v*.6,3-v*.4,r11Grad('#a9a49a','#5a5650',1,8))},{light:.3,shade:.3,line:'#1a1816'}));
 const bone=r11Raster(11,6,a=>{a.seg(2,3,8,3,2,'#e8dcc4');a.circ(2,2,1.3,'#f4ead8');a.circ(2,4,1.3,'#f4ead8');a.circ(9,2,1.3,'#f4ead8');a.circ(9,4,1.3,'#f4ead8')},{line:'#2a1a14'});
 const skull=r11Raster(9,8,a=>{a.circ(4.5,3.5,3.4,'#eee2cc');a.rect(2.5,5,4,2.5,'#e2d4bc');a.dot(3,3,'#2a1a14');a.dot(6,3,'#2a1a14');a.dot(4,6,'#7a6a5a')},{line:'#2a1a14'});
 const crystal=[0,1].map(v=>r11Raster(8,12,a=>{a.poly([4,0,7,5,5,11,2,11,1,5],r11Grad(T.acc[v],'#3a1a6a',0,12));a.seg(4,1,3,9,1,'#ffffff',1)},{line:'#140a24'}));
 return r11LandSprites[key]={tuft,flower,rock,bone,skull,crystal,M}
}
function r11LandDeco(g,T,th,n1,n2){
 const N=R11_LANDN,C=N/2,k=R11_LK,S=r11LandSprites(T,th),R=(()=>{let s=977+th*131;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})();
 const zone=(i,j)=>{const dx=(i-C)*k,dy=(j-C)*k;if(Math.max(Math.abs(dx)/530,Math.abs(dy)/372)<1)return 'p';const rd=Math.min(Math.abs(dx),Math.abs(dy),Math.abs(dx-dy)*.7071,Math.abs(dx+dy)*.7071);return rd<60?'r':'w'};
 g.imageSmoothingEnabled=false;
 const stamp=(cv,x,y)=>g.drawImage(cv,Math.round(x-cv.width/2),Math.round(y-cv.height));
 // 풀·꽃·바위
 for(let n=0;n<2600;n++){const i=R()*N,j=R()*N;if(zone(i,j)!=='w'||r11Samp(n1,i,j)<.42)continue;stamp(S.tuft[(R()*3)|0],i,j)}
 for(let n=0;n<(T.deco==='flowers'?700:260);n++){const i=R()*N,j=R()*N;if(zone(i,j)!=='w')continue;stamp(S.flower[(R()*S.flower.length)|0],i,j)}
 for(let n=0;n<260;n++){const i=R()*N,j=R()*N;if(zone(i,j)==='p')continue;stamp(S.rock[(R()*3)|0],i,j)}
 // 포석 균열(1도트 갈지자)
 g.fillStyle='rgba(16,14,18,.85)';
 for(let n=0;n<420;n++){let x=R()*N|0,y=R()*N|0;if(zone(x,y)!=='p')continue;const steps=5+R()*9;for(let s=0;s<steps;s++){g.fillRect(x,y,1,1);x+=R()<.5?1:-1;y+=R()<.7?1:0;if(R()<.3)g.fillRect(x+1,y,1,1)}}
 // 그을음 자국 + (잿빛) 불씨
 for(let n=0;n<34;n++){const i=R()*N,j=R()*N,r=8+R()*16;const gr=g.createRadialGradient(i,j,0,i,j,r);gr.addColorStop(0,'rgba(10,8,8,.55)');gr.addColorStop(.7,'rgba(16,12,10,.25)');gr.addColorStop(1,'rgba(16,12,10,0)');g.fillStyle=gr;g.fillRect(i-r,j-r*.7,r*2,r*1.4);
  if(T.deco==='embers'||R()<.3)for(let e=0;e<4;e++){g.fillStyle=e%2?'#ff9a3a':'#ffd36b';g.fillRect((i+(R()-.5)*r)|0,(j+(R()-.5)*r*.6)|0,1,1)}}
 // 웅덩이(빛 반사)
 if(T.deco!=='embers')for(let n=0;n<18;n++){const i=R()*N,j=R()*N;if(zone(i,j)==='p')continue;const w=8+R()*12;g.fillStyle=T.deco==='snow'?'rgba(190,226,255,.55)':T.deco==='bones'?'rgba(90,10,18,.55)':'rgba(40,70,96,.6)';g.beginPath();g.ellipse(i,j,w,w*.42,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect((i-w*.4)|0,(j-1)|0,(w*.5)|0,1)}
 // 테마 장식
 if(T.deco==='embers')for(let n=0;n<90;n++){let x=R()*N|0,y=R()*N|0;if(zone(x,y)==='p'&&R()<.6)continue;const steps=6+R()*12;for(let s=0;s<steps;s++){g.fillStyle=s%3?'#ff6a1c':'#ffc35a';g.fillRect(x,y,1,1);x+=R()<.5?1:-1;y+=R()<.6?1:-1}}
 if(T.deco==='snow')for(let n=0;n<140;n++){const i=R()*N,j=R()*N,w=6+R()*16;g.fillStyle='rgba(236,248,255,.7)';g.beginPath();g.ellipse(i,j,w,w*.45,0,0,Math.PI*2);g.fill();g.fillStyle='#ffffff';g.fillRect((i-w*.3)|0,(j-1)|0,(w*.4)|0,1)}
 if(T.deco==='crystals')for(let n=0;n<120;n++){const i=R()*N,j=R()*N;if(zone(i,j)==='p'&&R()<.7)continue;stamp(S.crystal[(R()*2)|0],i,j)}
 if(T.deco==='bones')for(let n=0;n<110;n++){const i=R()*N,j=R()*N;if(zone(i,j)==='p'&&R()<.6)continue;stamp(R()<.25?S.skull:S.bone,i,j);if(R()<.3){g.fillStyle='rgba(110,14,20,.45)';g.beginPath();g.ellipse(i+4,j+2,6,2.4,0,0,Math.PI*2);g.fill()}}
 // 화로 받침(불꽃은 매 프레임 따로)
 for(const [x,y] of R11_BRAZ){const i=C+x/k,j=C+y/k;g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(i,j+2,9,3.5,0,0,Math.PI*2);g.fill();
  g.fillStyle='#2a2630';g.fillRect((i-6)|0,(j-10)|0,12,11);g.fillStyle='#5a5462';g.fillRect((i-5)|0,(j-10)|0,10,2);g.fillStyle='#45404e';g.fillRect((i-4)|0,(j-8)|0,8,7);g.fillStyle='#8a7a5a';g.fillRect((i-7)|0,(j-12)|0,14,2)}
}
// 화로 불꽃(화면에 보이는 것만, 작은 도트 불꽃 3단 깜빡임)
r11Hooks.world.push(()=>{
 if(!m||(mode!=='play'&&mode!=='pause'))return;const T=R11_THEMES[R11_LAND_STATE.theme<0?0:R11_LAND_STATE.theme],v=r11View();
 // 필살기 중이거나 효과가 많을 땐 불빛 번짐(lighter 합성, 그리기 비용 큼)은 쉬고 도트 불꽃만
 const heavy=(m.fx&&m.fx.length>40)||r11Seq.length>0;
 c.save();
 for(const [x0,y0] of R11_BRAZ){const x=O9+x0,y=O9+y0-20;if(x<v.x0-60||x>v.x1+60||y<v.y0-80||y>v.y1+80)continue;
  const f=Math.sin(clock*9+x0*.01)*.5+.5,h=16+8*f,fl=Math.sin(clock*13+y0)*1.5;if(!heavy){c.globalCompositeOperation='lighter';glow(x,y-8,40+10*f,T.hex||(T.hex='#'+T.light.map(v=>v.toString(16).padStart(2,'0')).join('')),.42)}
  c.globalCompositeOperation='source-over';rect(x-6,y-h*.5,12,h*.5,'#c8361a');rect(x-4+fl*.5,y-h*.82,8,h*.46,'#ff7a22');rect(x-2+fl,y-h,4,h*.42,'#ffc24a');rect(x-1+fl,y-h*.7,2,h*.3,'#fff1b0')}
 c.restore()
});
// 장이 바뀌면 바닥을 다시 굽기(수성 준비 화면에서 일어남)
r11Hooks.pre.push(()=>{
 if(typeof land==='undefined'||!land)return;const th=r11Th();
 if(th!==R11_LAND_STATE.theme)try{r11BakeLand(th)}catch(z){R11_LAND_STATE.theme=th;console.warn('r11 land',z)}
});
