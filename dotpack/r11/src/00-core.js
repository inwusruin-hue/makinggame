// R11 공통: 상태, 색, 도트 아이콘 굽기(손그림 대신 도형 → 1도트 단위 래스터 + 외곽선 + 빛·그늘), 빛 테두리, 골드 표시
const r11={slimHUD:true,ico:new Map(),rgb:new Map(),t0:0};
function r11Rgb(h){
 let v=r11.rgb.get(h);if(v)return v;
 let s=h.slice(1);if(s.length===3)s=s.replace(/./g,x=>x+x);
 v=[parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16)];r11.rgb.set(h,v);return v
}
function r11Hex(a){return '#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function r11Mix(a,b,t){const x=r11Rgb(a),y=r11Rgb(b);return r11Hex([x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t])}
// 세로 그라데이션 색 함수: 위 a → 아래 b (y0~y1)
function r11Grad(a,b,y0,y1){return (x,y)=>r11Mix(a,b,Math.max(0,Math.min(1,(y-y0)/Math.max(1,y1-y0))))}
function r11Radial(a,b,cx,cy,r){return (x,y)=>r11Mix(a,b,Math.max(0,Math.min(1,Math.hypot(x+.5-cx,y+.5-cy)/r)))}

// 작은 격자(N×M)에 도형을 1도트로 찍고, 외곽선·윗왼쪽 빛·아랫오른쪽 그늘을 자동으로 넣는다.
function r11Raster(W,H,paint,o={}){
 const R=new Float32Array(W*H*3),A=new Uint8Array(W*H),G=new Uint8Array(W*H);
 const put=(x,y,col,glow)=>{
  x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const v=typeof col==='function'?col(x,y):col;if(!v)return;
  const k=r11Rgb(v),i=y*W+x;R[i*3]=k[0];R[i*3+1]=k[1];R[i*3+2]=k[2];A[i]=1;G[i]=glow?1:0
 };
 const cover=(x0,y0,x1,y1,test,col,glow)=>{
  for(let y=Math.max(0,Math.floor(y0));y<=Math.min(H-1,Math.ceil(y1));y++)for(let x=Math.max(0,Math.floor(x0));x<=Math.min(W-1,Math.ceil(x1));x++)if(test(x+.5,y+.5))put(x,y,col,glow)
 };
 const inPoly=(p,x,y)=>{let s=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const yi=p[i+1],yj=p[j+1];if((yi>y)!==(yj>y)&&x<(p[j]-p[i])*(y-yi)/(yj-yi)+p[i])s=!s}return s};
 const api={W,H,
  poly(p,col,glow){let a=1e9,b=1e9,c2=-1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);c2=Math.max(c2,p[i]);b=Math.min(b,p[i+1]);d=Math.max(d,p[i+1])}cover(a,b,c2,d,(x,y)=>inPoly(p,x,y),col,glow)},
  circ(cx,cy,r,col,glow){cover(cx-r,cy-r,cx+r,cy+r,(x,y)=>(x-cx)**2+(y-cy)**2<=r*r,col,glow)},
  ell(cx,cy,rx,ry,col,rot=0,glow){const cs=Math.cos(rot),sn=Math.sin(rot),m2=Math.max(rx,ry);cover(cx-m2,cy-m2,cx+m2,cy+m2,(x,y)=>{const dx=x-cx,dy=y-cy,u=dx*cs+dy*sn,v=-dx*sn+dy*cs;return (u/rx)**2+(v/ry)**2<=1},col,glow)},
  ring(cx,cy,r1,r2,col,glow,a0=-9,a1=9){cover(cx-r2,cy-r2,cx+r2,cy+r2,(x,y)=>{const d=(x-cx)**2+(y-cy)**2;if(d>r2*r2||d<r1*r1)return false;if(a0<-8)return true;let t=Math.atan2(y-cy,x-cx);if(t<a0)t+=Math.PI*2;return t>=a0&&t<=a1},col,glow)},
  seg(x1,y1,x2,y2,w,col,glow){const dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy||1,r=w/2;cover(Math.min(x1,x2)-r,Math.min(y1,y2)-r,Math.max(x1,x2)+r,Math.max(y1,y2)+r,(x,y)=>{const t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/L));return (x-x1-t*dx)**2+(y-y1-t*dy)**2<=r*r},col,glow)},
  rect(x,y,w,h,col,glow){cover(x,y,x+w,y+h,(px,py)=>px>=x&&px<x+w&&py>=y&&py<y+h,col,glow)},
  star(cx,cy,r1,r2,n,rot,col,glow){const p=[];for(let i=0;i<n*2;i++){const r=i%2?r2:r1,t=rot+i*Math.PI/n;p.push(cx+r*Math.cos(t),cy+r*Math.sin(t))}api.poly(p,col,glow)},
  dot(x,y,col,glow){put(x,y,col,glow)},
  erase(test){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(test(x+.5,y+.5))A[y*W+x]=0},
  px:put
 };
 paint(api);
 const line=r11Rgb(o.line||'#090b14'),lit=o.light??.3,sh=o.shade??.26,out=new Uint8ClampedArray(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,q=i*4;
  if(A[i]){
   let r=R[i*3],g=R[i*3+1],b=R[i*3+2];
   if(!G[i]){
    const up=y>0&&A[i-W],lf=x>0&&A[i-1],dn=y<H-1&&A[i+W],rt=x<W-1&&A[i+1];
    if(!up||!lf){r+=(255-r)*lit;g+=(255-g)*lit;b+=(255-b)*lit}
    else if(!dn||!rt){r*=1-sh;g*=1-sh;b*=1-sh}
   }
   out[q]=r;out[q+1]=g;out[q+2]=b;out[q+3]=255
  }else if(o.line!==false){
   let n=0;if(x>0&&A[i-1])n++;if(x<W-1&&A[i+1])n++;if(y>0&&A[i-W])n++;if(y<H-1&&A[i+W])n++;
   if(n){out[q]=line[0];out[q+1]=line[1];out[q+2]=line[2];out[q+3]=255}
  }
 }
 const cv=off(W,H);cv.getContext('2d').putImageData(new ImageData(out,W,H),0,0);return cv
}
// 이름별 아이콘 캐시. 정의는 R11_ICONS[name]=(api)=>{...} 로 등록, 격자 크기는 R11_ICON_N[name]||20
const R11_ICONS={},R11_ICON_N={},R11_CANVAS={};
function r11IcoArt(name){
 let a=r11.ico.get(name);if(a!==undefined)return a;
 const f=R11_ICONS[name];a=null;
 if(R11_CANVAS[name])try{a=R11_CANVAS[name]()}catch(e){console.warn('r11 icon',name,e)}
 else if(f)try{const N=R11_ICON_N[name]||20;a=r11Raster(N,N,f)}catch(e){console.warn('r11 icon',name,e)}
 r11.ico.set(name,a);return a
}
// 논리 좌표(x,y)를 중심으로 size 크기로 그린다(도트 그대로 확대)
function r11Ico(name,x,y,size=20,alpha=1){
 const a=r11IcoArt(name);if(!a)return false;
 const s=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
 if(alpha<1){const g=c.globalAlpha;c.globalAlpha=g*alpha;c.drawImage(a,round(x-size/2),round(y-size/2),size,size);c.globalAlpha=g}
 else c.drawImage(a,round(x-size/2),round(y-size/2),size,size);
 c.imageSmoothingEnabled=s;return true
}
// 아이콘 + 글자 (라벨 앞 아이콘 규칙)
function r11Label(icon,s,x,y,size,color=ivory,align='left',f=font,b=700,outline=4){
 const k=Math.round(size*1.25);
 if(align==='left'){r11Ico(icon,x+k/2,y,k);txt(s,x+k+5,y,size,color,'left',f,b,outline)}
 else if(align==='right'){c.font=b+' '+size+'px '+f;const w=c.measureText(s).width;txt(s,x,y,size,color,'right',f,b,outline);r11Ico(icon,x-w-5-k/2,y,k)}
 else{c.font=b+' '+size+'px '+f;const w=c.measureText(s).width,L=x-(w+k+5)/2;r11Ico(icon,L+k/2,y,k);txt(s,L+k+5,y,size,color,'left',f,b,outline)}
}

