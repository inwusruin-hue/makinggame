// ---- H12 기술 아이콘 전면 재작업(3직업 × 11) + HUD·패널 작은 아이콘
// 원소별 배경(진한 빛 그라데이션·테두리) 위에 1도트 외곽선이 있는 문양
const R11_EL={ice:['#06182e','#1c6aa6','#9af4ff'],fire:['#2a0604','#a8301a','#ffb347'],storm:['#140828','#5a32b8','#ffe36b'],void:['#060209','#3d1766','#e0b3ff'],earth:['#1e1006','#7a4e24','#ffd68a'],wind:['#04201a','#16805a','#c4ffd8'],sun:['#241404','#b8781a','#fff1a8'],arcane:['#12082a','#5a32b8','#ffd6ff']};
function r11IconBg(el,gold){
 const P=R11_EL[el],cv=off(26,26),d=cv.getContext('2d');
 const g=d.createRadialGradient(13,11,1,13,13,17);g.addColorStop(0,P[1]);g.addColorStop(.7,P[0]);g.addColorStop(1,'#020308');
 d.fillStyle=g;d.fillRect(1,1,24,24);
 d.globalAlpha=.16;d.fillStyle=P[2];for(let i=-26;i<26;i+=4){d.beginPath();d.moveTo(i,26);d.lineTo(i+26,0);d.lineTo(i+27,0);d.lineTo(i+1,26);d.fill()}d.globalAlpha=1;
 d.fillStyle='#04060c';d.fillRect(0,0,26,1);d.fillRect(0,25,26,1);d.fillRect(0,0,1,26);d.fillRect(25,0,1,26);
 d.fillStyle=gold?'#ffd66b':P[2]+'aa';d.fillRect(1,1,24,1);d.fillRect(1,1,1,24);d.fillStyle=gold?'#9a6a1a':P[1];d.fillRect(1,24,24,1);d.fillRect(24,1,1,24);
 if(gold){d.fillStyle='#fff3c0';d.fillRect(1,1,2,2);d.fillRect(23,1,2,2);d.fillRect(1,23,2,2);d.fillRect(23,23,2,2)}
 return cv
}
function r11Arrow(a,x1,y1,x2,y2,col='#f2fff6',head='#ffffff',fl='#7dffb0'){
 const t=Math.atan2(y2-y1,x2-x1),c2=Math.cos(t),s2=Math.sin(t);
 a.seg(x1,y1,x2-c2*2,y2-s2*2,1.6,col);
 a.poly([x2+c2*2,y2+s2*2,x2-c2*3-s2*2.6,y2-s2*3+c2*2.6,x2-c2*3+s2*2.6,y2-s2*3-c2*2.6],head);
 a.poly([x1,y1,x1-c2*3-s2*2.2,y1-s2*3+c2*2.2,x1+c2*1.5,y1+s2*1.5,x1-c2*3+s2*2.2,y1-s2*3-c2*2.2],fl)
}
const R11_SK=[
 [ // 서리
  ['ice',a=>{a.circ(12,14,10,r11Grad('#ffffff','#5fd0ff',4,24));a.erase((x,y)=>(x-16)**2+(y-10.5)**2<=8.6**2);a.star(20,6,3,1,4,0,'#ffffff',1)}],
  ['ice',a=>{a.seg(6,20,19,7,3,r11Grad('#ffffff','#8fe9ff',6,20));a.seg(5,21,8,18,2,'#6a4a2a');a.seg(6,16,10,20,2,'#d8b050');a.star(19,18,4,1.4,4,.3,'#bff6ff');a.star(8,8,3,1,4,0,'#e9ffff')}],
  ['ice',a=>{for(const [r1,r2] of [[3,5],[7,9],[11,13]])a.ring(6,20,r1,r2,r11Grad('#ffffff','#6fdcff',4,22),0,-1.75,.1);a.star(19,6,3.2,1.2,4,0,'#ffffff',1)}],
  ['ice',a=>{a.star(13,13,11.5,7,8,.2,r11Grad('#e9ffff','#58c8f0',2,24));a.erase((x,y)=>(x-13)**2+(y-13)**2<=5.2**2);a.circ(13,13,3,'#ffffff');a.ring(13,13,4,5,'#2b8fd0')}],
  ['ice',a=>{a.poly([6,5,20,5,22,11,19,22,13,24,7,22,4,11],r11Grad('#dff8ff','#3d9ad8',5,24));a.poly([13,6,15,12,13,21,11,12],'#ffffff',1);a.rect(7,8,3,2,'#bff6ff');a.rect(16,8,3,2,'#bff6ff')}],
  ['ice',a=>{a.rect(5,4,11,7,r11Grad('#c9d6e6','#5a6b80',4,11));a.seg(10,11,13,22,2.6,'#6a4a2a');for(const [x,y] of [[18,16],[21,11],[16,21],[22,19]])a.star(x,y,3,1.1,4,x*.2,'#9af4ff')}],
  ['ice',a=>{a.seg(4,10,16,4,2.2,'#ffffff');a.seg(5,16,20,8,2.2,'#e0fbff');a.seg(7,22,22,14,2.2,'#a9efff');a.star(20,20,2.5,1,4,0,'#ffffff',1)}],
  ['ice',a=>{a.seg(13,3,13,15,3,r11Grad('#ffffff','#9af4ff',3,15));a.seg(9,15,17,15,2,'#d8b050');a.ell(13,21,9,3,'#2b8fd0');a.ell(13,21,6,2,'#bff6ff');for(const x of [4,22])a.seg(13,21,x,18,1,'#e9ffff')}],
  ['ice',a=>{a.seg(4,5,22,21,1.6,'#ffffff',1);a.seg(22,5,4,21,1.6,'#ffffff',1);a.seg(13,2,13,20,4,r11Grad('#ffffff','#5fd0ff',2,20));a.seg(8,19,18,19,2.4,'#ffd66b');a.seg(13,20,13,24,2,'#6a4a2a')},1],
  ['ice',a=>{a.poly([6,5,20,5,20,14,13,23,6,14],r11Grad('#9fb8d8','#35507a',5,23));a.poly([8,7,18,7,18,13,13,20,8,13],r11Grad('#dff8ff','#58a8e0',7,20));a.seg(4,22,22,4,1.6,'#ffffff',1)}],
  ['ice',a=>{a.poly([3,14,10,9,18,8,23,11,19,13,23,15,17,17,10,18],r11Grad('#ffffff','#5fd0ff',8,18));a.poly([10,9,8,4,13,8],'#bff6ff');a.poly([15,8,15,3,18,8],'#bff6ff');a.dot(17,11,'#06182e');a.poly([20,13,24,14,20,15],'#ffffff');a.ring(13,13,10,11.5,'#e9ffff',1,1.2,2.4)},1]
 ],
 [ // 별부름이
  ['fire',a=>{a.poly([13,2,17,8,16,14,19,12,18,20,13,24,8,20,7,12,10,14,9,8],r11Grad('#fff3c4','#ff4a1a',3,24));a.poly([13,9,15,14,13,21,11,14],'#fffbe8',1);a.ell(13,23,8,2,'#ff7a2a')}],
  ['arcane',a=>{a.ring(13,17,6,7.5,'#ffd6ff',1);a.ring(13,17,9.5,10.5,'#c49bff',1);a.star(13,17,6,2.5,6,0,'#e9c8ff');a.circ(13,7,3.5,'#ffffff',1);a.circ(13,7,5,r11Radial('#fff0ff','#a06aff',13,7,5))}],
  ['storm',a=>{a.circ(5,6,2.2,'#ffe36b',1);a.circ(21,10,2.2,'#ffe36b',1);a.circ(9,21,2.2,'#ffe36b',1);a.poly([5,6,14,9,11,11,21,10,13,14,16,15,9,21,11,15,7,14,10,12],r11Grad('#ffffff','#ffd23a',5,21))}],
  ['void',a=>{a.ell(13,14,11,4,r11Grad('#ffe2ff','#9a5cff',10,18),-.25);a.circ(13,13,6,'#05010a',1);a.ring(13,13,6,7,'#f4dcff',1);a.erase((x,y)=>(x-13)**2+(y-13)**2<5.5**2&&y>13&&false)}],
  ['ice',a=>{for(const [x,h] of [[6,14],[13,19],[20,15]])a.poly([x-3,23,x-3,23-h+4,x,23-h,x+3,23-h+4,x+3,23],r11Grad('#ffffff','#3d9ad8',23-h,23));a.rect(3,22,20,2,'#bff6ff')}],
  ['earth',a=>{a.poly([2,15,24,13,24,24,2,24],r11Grad('#a8784a','#4a2e16',13,24));a.poly([12,13,14,18,11,21,13,24,10,24,9,20,11,17],'#ff6a1c',1);a.rect(5,6,4,4,'#8a6a4a');a.rect(17,4,5,5,'#a8865a');a.rect(14,9,3,3,'#6a4a2a')}],
  ['storm',a=>{a.ell(9,6,6,3,'#c8c0e8');a.ell(16,5,6,3.5,'#e8e0ff');a.poly([13,8,17,8,14,14,19,14,10,24,12,16,8,16],r11Grad('#ffffff','#ffd23a',8,24))}],
  ['arcane',a=>{a.ring(13,13,8,10,'#c49bff',0,.3,5.6);a.ring(13,13,4,6,'#ffd6ff',0,2,7.6);a.circ(13,13,2.5,'#ffffff',1);for(const x of [3,6,9])a.dot(x,22-x,'#e9c8ff',1)}],
  ['fire',a=>{a.poly([3,3,8,5,16,13,13,16,5,8],r11Grad('#fff3c4','#ff4a1a',3,16),1);a.circ(17,17,6.5,r11Radial('#fff3c4','#c8361a',15,15,8));a.circ(15,15,2,'#ffffff',1)},1],
  ['arcane',a=>{a.ring(13,16,7,10,'#b89cd8',0,-3.14,0);a.rect(3,16,4,8,'#8a7aa8');a.rect(19,16,4,8,'#8a7aa8');a.circ(8,8,2.4,'#ff8a3a',1);a.circ(13,5,2.4,'#9af4ff',1);a.circ(18,8,2.4,'#ffe36b',1);a.ell(13,17,4,6,'#ffd6ff',0,1)}],
  ['fire',a=>{a.circ(17,15,6,r11Radial('#fff3c4','#d8361a',16,13,7));a.circ(16,13,2,'#ffffff',1);for(const [x,y] of [[3,19],[6,13],[9,9]])a.circ(x,y,1.6,'#ffb347',1);a.ring(9,22,6,7,'#ff7a2a',1,3.4,5.2)},1]
 ],
 [ // 바람결
  ['wind',a=>{a.seg(3,14,22,11,3,'#b6ffcf',1);r11Arrow(a,4,15,23,12,'#ffffff','#ffffff','#7dffb0')}],
  ['wind',a=>{r11Arrow(a,3,12,18,4,'#dff8ff','#ffffff','#5cd8ff');r11Arrow(a,4,18,21,10,'#dff8ff','#ffffff','#5cd8ff');r11Arrow(a,6,24,23,16,'#dff8ff','#ffffff','#5cd8ff')}],
  ['wind',a=>{for(const [x,y,r] of [[7,6,3.2],[17,9,2.6],[11,16,3.4],[20,20,2.4],[5,21,2]]){a.star(x,y,r,r*.42,4,0,'#fff6b0',1);a.seg(x+1,y-1,x+4,y-4,.9,'#c4ffd8',1)}}],
  ['sun',a=>{a.star(13,13,11,6,12,0,r11Grad('#fff1a8','#ff9a2e',2,24));a.circ(13,13,5.5,r11Radial('#ffffff','#ffd23a',13,13,6));r11Arrow(a,3,23,12,14,'#ffffff','#ffffff','#ffb347')}],
  ['ice',a=>{a.poly([3,15,6,10,9,15,12,10,15,15,18,10,21,15,23,15,23,20,3,20],r11Grad('#dfe8f0','#6a7a90',10,20));a.rect(3,19,20,3,'#3d4a5a');a.star(13,7,3,1.1,4,0,'#9af4ff',1)}],
  ['fire',a=>{a.star(17,10,8,3.5,8,.2,r11Grad('#fff3c4','#ff4a1a',2,18));a.circ(17,10,3,'#ffffff',1);r11Arrow(a,3,23,13,13,'#ffffff','#ffffff','#7dffb0')}],
  ['wind',a=>{for(let i=0;i<5;i++){const t=-1.45+i*.32;r11Arrow(a,4,22,4+Math.cos(t)*19,22+Math.sin(t)*19,'#e9fff0','#ffffff','#7dffb0')}}],
  ['wind',a=>{a.ring(15,11,6,7.4,'#ff6a6a');a.seg(15,2,15,7,1,'#ff6a6a');a.seg(15,15,15,20,1,'#ff6a6a');a.seg(6,11,11,11,1,'#ff6a6a');a.seg(19,11,24,11,1,'#ff6a6a');r11Arrow(a,3,23,13,13,'#ffffff','#ffffff','#7dffb0')}],
  ['wind',a=>{a.ell(13,5,10,3,'#e9fff0');a.ell(13,5,7,1.6,'#5cd8ff',0,1);for(const x of [6,11,16,21])r11Arrow(a,x-2,8,x,21,'#ffffff','#fff6b0','#7dffb0')},1],
  ['storm',a=>{a.ring(13,13,8,9.5,'#ff8a8a');a.ell(13,13,6,3.5,'#ffffff');a.circ(13,13,2.4,'#5a0a1a');a.dot(12,12,'#ffffff',1);for(const t of [0,1.57,3.14,4.71])a.seg(13+Math.cos(t)*9,13+Math.sin(t)*9,13+Math.cos(t)*12,13+Math.sin(t)*12,1.4,'#ffd0d0')}],
  ['void',a=>{for(let i=0;i<3;i++)a.ring(14,12,3+i*3.2,4.4+i*3.2,['#ffffff','#d9b8ff','#8a5cff'][i],0,i*1.4,i*1.4+4.2);a.circ(14,12,2.2,'#05010a',1);r11Arrow(a,2,24,11,15,'#e9d8ff','#ffffff','#b98cff')},1]
 ]
];
function r11SkillIcon(r,k){
 const name='sk'+r+'_'+k;
 if(!R11_CANVAS[name])R11_CANVAS[name]=()=>{const [el,paint,gold]=R11_SK[r][k],cv=r11IconBg(el,gold||k===8||k===10),fg=r11Raster(26,26,paint,{light:.32,shade:.22});cv.getContext('2d').drawImage(fg,0,0);return cv};
 return name
}
// 기존 아이콘 배열(icons102)이 쓰이는 곳도 새 아이콘으로
function r11PatchIcons(){
 if(r11.iconsPatched||typeof icons102==='undefined')return;r11.iconsPatched=true;
 for(let r=0;r<3;r++)for(let k=0;k<10;k++)try{const a=r11IcoArt(r11SkillIcon(r,k));if(a&&icons102[r])icons102[r][k]=a}catch{}
}
r11Hooks.pre.push(r11PatchIcons);

