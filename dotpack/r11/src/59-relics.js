// ---- H37 유물 아이콘 12종 다시 그리기(40×40 도트, 카드에서 정확히 2배) + 카드 글자 잘림 고침
// 장난감 같던 16×16 아이콘 → 외곽선·빛·그늘이 있는 어두운 판타지 도트. 참고 아이템 도트(무기·신발·반지)의 분위기만 따르고 새로 그림
function r11Rot(pts,ang,cx,cy){const c2=Math.cos(ang),s2=Math.sin(ang),o=[];for(let i=0;i<pts.length;i+=2)o.push(cx+pts[i]*c2-pts[i+1]*s2,cy+pts[i]*s2+pts[i+1]*c2);return o}
const R11_RELIC_ART=[
 a=>{ // 0 피의 성배
  const G=r11Grad('#fff0a8','#9a5a16',6,34);
  a.poly([8,11,32,11,30,20,25,25,15,25,10,20],G);a.ell(20,11,12,3.6,'#ffe08a');a.ell(20,11,10,2.6,r11Grad('#ff5a6a','#7a0614',9,14));a.dot(16,10,'#ffd0d4',1);
  a.rect(18,25,4,6,G);a.ell(20,28,3.6,1.5,'#ffd36b');a.poly([11,36,29,36,26,31,14,31],G);a.rect(12,35,16,1,'#7a4a10');
  a.circ(14.5,17,1.6,'#ff2a3a',1);a.circ(25.5,17,1.6,'#ff2a3a',1);a.star(20,19,2.4,1,4,0,'#8fe8ff',1);
  a.seg(30,13,31,20,1.5,'#b0101e');a.dot(31,22,'#d81a2a');a.dot(30,24,'#8a0a14')
 },
 a=>{ // 1 처형자의 대검
  const ang=-Math.PI/4,P=pts=>r11Rot(pts,ang,20,21);
  a.poly(P([-6,-4.2,17,-4.2,19,-2,19,2,17,4.2,-6,4.2]),r11Grad('#f4f8fc','#4e5866',4,34));
  a.seg(...P([-5,0]),...P([15,0]),1.2,'#2e3440');a.seg(...P([-5,-3.4]),...P([17,-3.4]),1,'#ffffff');
  for(const t of [-1,4,9])a.dot(...P([t,0]).map(Math.round),'#ff3030',1);
  a.seg(...P([-7,-8]),...P([-7,8]),3.2,r11Grad('#e0b860','#6a4218',8,32));a.circ(...P([-7,0]),2.2,'#c8202a',1);
  a.seg(...P([-8,0]),...P([-16,0]),2.8,'#4a2a1a');for(const t of [-10,-13])a.seg(...P([t,-1.6]),...P([t,1.6]),1,'#2a160c');
  a.circ(...P([-17.5,0]),2.3,'#d4a84a')
 },
 a=>{ // 2 폭풍 장화(두 짝)
  const L=r11Grad('#5a86c4','#1a2a4c',4,36),L2=r11Grad('#3a5a8c','#121c34',4,36);
  a.poly([19,4,29,4,29,21,34,24,36,29,36,32,19,32,19,21],L2);a.rect(19,31,17,2,'#0c1220');a.rect(19,4,10,3,'#7ab0e8');
  a.poly([9,9,20,9,20,25,26,27,28,32,28,35,8,35,8,25],L);a.rect(8,34,20,2,'#0a0f1c');a.rect(9,9,11,3,'#a8d8ff');
  a.rect(9,18,11,2,'#dfe6ee');a.rect(13,17,3,4,'#f4f8fc');a.dot(14,18,'#3a4a5a');
  a.poly([8,12,3,10,1,14,4,15,2,18,6,18,8,16],r11Grad('#ffffff','#8fd0ff',10,18));
  a.poly([16,21,13,26,15,26,12,31,18,24,16,24,18,21],'#ffe45c',1);a.star(30,8,2.2,.8,4,0,'#bfe8ff',1)
 },
 a=>{ // 3 황금 왕관
  const G=r11Grad('#fff2a0','#a8661c',6,32);
  a.poly([7,24,6,11,12,18,15,9,20,15,25,9,28,18,34,11,33,24],G);a.rect(7,22,26,8,G);a.rect(8,21,24,1,'#8a5410');
  for(const [x,y] of [[6,10],[15,8],[25,8],[34,10]])a.circ(x,y,1.6,'#ffe9a0');a.circ(20,13,2,'#ff3a4a',1);
  a.circ(13,26,2,'#e8303a',1);a.star(20,26,2.6,1.2,4,0,'#58c8ff',1);a.circ(27,26,2,'#e8303a',1);
  a.rect(6,30,28,4,'#f2ece0');for(const x of [9,14,19,24,29])a.rect(x,31,1,2,'#1a1a22')
 },
 a=>{ // 4 가시 방패
  for(const [x,y,t] of [[12,5,-1.57],[20,5,-1.57],[28,5,-1.57],[33,9,0],[33,16,0],[7,9,3.14],[7,16,3.14],[27,27,.86],[13,27,2.28],[20,35,1.57]])a.poly(r11Rot([-1,-2.2,5,0,-1,2.2],t,x,y),r11Grad('#f0f2f6','#7a808c',0,40))
  a.poly([7,5,33,5,33,19,20,35,7,19],r11Grad('#8a8e98','#3a3e48',5,35));a.poly([10,8,30,8,30,18,20,31,10,18],r11Grad('#7a2424','#3a0c10',8,31));
  a.circ(20,17,4.6,'#c8ccd4');a.circ(20,17,2.6,'#6a7078');a.dot(19,16,'#ffffff',1);
  for(const [x0,y0,x1,y1] of [[11,10,18,15],[29,10,22,15],[12,22,18,20],[28,22,22,20]]){a.seg(x0,y0,x1,y1,1.3,'#4a8a3a');a.dot((x0+x1)/2,(y0+y1)/2-1,'#9ad070')}
 },
 a=>{ // 5 석공의 망치(+ 다듬은 돌)
  a.rect(23,28,13,8,r11Grad('#a8a296','#5e5a52',28,36));a.rect(23,31,13,1,'#3a3832');a.rect(29,28,1,3,'#3a3832');a.rect(26,32,1,4,'#3a3832');
  const ang=-.88,P=pts=>r11Rot(pts,ang,18,20);
  a.seg(...P([-16,0]),...P([8,0]),3.2,r11Grad('#b8844a','#5a3a1a',6,36));for(const t of [-14,-11.5,-9])a.seg(...P([t,-1.8]),...P([t,1.8]),1.2,'#2e1c10');
  a.poly(P([6,-10,13,-10,13,9,8,10,6,8]),r11Grad('#e8ecf2','#545a64',2,22));a.poly(P([13,-10,15,-8,15,8,13,9]),'#3e444e');a.seg(...P([6.5,-9]),...P([6.5,8]),1,'#ffffff');
  a.dot(33,25,'#cfc8b8');a.dot(35,23,'#cfc8b8');a.dot(31,22,'#b0a898')
 },
 a=>{ // 6 시간의 반지
  a.ell(20,27,12,8,r11Grad('#fff0a0','#9a5a16',19,35));a.erase((x,y)=>((x-20)/8)**2+((y-27.5)/4.2)**2<1);
  a.rect(13,4,14,2,'#e8b84a');a.rect(13,18,14,2,'#e8b84a');a.rect(13,4,1,16,'#a8761e');a.rect(26,4,1,16,'#a8761e');
  a.poly([15,6,25,6,20,12],r11Grad('#cff4ff','#2a78c8',6,12));a.poly([15,18,25,18,20,12],r11Grad('#8fd8ff','#1a4a90',12,18));
  a.rect(18,15,4,3,'#ffe08a');a.dot(20,13,'#ffe08a',1);a.dot(17,7,'#ffffff',1);a.star(32,10,2.4,.9,4,0,'#ffffff',1)
 },
 a=>{ // 7 용살자의 창
  const ang=-Math.PI/4,P=pts=>r11Rot(pts,ang,19,21);
  a.seg(...P([-21,0]),...P([8,0]),2.4,r11Grad('#9a6a3a','#4a2a14',4,38));a.circ(...P([-21.5,0]),1.8,'#c8a050');
  a.poly(P([7,-5,10,-2.4,22,0,10,2.4,7,5,8,0]),r11Grad('#f4f8fc','#5a6472',2,24));a.seg(...P([9,0]),...P([20,0]),1,'#2e3440');
  for(const t of [12,15,18])a.dot(...P([t,-1.9]).map(Math.round),'#ffffff');
  a.seg(...P([6,-6]),...P([6,6]),2.2,'#c8a050');a.circ(...P([6,0]),1.5,'#e83a2a',1);
  for(const d of [-1,0,1])a.seg(...P([5,d*1.2]),...P([1,d*1.2+3]),1,'#d82a2a')
 },
 a=>{ // 8 불사조의 심장
  for(const s of [-1,1])for(let i=0;i<4;i++){const t=-Math.PI/2+s*(.62+i*.36),L=12-i*.9,x0=20+s*9,y0=15,cx=x0+Math.cos(t)*L*.6,cy=y0+Math.sin(t)*L*.6;
   a.ell(cx,cy,L*.55,1.9,r11Grad('#fff0a0','#d8401a',4,22),t);a.dot(Math.round(x0+Math.cos(t)*L*1.12),Math.round(y0+Math.sin(t)*L*1.12),'#ffe08a',1)}
  const H=r11Radial('#fff6b0','#a8140a',18,16,15);a.circ(15,15,6.2,H);a.circ(25,15,6.2,H);a.poly([8.5,17,31.5,17,20,32],H);
  a.poly([14,8,16,2,18,7],'#ffb347',1);a.poly([19,6,21,0,23,6],'#ffe08a',1);a.poly([22,7,25,2,26,8],'#ffb347',1);
  a.ell(14,13,2,1.4,'#ffffff',-.5,1);a.dot(20,22,'#fff6c8',1);a.dot(24,19,'#ffd36b',1)
 },
 a=>{ // 9 번개 부적(누런 종이 + 붉은 인장 + 번개)
  a.rect(11,3,18,33,r11Grad('#f6e4a0','#c8a050',3,36));a.rect(11,3,18,1,'#fff6d0');a.rect(11,35,18,1,'#8a6a30');
  a.rect(13,6,14,1,'#b81a22');a.rect(13,33,14,1,'#b81a22');
  for(const [x0,y0,x1,y1] of [[15,9,25,9],[20,9,20,14],[15,13,25,13],[16,27,24,27],[20,27,20,31],[16,31,24,31]])a.seg(x0,y0,x1,y1,1.3,'#c8202a');
  a.poly([22,13,15,22,19,22,14,30,26,19,21,19,25,13],'#fff27a',1);a.seg(16,21,24,20,.8,'#ffffff',1);
  a.rect(18,0,4,4,'#d8302a');a.dot(19,1,'#ff8a7a')
 },
 a=>{ // 10 광전사의 투구
  for(const s of [-1,1])a.poly([20+s*9,14,20+s*15,11,20+s*18,3,20+s*16,1,20+s*14,7,20+s*9,10],r11Grad('#f4ead8','#8a7a5a',1,14));
  a.ell(20,17,11,11,r11Grad('#c8ccd6','#4a505c',6,28));a.rect(9,17,22,13,r11Grad('#a8acb6','#3e444e',17,30));
  a.rect(11,20,18,3,'#140608');a.rect(19,17,2,11,'#d8dce4');a.dot(14,21,'#ff3030',1);a.dot(15,21,'#ff7a5a',1);a.dot(25,21,'#ff3030',1);a.dot(24,21,'#ff7a5a',1);
  for(const x of [11,15,25,29])a.dot(x,27,'#ffffff');a.seg(12,10,16,8,1,'#ffffff');a.seg(27,25,30,28,1,'#2a2e36')
 },
 a=>{ // 11 사신의 낫
  a.seg(28,38,14,5,2.6,r11Grad('#5a4668','#221a2c',5,38));for(const t of [.72,.8])a.seg(28-14*t-1.5,38-33*t,28-14*t+1.5,38-33*t,1.2,'#a08ab8');
  a.ring(28,17,9,14,r11Grad('#eef0f8','#6a6e86',3,30),0,Math.PI*1.02,Math.PI*1.72);
  a.ring(28,17,9,10.2,'#c88cff',1,Math.PI*1.05,Math.PI*1.7);
  a.circ(15,6,2.6,'#e8e2d4');a.dot(14,6,'#1a1222');a.dot(16,6,'#1a1222');a.dot(15,8,'#5a4a6a')
 }
];
function r11RelicIcons(){
 const out=[];for(let i=0;i<12;i++){try{out.push(r11Raster(40,40,R11_RELIC_ART[i],{light:.26,shade:.24,line:'#07090f'}))}catch(z){out.push(relicIcons104[i])}}
 return out
}
// R10 이 아이콘을 만든 뒤에 한 번 바꿔 끼움(배열이 새로 만들어지면 다시)
r11Hooks.pre.push(()=>{
 if(typeof relicIcons104==='undefined'||!relicIcons104.length||relicIcons104.r11)return;
 const n=r11RelicIcons();for(let i=0;i<n.length;i++)relicIcons104[i]=n[i];relicIcons104.r11=1
});
// 글자를 칸 너비에 맞춤: 넘치면 '·' 에서 두 줄로, 그래도 넘치면 글씨를 줄임
function r11FitTxt(s,x,y,size,color,maxW,b=700,f=font,al='left'){
 c.save();const wOf=(t,z)=>{c.font=b+' '+z+'px '+f;return c.measureText(t).width};
 let z=size;if(wOf(s,z)<=maxW){c.restore();txt(s,x,y,z,color,al,f,b);return}
 const parts=s.split(/\s+·\s+/);
 if(parts.length>1){const mid=Math.ceil(parts.length/2),a=parts.slice(0,mid).join('  ·  '),b2=parts.slice(mid).join('  ·  ');
  while(z>11&&(wOf(a,z)>maxW||wOf(b2,z)>maxW))z--;c.restore();txt(a,x,y-z*.62,z,color,al,f,b);txt(b2,x,y+z*.62,z,color,al,f,b);return}
 while(z>10&&wOf(s,z)>maxW)z--;c.restore();txt(s,x,y,z,color,al,f,b)
}
function relicCard104(j){
 const id=m.hand[j],x=1084,y=242+j*146,W=428,H=134,sel=m.card===j,r=RARITY104[id],[rn,rc]=RANK104[r];
 const hot=btn(x,y,W,H,()=>{m.card=j;store10();play9('ui',.6,1)});
 c.save();
 if(sel||hot){c.globalAlpha=sel?.85:.45;glow(x+W/2,y+H/2,W*.62,rc,.55,.42);c.globalAlpha=1}
 line(xy(x+12,y,x+W-12,y,x+W,y+12,x+W,y+H-12,x+W-12,y+H,x+12,y+H,x,y+H-12,x,y+12,x+12,y),sel?'#10203a':'#081325',1,true);
 c.lineJoin='round';
 for(const [lw,al] of [[9,.16],[5,.3],[2.2,1]]){c.globalAlpha=al*(sel?1:hot?.85:.6);line(xy(x+12,y,x+W-12,y,x+W,y+12,x+W,y+H-12,x+W-12,y+H,x+12,y+H,x,y+H-12,x,y+12,x+12,y),rc,lw)}
 c.globalAlpha=1;
 if(r===2||sel){const u=(clock*.45+j*.33)%1,per=2*(W+H),d=u*per,px=d<W?x+d:d<W+H?x+W:d<2*W+H?x+W-(d-W-H):x,py=d<W?y:d<W+H?y+(d-W):d<2*W+H?y+H:y+H-(d-2*W-H);glow(px,py,30,rc,.9);gem(px,py,4,ivory)}
 rect(x+14,y+17,100,100,'#050b16');rect(x+14,y+17,100,3,rc);rect(x+14,y+114,100,3,rc);
 glow(x+64,y+67,58,rc,.35);c.imageSmoothingEnabled=false;c.drawImage(relicIcons104[id],x+24,y+27,80,80);
 panel(x+130,y+14,60,24,'#0a1426',rc,6);txt(rn,x+160,y+26,13,rc);
 if(sel)txt('선택',x+W-25,y+26,13,gold);
 r11FitTxt(artifacts[id][0],x+200,y+27,21,sel?gold:ivory,W-200-(sel?52:14),700,serif);
 r11FitTxt(desc104(id,m.loot.rank[id]+1),x+130,y+68,15,ivory,W-130-14);
 r11FitTxt(m.loot.rank[id]?'보유 ×'+m.loot.rank[id]+'   →   ×'+(m.loot.rank[id]+1)+' 강화':'새 유물  ·  '+artifacts[id][1],x+130,y+104,14,m.loot.rank[id]?'#8dffc0':'#9fb4c4',W-130-14);
 c.restore()
}