// ---- H5 '폭풍 장화' 식 빛 테두리: 청록 빛 테두리 + 테두리를 도는 다이아 불빛 2개
function r11Perim(x,y,w,h,u){u=((u%1)+1)%1;const L=2*(w+h);let d=u*L;if(d<w)return{x:x+d,y};d-=w;if(d<h)return{x:x+w,y:y+d};d-=h;if(d<w)return{x:x+w-d,y:y+h};d-=w;return{x,y:y+h-d}}
function r11Glow(x,y,w,h,col='#7ef9ff',label=''){
 const t=clock,L=2*(w+h),u=(t*95)/L;
 c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';
 c.strokeStyle=col+'38';c.lineWidth=8;c.strokeRect(x-2,y-2,w+4,h+4);
 c.strokeStyle=col+'70';c.lineWidth=3.4;c.strokeRect(x-2,y-2,w+4,h+4);
 c.setLineDash([Math.min(60,L*.12),Math.min(64,L*.13)]);c.lineDashOffset=-t*95;c.strokeStyle=col;c.lineWidth=2.4;c.strokeRect(x-2,y-2,w+4,h+4);c.setLineDash([]);
 for(const k of [0,.5]){const q=r11Perim(x-2,y-2,w+4,h+4,u+k);glow(q.x,q.y,15,col,.9);gem(q.x,q.y,6,'#f2ffff');gem(q.x,q.y,3.2,col)}
 c.restore();
 if(label)txt(label,x+w/2,y-10,10,col,'center',font,900,2)
}

