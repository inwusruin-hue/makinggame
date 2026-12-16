// Render original repeating woodland, dusk key art and elemental sprites.
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas')
let c,g,seed=37;function start(w,h){c=createCanvas(w,h);g=c.getContext('2d')}
function out(k){fs.writeFileSync('art/'+k+'.png',c.toBuffer('image/png'))}
const r=(a=1)=>a*((seed=seed*16807%2147483647)/2147483647),{sin,cos,PI,sqrt,abs}=Math
function poly(col,...pts){g.fillStyle=col;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()}
function dot(x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)}
function egg(x,y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()}
function light(x,y,s,col){let grad=g.createRadialGradient(x,y,0,x,y,s);col.forEach((k,i)=>grad.addColorStop(i/(col.length-1),k));egg(x,y,s,s,grad)}
function pick(arr){return arr[Math.floor(r(arr.length))]}
function pine(x,y,h,col){
 dot(x,y-h,h*.035,h,col)
 for(let i=0;i<18;i++){
  let q=i/18,w=h*(q*.22+.012),yy=y-h+q*h*.77
  for(let s of [-1,1]){let w1=w*s*(.7+r(.6));poly(col,x,yy-h*.12,x+w1*.58,yy-h*.02,x+w1,yy+h*.028,x+w1*.67,yy+h*.017,x+w1*.83,yy+h*.05,x+w1*.43,yy+h*.04,x+w1*.52,yy+h*.068,x,yy+h*.038)}
 }
}
start(800,450)
let sky=g.createLinearGradient(0,0,0,450)
;['#182247','#a64062','#ff925e','#febc75','#414867','#102239'].forEach((v,i)=>sky.addColorStop(i/5,v));dot(0,0,800,450,sky)
light(573,157,225,['#ffe598','#ffbd5440','#ffad3900'])
egg(573,159,86,86,'#fff5c9')
for(let i=0;i<77;i++){let x=r(800),y=40+r(175);egg(x,y,r(94),r(2.7),pick(['#ffac7870','#ffe9ba66','#eb626544']))}
for(let j=0;j<5;j++){
 let col=['#ce6062','#934664','#563653','#2b2b4c','#16233c'][j]
 for(let i=0;i<820;i+=2){
  let y=188+j*32+25*cos(i*.032+j*2)+14*sin(i*.012-j)+6*sin(i*.079)+r(5)+48*cos((i-545)*.011)
  dot(i,y,3,450,col);if(r()<.54&&j>0)pine(i,y+9,8+r(7*j),col)
 }
 if(j>0)light(535,285+j*20,205,['#ffba7966','#fe965700'])
}
for(let i=0;i<36;i++){let x=r(370);pine(x,456,220+r(322),'#0d1c30')}
for(let x of [755,816,728,689,450,376,395])pine(x,445,110+abs(x-569)*.67+r(140),'#0b1d2e')
for(let i=0;i<260;i++){let x=r(820),y=330+sin(x*.023)*37+cos(x*.034)*20+r(120);if(x<400||x>630)egg(x,y,r(40),r(30),'#091727')}
for(let i=0;i<36;i++){let x=r(800),y=375+r(80);pine(x,y+74,50+r(90),'#081421')}
poly('#081421',400,450,445,362,512,333,593,325,644,334,720,384,800,402,800,450)
for(let i=0;i<45;i++){let x=447+r(210),y=327+abs(x-575)*.28+r(9);poly('#101629',x,y,x+r(52),y-7,x+30,y+23,x-6,y+23);dot(x,y-1,5+r(16),1,'#f2946d')}
let fade=g.createLinearGradient(0,0,580,0);fade.addColorStop(0,'#050f22f5');fade.addColorStop(.55,'#08162bc9');fade.addColorStop(1,'#10142500');dot(0,0,800,450,fade)
for(let i=0;i<285;i++){let x=r(800),y=r(450);dot(x,y,r(2)+.5,1,pick(['#ffd887','#ff5e2977','#f1665699']))}
for(let i=0;i<14;i++){let x=480+r(240),y=43+r(87),d=2+r(4);poly('#29253c',x-d,y-2,x,y,x+d,y-1,x,y+1.2)}
out('dusk')
start(768,512)
const cols=['#144150','#194c57','#21585b','#29645f','#317360','#418269','#51916d','#619f71','#80ab74','#97b87e']
for(let x=0;x<768;x+=2)for(let y=0;y<512;y+=2){
 let u=x*PI/384,v=y*PI/256
 let k=5.1+1.3*cos(2*u-v)+sin(u+2*v)+.72*sin(5*u+6*v)+.45*cos(11*u-9*v)+.68*sin(4*u-2*v)+r(.5)
 dot(x,y,2,2,cols[Math.max(0,Math.min(9,Math.floor(k)))])
}
for(let i=0;i<20100;i++){
 let x=r(768),y=r(512),col=pick(['#042f4439','#c2ed9b36','#19405239','#e0fa8e25'])
 dot(x,y,1+~~r(5),1+~~r(2),col)
 if(r()<.22){dot(x+1,y-2,1,2,col);dot(x+3,y-1,1,2,col)}
}
for(let x=0;x<768;x+=23){
 let y=272+108*sin(x*PI/384)
 for(let i=-1;i<=1;i++){
  if(r()<.27)continue
  let u=x+r(9),v=y+i*16+r(13),w=8+r(10),h=4+r(4)
  poly('#1c384b6a',u-w,v,u-4,v-h,u+w,v-2,u+w-3,v+h,u-2,v+h+3,u-w,v+3)
  poly('#98ad9a73',u-w,v-3,u-4,v-h-2,u+w,v-5,u+w-3,v+h-3,u-2,v+h,u-w,v)
  dot(u-5,v-h-1,8,1,'#f4e7a76b')
 }
}
for(let i=0;i<65;i++){
 let x=18+r(728),y=12+r(477)
 for(let j=0;j<22;j++){let u=x+r(19),v=y+r(12);dot(u,v,2,3,'#175052aa');dot(u,v-1,2,2,pick(['#add669','#d5d084','#f4985f','#fff29e']))}
}
for(let [x,y] of [[90,78],[129,419],[685,408],[534,67],[648,148],[48,278],[361,468],[269,120]]){
 egg(x,y,42,15,'#19314077')
 for(let i=0;i<120;i++){
  let a=r(6.29),d=r(39),X=x+d*cos(a),Y=y+d*sin(a)*.41-r(22),w=3+r(9)
  egg(X,Y,w,w*.53,'#183548')
  egg(X,Y-3,w,w*.51,pick(['#476469','#2a6063','#428565','#697c79']))
  dot(X-3,Y-6,4,2,'#9aba7a')
 }
 for(let i=0;i<10;i++){let a=r(6.29),d=r(39);dot(x+d*cos(a),y+d*sin(a)*.41-r(28),3,2,'#ffd992')}
}
for(let i=0;i<700;i++)dot(r(768),r(512),1+r(2),1,pick(['#f9a75788','#d3523b88']))
out('moss')
for(let j=0;j<3;j++){
 start(160,80)
 let sets=[['#ff2610','#ff6d11','#ffbe13','#ffff98'],['#1259ff','#13acd9','#65ffea','#f0ffff'],['#9b14f9','#e229cb','#ff86d5','#ffefce']]
 let p=sets[j]
 light(116,40,43,[p[1],p[0]+'cc',p[0]+'00'])
 for(let k=0;k<4;k++){
  for(let i=0;i<14;i++){
   let Y=40+(r(2)-1)*(26-k*5),L=r(107-23*k),h=1+r(7)
   poly(p[k],124,Y-h,85,Y-h+r(5),9+24*k+L*.6,Y+(Y-40)*.24,74+k*8,Y+h,119,Y+h+4)
  }
  egg(113,40,27-k*4,26-k*5,p[k])
  for(let i=0;i<5;i++){let a=r(6.28);egg(110+cos(a)*(23-k*4),40+sin(a)*(21-k*4),5+r(6),3+r(4),p[k])}
 }
 egg(115,39,14,11,'#fffef4')
 poly('white',135,40,75,42,115,37,117,15,120,37,148,39,119,42,115,61,114,41)
 for(let i=0;i<38;i++){let y=5+r(70);dot(r(100),y,1+r(5),1+r(2),pick(p))}
 out('bolt'+j)
 start(144,144)
 light(72,72,72,[p[2],p[1]+'aa',p[0]+'00'])
 for(let i=0;i<40;i++){let a=r(6.28),w=1+r(5),d=32+r(41)
 g.save();g.translate(72,72);g.rotate(a);poly(pick(p),9,-w,23,w*.44,d,-w*1.9,34,w*1.1,12,w);g.restore()}
 for(let i=0;i<4;i++){
  for(let k=0;k<16;k++){
   let a=k*.393,d=(31-i*7)*(.72+r(.5)),w=5+r(12)
   egg(72+d*cos(a),72+d*sin(a),w,w*.96,p[i])
  }
 }
 egg(72,72,21,21,'#ffffed')
 out('hit'+j)
}
start(100,100);light(50,50,49,['#f9fffd','#89f5ff99','#00d6ff00'])
poly('#cffff4',50,6,54,45,86,50,54,54,50,93,46,54,12,50,46,45);out('shard')