// ---- HUD·패널 작은 아이콘(16×16 격자)
R11_ICON_N.pause=16;R11_ICONS.pause=a=>{a.rect(4,3,3,10,'#e9eef8');a.rect(9,3,3,10,'#e9eef8')};
R11_ICON_N.wall=16;R11_ICONS.wall=a=>{a.rect(1,6,14,9,r11Grad('#c8bfae','#6a6050',6,15));for(const x of [1,5,9,13])a.rect(x,3,3,3,'#b8ae9a');a.rect(1,10,14,1,'#5a5040');a.rect(5,6,1,4,'#5a5040');a.rect(10,11,1,4,'#5a5040')};
R11_ICON_N.hammer=16;R11_ICONS.hammer=a=>{a.seg(4,13,10,7,2.2,'#8a5a32');a.poly([7,2,13,2,14,6,12,8,8,5],r11Grad('#e8eef6','#7a8494',2,8))};
R11_ICON_N.up=16;R11_ICONS.up=a=>{a.poly([8,1,14,8,10,8,10,14,6,14,6,8,2,8],r11Grad('#c8ffd8','#2aa860',1,14))};
R11_ICON_N.crest=16;R11_ICONS.crest=a=>{a.poly([2,2,14,2,14,9,8,15,2,9],r11Grad('#5fb8ff','#1d3f8a',2,15));a.poly([8,4,9.5,7.5,13,8,10,10,11,13.5,8,11.5,5,13.5,6,10,3,8,6.5,7.5],'#ffd66b')};
R11_ICON_N.worker=16;R11_ICONS.worker=a=>{a.ell(8,6,5,3,'#ffcc3a');a.rect(3,6,10,2,'#e0a020');a.circ(8,10,3.5,'#f2c8a0');a.rect(5,13,6,3,'#4a6a9a');a.dot(7,10,'#2a1a10',1);a.dot(9,10,'#2a1a10',1)};
R11_ICON_N.heart=16;R11_ICONS.heart=a=>{a.circ(5,6,3.6,'#ff4a5a');a.circ(11,6,3.6,'#ff4a5a');a.poly([1.6,7,14.4,7,8,14],'#e02a3a');a.dot(4,4,'#ffd0d6',1)};
R11_ICON_N.sword=16;R11_ICONS.sword=a=>{a.seg(3,13,12,4,2.2,r11Grad('#ffffff','#9aa8bc',3,13));a.seg(4,9,8,13,1.6,'#d8b050');a.seg(2,14,4,12,1.6,'#6a4a2a')};
R11_ICON_N.skull=16;R11_ICONS.skull=a=>{a.circ(8,7,5.5,'#efe6d6');a.rect(5,11,6,3,'#efe6d6');a.circ(6,7,1.6,'#2a0a0a');a.circ(10,7,1.6,'#2a0a0a');a.rect(6,12,1,2,'#6a5a4a');a.rect(9,12,1,2,'#6a5a4a');a.dot(6,7,'#ff3a3a',1);a.dot(10,7,'#ff3a3a',1)};
R11_ICON_N.flag=16;R11_ICONS.flag=a=>{a.rect(3,2,1.6,13,'#c8a060');a.poly([4.5,2,13,4,10,6,13,8,4.5,8],r11Grad('#ff6a4a','#a82a1a',2,8))};
R11_ICON_N.warn=16;R11_ICONS.warn=a=>{a.poly([8,1,15,14,1,14],r11Grad('#ff5a4a','#b81a1a',1,14));a.rect(7,5,2,5,'#ffffff',1);a.rect(7,11,2,2,'#ffffff',1)};
R11_ICON_N.dragon=16;R11_ICONS.dragon=a=>{a.poly([2,9,6,5,11,4,14,6,12,7,14,9,10,10,6,10],r11Grad('#ffd0a0','#c83a1a',4,10));a.poly([6,5,5,1,8,4],'#ffe0b0');a.poly([9,4,10,1,11,4],'#ffe0b0');a.dot(11,6,'#1a0505');a.poly([4,10,2,14,8,11],'#c83a1a')};
R11_ICON_N.boot=16;R11_ICONS.boot=a=>{a.poly([5,2,10,2,10,10,14,11,14,14,4,14,4,10],r11Grad('#9a7a5a','#4a3020',2,14));a.rect(5,4,5,1,'#c8a060')};
R11_ICON_N.fire=16;R11_ICONS.fire=a=>{a.poly([8,1,11,6,10,9,12,8,12,12,8,15,4,12,4,8,6,9,5,6],r11Grad('#fff3c4','#ff4a1a',1,15))};
R11_ICON_N.ice=16;R11_ICONS.ice=a=>{a.star(8,8,7,2.6,6,0,r11Grad('#ffffff','#5fd0ff',1,15))};
R11_ICON_N.bolt=16;R11_ICONS.bolt=a=>{a.poly([9,1,4,9,8,9,6,15,12,6,8,6,10,1],r11Grad('#ffffff','#ffd23a',1,15))};
R11_ICON_N.chest=16;R11_ICONS.chest=a=>{a.rect(5,0,6,3,'#fff3b0');a.rect(1,4,14,4,r11Grad('#c8803e','#8a4a1c',4,8));a.rect(1,8,14,7,r11Grad('#9a5a26','#5a2c10',8,15));a.rect(1,8,14,1,'#ffd36b');a.rect(1,4,1,11,'#ffd36b');a.rect(14,4,1,11,'#ffd36b');a.rect(6,7,4,4,'#ffd36b');a.rect(7,8,2,2,'#5a3a10');a.rect(4,1,1,1,'#ffe9a0');a.rect(11,1,1,1,'#ffe9a0')};
R11_ICON_N.book=16;R11_ICONS.book=a=>{a.rect(1,4,14,11,r11Grad('#b0582e','#5a2414',4,15));a.rect(2,3,6,11,'#f6ecd2');a.rect(8,3,6,11,'#eadcb8');a.rect(7,3,2,12,'#6a3a1c');for(const[x,y,w]of[[3,5,3],[3,7,4],[3,9,4],[3,11,3],[9,5,4],[9,7,3],[9,9,4]])a.rect(x,y,w,1,'#9c8462');a.rect(11,11,2,5,'#e04848')};
R11_ICON_N.user=16;R11_ICONS.user=a=>{a.circ(8,5,3.4,'#ffd8b0');a.poly([2,15,3,10,8,8,13,10,14,15],r11Grad('#7ab8ff','#2a4a8a',8,15))};
R11_ICON_N.gear=16;R11_ICONS.gear=a=>{a.star(8,8,7,5,8,0,r11Grad('#e8eef6','#7a8494',1,15));a.erase((x,y)=>(x-8)**2+(y-8)**2<6.2);a.ring(8,8,2.5,3.5,'#5a6474')};
R11_ICON_N.clock=16;R11_ICONS.clock=a=>{a.circ(8,8,6.5,'#f4ead0');a.ring(8,8,6,7,'#c8a060');a.seg(8,8,8,4,1.2,'#2a1a10');a.seg(8,8,11,9,1.2,'#2a1a10')};
R11_ICON_N.star=16;R11_ICONS.star=a=>{a.star(8,8.5,7,3,5,-Math.PI/2,r11Grad('#fff6c0','#e0a020',1,15))};
R11_ICON_N.shield=16;R11_ICONS.shield=a=>{a.poly([2,2,14,2,14,8,8,15,2,8],r11Grad('#cfd8e6','#56627a',2,15));a.poly([8,4,12,4,12,8,8,12],'#5fb8ff')};
R11_ICON_N.armor=16;R11_ICONS.armor=a=>{a.poly([3,3,6,2,8,4,10,2,13,3,14,7,12,8,12,14,4,14,4,8,2,7],r11Grad('#dfe8f4','#5a6a84',2,14));a.rect(7.5,5,1,8,'#3a4660')};
R11_ICON_N.potion=16;R11_ICONS.potion=a=>{a.rect(6,1,4,3,'#c8a060');a.circ(8,10,5.4,r11Grad('#c8ffb0','#3aa83a',5,15));a.dot(6,8,'#ffffff',1)};
R11_ICON_N.wing=16;R11_ICONS.wing=a=>{a.poly([2,12,4,6,8,2,14,3,12,6,14,7,11,9,13,10,9,12],r11Grad('#ffffff','#9adfff',2,12))};
R11_ICON_N.trophy=16;R11_ICONS.trophy=a=>{a.poly([4,2,12,2,11,8,8,10,5,8],r11Grad('#fff1a8','#d89a1a',2,10));a.ring(3.5,5,1.5,2.6,'#e0a020',0,1.6,4.7);a.ring(12.5,5,1.5,2.6,'#e0a020',0,-1.6,1.6);a.rect(7,10,2,3,'#c88a1a');a.rect(5,13,6,2,'#8a5a1a')};
R11_ICON_N.gem=16;R11_ICONS.gem=a=>{a.poly([4,3,12,3,15,7,8,15,1,7],r11Grad('#e9d8ff','#7a3cff',3,15));a.poly([4,3,8,7,1,7],'#ffffff',1)};
R11_ICON_N.calendar=16;R11_ICONS.calendar=a=>{a.rect(2,3,12,11,'#f4ead0');a.rect(2,3,12,3,'#d84a3a');for(let i=0;i<3;i++)for(let j=0;j<2;j++)a.rect(4+i*3.5,8+j*3,2,2,'#7a6a5a')};
R11_ICON_N.scroll=16;R11_ICONS.scroll=a=>{a.rect(3,3,10,10,'#f0e2c0');a.circ(3,3,2,'#c8a060');a.circ(13,13,2,'#c8a060');for(const y of [6,8,10])a.rect(5,y,6,1,'#8a6a4a')};
R11_ICON_N.anvil=16;R11_ICONS.anvil=a=>{a.poly([1,4,13,4,15,6,11,8,11,11,13,14,3,14,5,11,5,8,3,6],r11Grad('#aab4c4','#3a4250',4,14))};
R11_ICON_N.portal=16;R11_ICONS.portal=a=>{a.ring(8,8,4,7,r11Grad('#e0b3ff','#6a2acf',1,15));a.circ(8,8,3.4,'#140828')};
R11_ICON_N.lock=16;R11_ICONS.lock=a=>{a.ring(8,6.5,4,2.4,'#aeb7c6');a.rect(3,7,10,8,r11Grad('#ffd86b','#a8781e',7,15));a.rect(7,9,2,4,'#3a2a10',1)};