// ---- H36 골드: 진한 금색 글자 + 또렷한 금화
R11_ICON_N.coin=12;
R11_ICONS.coin=a=>{
 a.circ(6,6,5.6,r11Grad('#fff3a0','#c27a14',1,11));a.ring(6,6,3.6,4.7,'#b36a12');a.circ(6,6,3.4,r11Grad('#ffe680','#e0a024',3,9));
 a.rect(5,3.6,2,4.8,'#9a560e');a.rect(4,4.6,4,1,'#9a560e');a.rect(4,6.6,4,1,'#9a560e');a.dot(3,3,'#ffffff',1);a.dot(4,2,'#fffbe0',1)
};
const R11_GOLD='#ffd54a';
let r11GoldTiles=new Map();
function r11GoldTile(s,size){
 const key=s+'|'+size;let g=r11GoldTiles.get(key);if(g)return g;
 const sc=1.2,style='900 '+size*sc+'px '+font,tmp=off(1,1).getContext('2d');tmp.font=style;
 const w=Math.ceil(tmp.measureText(s).width),pad=6;g=off(w+pad*2,Math.ceil(size*1.6)+pad*2);
 const d=g.getContext('2d');d.font=style;d.textAlign='center';d.textBaseline='middle';d.lineJoin='round';
 d.strokeStyle='#1a0d02';d.lineWidth=4.2*sc;d.strokeText(s,g.width/2,g.height/2);
 const gr=d.createLinearGradient(0,g.height/2-size*.55*sc,0,g.height/2+size*.55*sc);gr.addColorStop(0,'#fffbe0');gr.addColorStop(.38,'#ffe073');gr.addColorStop(.62,'#f2b52c');gr.addColorStop(1,'#b86d10');
 d.fillStyle=gr;d.fillText(s,g.width/2,g.height/2);g.adv=w;
 if(r11GoldTiles.size>300)r11GoldTiles.clear();r11GoldTiles.set(key,g);return g
}
// 금화 + 금색 숫자(+ '골드'). align: left/center/right 기준은 전체 묶음
function r11Gold(v,x,y,size=18,align='left',word=true){
 const s=(typeof v==='number'?v.toLocaleString('ko-KR'):v)+(word?' 골드':''),g=r11GoldTile(s,size),k=round(size*1.15),gap=4;
 const tr=c.getTransform(),sx=Math.hypot(tr.a,tr.b)||1,w=g.adv/1.2+k+gap;
 let L=align==='left'?x:align==='right'?x-w:x-w/2;
 r11Ico('coin',L+k/2,y,k);
 c.drawImage(g,round(L+k+gap-6/1.2),round(y-g.height/2/1.2),g.width/1.2,g.height/1.2);
 return w
}
function coin102(x,y){r11Ico('coin',x,y,15)}
