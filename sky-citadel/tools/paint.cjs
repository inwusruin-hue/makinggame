// Offline art source. node tools/paint.cjs (with @napi-rs/canvas and sharp).
// Only the baked PNGs are needed by Godot.
const {createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp')
let c,g,seed=1216
function start(w,h){c=createCanvas(w,h);g=c.getContext('2d');g.lineJoin='round'}
function bake(name,colors=256){return sharp(c.toBuffer('image/png')).png({palette:true,colours:colors,dither:0.12,effort:8}).toFile('art/'+name+'.png')}
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const pi=Math.PI, tau=2*pi
function space(x,y,sx,sy,f){g.save();g.translate(x,y);g.scale(sx,sy);f();g.restore()}
function fade(a,f){g.save();g.globalAlpha*=a;f();g.restore()}
function style(fill,stroke,w){if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}}
function P(a,f,s,w=1){g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();style(f,s,w)}
function R(x,y,w,h,f,s,t=1){g.beginPath();g.rect(x,y,w,h);style(f,s,t)}
function L(a,s,w=1){g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));style(null,s,w)}
function E(x,y,w,h,f,s,t=1){g.beginPath();g.ellipse(x,y,w,h,0,0,tau);style(f,s,t)}
function grad(y,h,...cols){let v=g.createLinearGradient(0,y,0,y+h);cols.forEach((a,i)=>v.addColorStop(i/(cols.length-1),a));return v}
function glow(x,y,r,cols){let v=g.createRadialGradient(x,y,0,x,y,r);cols.forEach((a,i)=>v.addColorStop(i/(cols.length-1),a));E(x,y,r,r,v)}
const gold='#ce8f3e',ink='#364568',ivory='#fff7d6'
function cloud(x,y,s){space(x,y,s,s,()=>{
 for(let i=0;i<9;i++){let r=20+rnd()*47,u=(i-4)*30
 E(u,y*0.003+12,r*1.6,r*.72,'#93cde9');E(u,3,r*1.54,r*.7,'#dcf5fa');E(u-8,0,r*1.44,r*.68,'#fffcf1')}
})}
function isle(x,y,w,h){space(x,y,w/110,h/90,()=>{
 P([[-54,0],[-38,38],[-20,52],[-9,84],[1,53],[18,61],[28,32],[49,24],[54,0]],'#6285a1')
 P([[-54,0],[-26,6],[-9,84],[-20,52],[-38,38]],'#95b1bb')
 P([[9,3],[18,61],[28,32],[49,24],[54,0]],'#407197')
 E(0,-1,55,13,'#70aaa0'); E(-4,-4,50,10,'#b0da9d')
 for(let i=0;i<6;i++){let a=rnd()*78-40;E(a,-11,9,11+rnd()*16,'#649f91')}
 R(-29,4,6,110,grad(4,110,'#e4fff5','#76dce9','#dafaff00'))
})}
function flag(x,y,s,red=false){space(x,y,s,s,()=>{
 R(-2,-58,4,58,ink);R(-1,-58,1,58,'#ffda71')
 P([[0,-66],[4,-59],[0,-53],[-4,-59]],'#ffdf82',gold)
 P([[1,-54],[19,-52],[35,-56],[27,-43],[36,-36],[18,-33],[1,-36]],red?'#cc3552':'#2965b2',ink)
 L([[1,-52],[18,-50],[34,-54]],'#ffda83',2);P([[10,-49],[15,-44],[10,-39],[5,-44]],ivory)
})}
function spire(x,y,w,h,red=false){space(x,y,w/68,h/133,()=>{
 const wall=red?'#655063':'#93a5bf',light=red?'#bb796d':'#fff3ce'
 R(-27,-96,54,96,wall,ink,2);R(-26,-96,32,94,light);R(-23,-93,5,91,red?'#db9369':'#fffcec')
 for(let z=0;z<6;z++){L([[-26,-z*14],[24,-z*14]],'#40578040');R(12+(z%2)*9,-z*14-12,7,8,'#38436c30')}
 for(let a of [-15,0,15]){P([[a-4,-45],[a-4,-63],[a,-69],[a+4,-63],[a+4,-45]],ink,gold,1.5);R(a-2,-61,2,12,'#84ddec')}
 for(let z of [-92,-40,-10]){R(-30,z,60,6,wall,ink,1);R(-30,z,40,4,light);R(-30,z,60,1,gold)}
 R(-32,-95,64,12,light,ink,2)
 for(let z=-29;z<=26;z+=9)R(z,-91,5,7,wall)
 P([[-37,-94],[-21,-111],[0,-161],[21,-111],[37,-94],[0,-88]],red?'#782145':'#294576',ink,2)
 P([[-36,-95],[-20,-111],[0,-161],[1,-89]],red?'#df4656':'#297db6')
 P([[-34,-96],[-20,-111],[0,-161],[-14,-108]],red?'#ff8959':'#76d5ec')
 for(let k of [0,1,2])L([[-33+k*8,-96-k*11],[0,-91-k*12],[32-k*8,-96-k*11]],red?'#ffa358':'#6ca8d9',1.6)
 L([[-38,-95],[0,-89],[38,-95]],'#ffce68',4)
 R(-1,-173,3,25,gold);E(0,-160,4,4,'#ffe183',gold)
})}
function palace(x,y,s){space(x,y,s,s,()=>{
 E(0,-5,112,26,'#34365242')
 spire(-48,-72,49,107);spire(47,-62,51,102)
 spire(0,-49,82,154);flag(0,-239,.86,true)
 R(-67,-95,134,89,'#9baac1',ink,3);R(-67,-94,89,87,'#ffedc1')
 for(let i=-6;i<=6;i++){R(i*10-5,-104,8,16,ivory,'#7c7d99',1);R(i*10-5,-105,9,3,'#ffcf6b')}
 for(let k of [-85,-73,-13])R(-68,k,136,5,'#d4af67',ink,1)
 for(let i of [-1,1]){spire(71*i,0,58,103);flag(71*i,-126,.62,true)}
 E(0,-4,37,11,'#6b7294');R(-31,-11,62,7,ivory,ink)
 for(let j=0;j<3;j++){let w=30-j*5;P([[-w,-10],[-w,-51],[0,-79+j*7],[w,-51],[w,-10]],[ink,'#f5c05a','#244571'][j])}
 for(let i=-16;i<18;i+=7)R(i,-44,3,33,'#49628b')
 P([[0,-82],[14,-67],[0,-52],[-14,-67]],'#274e84','#fac85f',3)
 P([[0,-77],[5,-67],[0,-57],[-5,-67]],'#86ffff')
 for(let j=0;j<3;j++)R(-31-j*4,-7+j*5,62+j*8,5,ivory,'#9391a0')
})}
function bush(x,y,r){space(x,y,r,r,()=>{
 E(0,1,1.4,.55,'#4f71819a')
 for(let i=0;i<9;i++){let a=rnd()*1.8-1,b=rnd()*.8,k=.22+rnd()*.46
 E(a,b,k,k,'#268577');E(a-.1,b-.18,k*.92,k*.8,'#64b55d');E(a-.19,b-.36,k*.67,k*.48,'#b5dc61')}
 for(let i=0;i<8;i++)E(rnd()*2.2-1.2,rnd()-.35,.13,.13,['#fff8db','#ffc372','#ff8377'][i%3])
})}
function edge(u,v){return [[-u*.63,-v],[u*.63,-v],[u,-v*.48],[u,v*.48],[u*.63,v],[-u*.63,v],[-u,v*.48],[-u,-v*.48]]}
function floor(){
 space(630,365,1,1,()=>{
 let oct=edge(476,244)
 for(let j=122;j>=0;j-=4){
 P(oct.map(([x,y])=>[x,y+j]),j>60?'#556485':j>51?'#95a9b8':j>27?'#818ca9':j>21?'#af8750':j>15?'#f9d484':'#bab0a3',ink,1)}
 for(let j=-280;j<300;j+=42){
 R(j,280,27,84,'#485e83','#31476a');R(j+4,280,6,80,'#6d8ba7')
 P([[j-7,256],[j+32,256],[j+27,285],[j+18,294],[j,292],[j-6,275]],'#8594ad',ink,2)
 R(j-5,256,13,24,'#b6bec3')}
 for(let x of [-342,-245,220,323]){
 let y=Math.abs(x)>300?216:242
 R(x,y,35,150,grad(y,150,'#45cbcc','#67dcf5','#defaff30'))
 for(let j=0;j<12;j++){let u=x+rnd()*34;L([[u,y],[u,y+60+rnd()*80]],'#ffffff88',1+rnd()*2)}}
 for(let i=0;i<8;i++){
 let a=i*pi/4,cs=Math.cos(a),sn=Math.sin(a)
 space(0,0,1,.56,()=>{g.rotate(a)
 R(390,-56,310,130,'#576980',ink,3);R(390,-60,310,120,'#a29480',ink,2)
 for(let j=400;j<702;j+=26){R(j,-48,25,96,'#e4d0aa','#b19873',1.2);R(j,-48,3,92,ivory)
 for(let d of [-1,1]){R(j,d*52-7,24,15,'#ffe8bc',ink,1);if(j%52===36)R(j,d*52-7,18,12,'#bf9156')}}
 for(let d of [-1,1])R(395,d*37,305,3,'#d3a35c')
 })}
 P(oct,'#fae5b8','#fff6d9',5);P(edge(466,237),'#69a880','#ba8848',3);P(edge(450,222),'#397e84','#d3cf83',3);P(edge(444,218),'#e4be78',ivory,4)
 g.save();P(edge(436,213),null);g.clip()
 R(-490,-250,980,500,'#c2ac91')
 for(let i=-18;i<19;i++)for(let j=-18;j<19;j++){let x=(i-j)*45,y=(i+j)*23
 let col=['#f0e1c5','#eadaac','#f6e7c9','#eedfbe','#f4e6ca','#f4e1ba'][Math.floor(rnd()*6)]
 P([[x-44,y],[x,y-22.5],[x+44,y],[x,y+22.5]],col)
 L([[x-43,y],[x,y-22],[x+44,y]],'#fff3d8',2)
 if(rnd()<.25)P([[x-6,y],[x,y-3],[x+6,y],[x,y+3]],'#ddc594')
 for(let n=0;n<3;n++)R(x+rnd()*37-18,y+rnd()*14-7,rnd()*4+1,2,'#b6986e35')}
 for(let i=0;i<8;i++)space(0,0,1,.56,()=>{g.rotate(pi*i/4)
 R(144,-2,410,4,'#b58b4e60');R(146,-6,410,2,'#fff6db')
 for(let u=178;u<475;u+=70)P([[u-11,0],[u,-8],[u+11,0],[u,8]],'#b48b4f','#fff5d1',2)})
 g.restore()
 space(0,0,1,.56,()=>{
 for(let [r,f,st,w] of [[165,'#efd7a4','#bb935c',3],[157,'#669f9e','#fff4d1',4],[143,'#fae9c3','#ce963b',3],[125,'#e9d5b0','#ffefc5',4],[119,'#f4e0bb','#d3ab6a',2]])E(0,0,r,r,f,st,w)
 for(let i=0;i<32;i++){g.rotate(tau/32)
 P([[144,0],[150,-4],[156,0],[150,4]],ivory)
 if(i%4===0)P([[19,0],[58,-16],[i%8===0?125:105,0],[58,16]],'#d7ae63','#b39359',2)
 if(i%4===0)P([[26,0],[58,-14],[i%8===0?122:102,0]],'#fff0c0')}
 E(0,0,49,49,'#4f9999',gold,5);E(0,0,39,39,'#8eddd0',ivory,4)
 P([[-26,0],[0,-35],[26,0],[0,35]],ivory,gold,3)})
 for(let s of [-1,1])for(let d of [-1,1]){
 for(let i=0;i<4;i++){let x=s*(93+36*i),y=d*230;R(x-15,y-10,31,19,ivory,'#998974');bush(x,y-10,14)}
 for(let i=0;i<4;i++){let x=s*(393+i*23),y=d*(170-i*17);bush(x,y-9,15)}
 for(let x of [s*69,s*229,s*411]){let y=d*(Math.abs(x)>350?151:230)
 R(x-12,y-22,24,27,'#b0b5ba',ink);R(x-12,y-20,11,25,'#fff0c6');R(x-15,y-24,30,8,ivory,gold,2)
 E(x,y-28,8,10,'#ffd273',gold,2)
 if(Math.abs(x)>200)flag(x,y-33,.83,true)}
 }
 })
}
function map(){
 start(1280,720);R(0,0,1280,720,grad(0,720,'#489bd6','#84dafa','#dbf6f0','#6db6e5'))
 for(let i=0;i<32;i++){let x=rnd()*1500-90,y=rnd()*680;fade(.41+rnd()*.44,()=>cloud(x,y,rnd()*.8+.4))}
 for(let a of [[90,144,127,143],[969,75,77,83],[1220,192,140,133],[65,488,97,107],[1180,572,172,187]])isle(...a)
 fade(.68,()=>{palace(67,139,.37);palace(1231,188,.39)})
 for(let i=0;i<6;i++)fade(.73,()=>cloud(i*275,110+rnd()*35,.45))
 for(let i=0;i<4;i++)fade(.7,()=>cloud(i*402,665+rnd()*42,.86))
 floor()
 palace(286,381,1.08)
 for(let a of [[192,386,26],[212,389,15],[356,394,20],[224,396,15],[338,396,13]])bush(...a)
 for(let i=0;i<40;i++){let x=rnd()*1280,y=rnd()*700;if(x>150&&x<1110&&y>110&&y<645)continue;L([[x-4,y],[x+4,y]],'#fffce0',1);L([[x,y-6],[x,y+6]],'#fffce0',1)}
 return bake('aerie')
}
function tower(){
 start(160,208)
 space(80,192,1,1,()=>{
 E(0,0,76,14,'#3c293559')
 R(-47,-120,94,119,'#462c47',ink,3)
 for(let j=0;j<8;j++)for(let k=0;k<4;k++)R(-46+23*k,-119+j*14,22,13,['#805669','#6e4d62','#5e415d','#4d3954'][k],ink)
 for(let h of [-96,-23,-6])R(-55,h,110,9,'#b55447','#382236',3)
 for(let s of [-1,1])spire(44*s,0,47,93,true)
 R(-57,-137,114,39,'#672a44','#301b3c',4)
 for(let h of [-136,-102])R(-59,h,118,6,'#e1873b','#321932',2)
 for(let i=-2;i<=2;i++){R(i*24-10,-152,20,21,'#7d3c4d','#412038',3);R(i*24-10,-153,20,6,'#d97442')}
 flag(0,-152,.81,true)
 P([[-23,-125],[23,-125],[21,-59],[0,-36],[-22,-59]],'#be2c41','#ffc455',3)
 P([[-15,-88],[0,-109],[15,-88],[0,-64]],'#ffb53c',ink,2)
 P([[-7,-88],[0,-100],[7,-88],[0,-75]],'#fffdc2')
 glow(0,-89,37,['#ffefaa85','#ff951100'])
 })
 return bake('bastion')
}
function orb(){
 start(160,160)
 glow(80,80,80,['#ffd390ff','#ff9a31ef','#ff4b00ab','#ff330000'])
 for(let i=0;i<32;i++){let a=rnd()*tau
 space(80,80,1,1,()=>{g.rotate(a);P([[30,-13],[44,0],[40+rnd()*24,17],[38,11],[29,9]],i%2?'#f64108':'#ff9707')})}
 E(80,80,44,44,'#ffb614','#b42a0b',3)
 glow(80,80,44,['#ffffef','#fff992','#ffc226','#ff5811'])
 space(80,80,1,1,()=>{for(let i=0;i<7;i++){g.rotate(tau/7);P([[23,-13],[36,-14],[42,6],[34,-3],[24,8]],i%2?'#ffffac':'#ff7e02')}
 P([[-32,0],[-8,-8],[1,-34],[7,-8],[36,0],[8,8],[1,32],[-8,9]],'#ffffeb')})
 return bake('sun')
}
Promise.all([map(),tower(),orb()]).catch(e=>{console.error(e);process.exitCode=1})
