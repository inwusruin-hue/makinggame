// Original pixel landscape. Run from starfall with Node and @napi-rs/canvas.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs')
let c=createCanvas(640,360),g=c.getContext('2d'),seed=491
function r(a=1){seed=(1664525*seed+1013904223)>>>0;return a*seed/4294967296}
const pick=a=>a[~~r(a.length)],{sin,cos,sqrt,abs}=Math, pal=s=>s.split(' ').map(x=>'#'+x)
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function oval(x,y,w,h,col){for(let j=-Math.floor(h);j<=h;j++){let l=w*sqrt(1-j*j/(h*h));rect(x-l,y+j,l*2+1,1,col)}}
function poly(a,col){g.fillStyle=col;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
function path(a,w,col){g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
let greens=pal('14374d 174e59 18675d 278568 49a968 8dca61 d5e574'), maple=pal('461e48 7a2341 b12d37 e54232 ff6730 ffad47 ffe18a'), gold=pal('68243b ac3733 dc532b f98a28 ffb734 ffdf68 fff0ab')
function crown(x,y,w,h,p){
 oval(x,y+3,w,.81*h,p[0])
 for(let i=0;i<52;i++){
  let a=r(6.28),d=sqrt(r()),u=x+w*cos(a)*d,v=y+h*sin(a)*d
  let k=Math.min(4,Math.max(1,~~(2.6-(v-y)/h+(u-x)/w*.4+r(1.45)-.6)))
  let s=w*(.06+r(.19))
  oval(u,v,s,s*.59,p[k-1]);oval(u+1,v-s*.22,s*.94,s*.46,p[k])
  for(let j=0;j<9;j++){
   let X=u+r(2*s)-s,Y=v-r(s*.65),C=p[k+1+(r()<.21?1:0)]
   rect(X,Y,1+r(3),1+r(1.5),C);if(r()<.4)rect(X+1,Y-1,1,1,C)
  }
 }
}
function rock(x,y,w,h,moss=true){
 oval(x,y+1,w*1.12,w*.34,'#183b5288')
 let v=y-h
 poly([x-w,y,x-w*.9,v+h*.28,x-w*.54,v,x+w*.55,v-2,x+w,v+h*.3,x+w*.93,y-1,x+w*.3,y+w*.14,x-w*.66,y+w*.09],'#253752')
 poly([x-w*.68,y,x-w*.62,v+2,x+w*.23,v,x+w*.1,y-1],'#476078')
 poly([x+w*.18,y-1,x+w*.3,v,x+w*.65,v+1,x+w*.45,y-2],'#354766')
 for(let j=0;j<w*.38;j++)rect(x-w*.78+r(1.6*w),v+3,1+r(3),r(h*.9),'#13193642')
 let p=moss?pal('194f52 287762 55a966 acd65c'):pal('40546c 68808f 9aa9a5 d2d4ae')
 oval(x,v+2,w*.93,w*.23+1,p[0]);oval(x,v,w*.91,w*.2+1,p[1]);oval(x+2,v-1,w*.83,w*.16+1,p[2])
 for(let i=0;i<w;i++){
  let X=x+r(1.8*w)-w*.9
  rect(X,v-r(w*.2),1+r(4),1,p[3])
  if(moss&&r()<.15)rect(X,v+w*.15,1+r(2),r(h*.47),p[1])
 }
}
function tree(x,y,s,flip,p){
 g.save();g.translate(x,y);g.scale(s*flip,s)
 oval(4,3,41,8,'#18304590')
 for(let a of [[-35,8,-9,-5,1,-27,-7,-49,0,-92],[35,5,2,-7,3,-30,-4,-57,30,-78,53,-104],[-3,-49,-31,-64,-42,-85],[2,-30,25,-43,37,-62,72,-62],[8,-5,2,-16,-8,-36,-8,-60]]){
  for(let i=0;i<a.length-2;i+=2){let pts=a.slice(i,i+4),w=14-i*.91;path(pts,w,'#291f37');path(pts,w*.63,'#673143');path(pts.map((v,k)=>v+(k%2?-2:2)),w*.22,'#aa5440')}
 }
 for(let [u,v,w] of [[64,-63,21],[-48,-77,33],[26,-81,30],[52,-105,29],[-16,-98,45],[16,-119,35],[-40,-51,21]])crown(u,v,w,w*.49,p)
 crown(-22,3,13,6,greens);crown(25,2,16,7,greens);rock(13,7,9,6);crown(-6,7,8,4,greens)
 g.restore()
}
rect(0,0,640,360,'#256e81')
for(let i=0;i<74;i++)rock(i*10,35+r(12),12+r(30),35+r(44))
for(let i=0;i<21;i++)crown(32*i,1+r(12),24,12,greens)
function bank(y){return 92+19*sin(y/39)+9*sin(y/14)+8*cos(y*.16)}
let wpal=pal('154564 165878 166d8c 1a859d 249eb0 38c6c6 7ee5d6 c4ffed')
for(let y=43;y<360;y++)for(let x=0;x<640;x+=3){
 let d=abs(x-bank(y)*.62)
 rect(x,y,3,1,wpal[Math.max(0,Math.min(6,~~(5-d*.06+sin(y*.061)+sin(x*.23+y*.09)*.58+r(.65))))])
}
for(let i=0;i<1650;i++){
 let x=r(640),y=42+r(318)
 rect(x,y,1+r(14),1,r()<.7?'#a6f8ed55':'#0a466b61')
}
function fall(x,y,w,h){
 rect(x,y,w,h,'#86e7ed')
 for(let i=0;i<w;i++){
  rect(x+i,y,1,h,pick(pal('52c0db 95eeff 56d7ea effff9 80dcf4')))
  rect(x+i,y+r(h*.4),1,r(h*.6),'#ffffffa2')
 }
 for(let i=0;i<67;i++){let X=x+r(w+14)-7,Y=y+h+r(8)-5;oval(X,Y,2+r(5),1+r(4),pick(['#d5ffff','#fbffff','#98f4f4']))}
 for(let i=0;i<50;i++)rect(x+r(w+30)-15,y+h+r(19)-16,2,1,'#ffffff')
}
fall(43,-3,51,72);fall(101,-5,11,67);fall(274,0,25,51)
for(let j=0;j<14;j++)rock(-6+r(24),j*27,11+r(20),13+r(23))
for(let y=74;y<365;y+=14)rock(bank(y)+5,y+14,10+r(14),12+r(14))
let rim=x=>63+sin(x/57)*10+cos(x/13)*4
for(let x=106;x<645;x+=9)rock(x,rim(x),17+r(21),13+r(32))
let tones=pal('175360 1a6466 257668 368c6a 4c9f70 60af75 7abf78 94cb7b a5d27b b9d983')
function light(x,y){return Math.min(9,Math.max(0,Math.floor(7.6-((x-338)/148)**2-((y-177)/89)**2+.75*sin(.035*x+y*.047)+.47*cos(.12*y-x*.02)+.3*cos(x*.084+y*.054)+.23*sin(y*.19+x*.09))))}
for(let y=45;y<360;y++)for(let x=bank(y)+r(6);x<640;x+=2){
 if(y>rim(x)-3+r(5))rect(x,y,3,2,tones[light(x,y)])
}
for(let i=0;i<9700;i++){
 let x=75+r(569),y=50+r(312)
 if(x<bank(y)+2||y<rim(x)+3)continue
 let k=light(x,y),col=tones[Math.max(0,Math.min(9,k+(r()<.5?-1:1)))]
 rect(x,y,1+r(6),1+r(1.4),col)
 if(r()<.28){rect(x+1,y-2,1,2,col);rect(x+3,y-1,1,2,col)}
}
for(let i=0;i<43;i++){
 let y=340-i*6.7,x=190+(340-y)*1.04+sin(y/67)*28+r(28)
 if(r()<.45)continue
 g.globalAlpha=.4;rock(x,y,5+r(12),2,false);g.globalAlpha=1
}
for(let x=115;x<650;x+=17){if(x>268&&x<324)continue;let y=rim(x)+4;rock(x,y,12+r(22),10+r(18));if(r()<.6)crown(x,y-15,16,8,greens)}
for(let i=0;i<12;i++){let x=464+5*i,y=73-i*4;rect(x,y,54,4,'#3b5867');rect(x,y,54,2,'#b0bc96');rect(x+7+r(26),y,2,3,'#5f796d')}
for(let i=0;i<74;i++){
 let x=107+r(533),y=80+r(267)
 if(x<bank(y)||((x-340)/227)**2+((y-193)/104)**2<.73)continue
 let a=pick(['#ffe693','#fffad1','#febd87','#e8daff'])
 for(let j=0;j<5;j++){let u=x+r(17),v=y+r(8);rect(u,v,1,3,'#236957');rect(u-1,v-1,3,2,a)}
}
for(let y of [105,192,304]){rock(bank(y),y,17,13);crown(bank(y)+3,y-18,15,8,greens)}
for(let i=0;i<11;i++){let x=618+r(27);rock(x,100+i*25,18+r(19),11+r(19));crown(x-7,77+i*25,22,13,greens)}
for(let i=0;i<23;i++){let x=85+i*26;rock(x,361+r(10),14+r(18),11+r(20));crown(x,351+r(14),25,13,greens)}
tree(164,106,.91,1,maple);tree(574,128,1.18,-1,maple);tree(8,203,.72,1,gold)
tree(638,300,.82,-1,gold)
for(let [x,y,w,p] of [[245,1,41,gold],[391,1,62,maple],[35,10,33,maple],[11,305,54,maple],[58,329,50,maple],[140,357,68,gold],[609,342,66,maple],[525,363,47,maple],[0,350,58,gold]])crown(x,y,w,w*.6,p)
for(let j=0;j<230;j++){
 let x=r(640),y=r(360)
 if(x>215&&x<470&&y>100&&y<262)continue
 rect(x,y,2,1,pick(['#ff8b36','#ffdd6a','#ff5636']))
}
for(let [x,w] of [[275,54],[341,13],[370,43],[429,17],[592,29]]){
 let h=g.createLinearGradient(x,0,x-110,260);h.addColorStop(0,'#fffaad46');h.addColorStop(1,'#fffdcd00')
 poly([x,0,x+w,0,x-132+w,260,x-150,260],h)
}
fs.writeFileSync('art/valley.png',c.toBuffer('image/png'))
