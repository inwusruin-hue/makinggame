// ---- H16 B 각성 날개: 서리=빙룡 날개(얼음 막·고드름 끝), 별부름이=피닉스 날개(금빛→불꽃 깃털), 바람결=실피드 날개(에메랄드 요정 날개)
// 1도트 그림을 한 번 굽고, 날갯짓은 회전·가로 배율로만(매 프레임 비용 거의 없음). 날개 둘레엔 미리 구운 오라.
const R11_WING={W:40,H:36,rx:3,ry:24};
const R11_WCOL=['#8ff3ff','#ffb35c','#8dffb8'];
const r11WingC=[];
function r11WingPaint(r){
 const {W,H}=R11_WING;
 if(r===0)return r11Raster(W,H,a=>{
  const bone=r11Grad('#f4ffff','#4fa8dc',2,30),memb=r11Radial('#a9ecff','#1f5f9e',6,22,34);
  a.poly([3,24,18,4,38,2,37,8,36,14,33,19,30,24,25,26,20,30,12,30,6,28],memb);
  a.erase((x,y)=>(x-33.5)**2+(y-23.5)**2<9||(x-25.5)**2+(y-29.5)**2<10||(x-14)**2+(y-33)**2<18);
  a.poly([7,24,18,8,28,7,22,15,12,24],r11Grad('#d9f8ff','#6cc8f0',6,26));
  for(const [x,y] of [[38,2],[36,14],[30,24],[20,30]])a.seg(18,4,x,y,2.2,bone);
  a.seg(3,24,18,4,3.4,bone);
  a.poly([38,1,40,0,39,4],'#ffffff',1);a.poly([36,13,39,15,35,16],'#ffffff',1);a.poly([30,23,32,27,28,26],'#ffffff',1);
  a.circ(18,4,2.1,'#ffffff',1);a.dot(11,20,'#ffffff',1);a.dot(26,10,'#ffffff',1);a.dot(31,15,'#e8ffff',1)
 },{light:.25,shade:.2,line:'#0b2740'});
 if(r===1)return r11Raster(W,H,a=>{
  // 날개 뼈대(위 가장자리)에서 아래로 늘어진 깃털: 바깥쪽일수록 길게, 끝은 붉은 불꽃
  const fea=r11Radial('#fff4b8','#e8300f',6,14,36);
  a.seg(3,24,20,6,3,'#ffd36b');a.seg(20,6,37,3,2.4,'#ffe08a');
  for(let i=0;i<7;i++){const u=i/6,bx=6+u*30,by=22-u*17,len=10+u*13,t=1.15-u*.75,cx=bx+cos(t)*len*.5,cy=by+sin(t)*len*.5;a.ell(cx,cy,len*.5,2.7,fea,t)}
  for(let i=0;i<5;i++){const u=i/4,bx=6+u*24,by=21-u*13,len=7+u*5,t=1.2-u*.6,cx=bx+cos(t)*len*.5,cy=by+sin(t)*len*.5;a.ell(cx,cy,len*.5,2.2,r11Radial('#fffbe0','#ffa53a',8,14,18),t)}
  a.ell(9,20,7,4.5,'#ffd36b',-.6);a.ell(8,20,4,2.6,'#fff1b0',-.6);
  for(let i=0;i<7;i++){const u=i/6,bx=6+u*30,by=22-u*17,len=10+u*13,t=1.15-u*.75;a.star(bx+cos(t)*len*1.02,by+sin(t)*len*1.02,2.2,.9,4,t,'#ffe08a',1)}
  a.star(37,3,3,1.1,4,0,'#ffffff',1);a.dot(22,10,'#ffffff',1)
 },{light:.28,shade:.22,line:'#3a1206'});
 return r11Raster(W,H,a=>{
  a.ell(20,12,17,9.5,r11Radial('#e8fff2','#2fbf7a',14,10,20),-.45);
  a.ell(13,27,9,6,r11Radial('#e8fff2','#2fbf7a',10,26,11),.55);
  a.ell(20,12,11,5.5,'#bfffe0',-.45);a.ell(13,26.5,5,3,'#bfffe0',.55);
  a.seg(3,24,30,5,1.2,'#f4fff9');a.seg(3,24,34,13,1.2,'#f4fff9');a.seg(3,24,19,30,1.2,'#f4fff9');
  a.circ(30,8,2.2,'#ffffff',1);a.circ(19,29,1.6,'#ffffff',1);a.dot(24,16,'#ffffff',1);a.dot(12,22,'#e8fff2',1);
  a.star(34,4,2.4,.9,4,0,'#f4fff9',1)
 },{light:.3,shade:.18,line:'#0c3324'})
}
// 황금 날개 염색(7일 출석 보상): 모험 수첩 출석 탭에서 켜고 끔
function r11Dye(){try{const M=r11Meta();return !!(M.unl.dye&&M.dye)}catch(z){return false}}
function r11WingArt(r,gold=false){
 const key=r+(gold?'g':'');if(r11WingC[key])return r11WingC[key];
 let art=r11WingPaint(r);const {W,H}=R11_WING,k=4,pad=8,g=off((W+pad*2)*k,(H+pad*2)*k),gc=g.getContext('2d');
 if(gold){const a2=off(W,H),ac=a2.getContext('2d');ac.drawImage(art,0,0);ac.globalCompositeOperation='source-atop';
  const gr=ac.createLinearGradient(0,0,W,H);gr.addColorStop(0,'rgba(255,248,200,.62)');gr.addColorStop(.5,'rgba(255,206,74,.58)');gr.addColorStop(1,'rgba(196,120,20,.6)');
  ac.fillStyle=gr;ac.fillRect(0,0,W,H);art=a2}
 // 오라: 날개 실루엣을 직업 색으로 칠해 흐리게(한 번만)
 const t=off(W,H),tc=t.getContext('2d');tc.drawImage(art,0,0);tc.globalCompositeOperation='source-in';tc.fillStyle=gold?'#ffd36b':R11_WCOL[r];tc.fillRect(0,0,W,H);
 gc.imageSmoothingEnabled=true;try{gc.filter='blur('+(3*k)+'px)'}catch(z){}
 gc.drawImage(t,pad*k,pad*k,W*k,H*k);gc.drawImage(t,pad*k,pad*k,W*k,H*k);
 return r11WingC[key]={art,aura:g,pad}
}
// 0=몸 뒤, 1=몸 앞(뒷모습일 때)
function r11Wings(front){
 if(!m||!p.berserk||(mode!=='play'&&mode!=='pause'))return;
 const back=[3,4,5].includes(p.compass&7);if(!!front!==back)return;
 const w=r11WingArt(role,r11Dye()),{W,H,rx,ry}=R11_WING,fr=party[role]&&party[role][0],FH=(fr?fr.ay:210)/1.2;
 const open=Math.min(1,(m.t-(r11.wingT0||0))/12),flap=Math.sin(clock*(role===2?11:7)),S=2.7*(.35+.65*open),bx=p.x,by=p.y-FH*.58;
 c.save();
 for(const s of [-1,1]){
  c.save();c.translate(bx+s*9,by);c.scale(s,1);c.rotate(-.12+(role===2?.16:.24)*flap*open);c.scale(.88+.12*flap,1);
  c.globalCompositeOperation='lighter';c.globalAlpha=.55+.25*Math.sin(clock*4);
  c.drawImage(w.aura,(-rx-w.pad)*S,(-ry-w.pad)*S,(W+w.pad*2)*S,(H+w.pad*2)*S);
  c.globalCompositeOperation='source-over';c.globalAlpha=role===2?.86:.95;c.imageSmoothingEnabled=false;
  c.drawImage(w.art,-rx*S,-ry*S,W*S,H*S);
  c.restore()
 }
 // 날개에서 흩날리는 빛 조각(얼음 결정·불꽃 깃털·바람 반짝이)
 c.globalCompositeOperation='lighter';const col=r11Dye()?'#ffd36b':R11_WCOL[role];
 for(let i=0;i<8;i++){const u=((clock*.6+i*.137)%1),s=i%2?1:-1,x=bx+s*(20+60*((i*37)%11)/11)*(1+u*.3),y=by-30+u*90+Math.sin(clock*3+i)*6;
  c.globalAlpha=(1-u)*.85;if(role===1)rect(x-2,y-2,4,4,i%3?'#ffd36b':'#ff6a1c');else gem(x,y,role?3:3.5,i%3?col:'#ffffff')}
 c.restore()
}
// 각성 켜는 순간: 날개가 펼쳐지며 깃털·결정 폭발
r11Hooks.tick.push(()=>{
 if(mode!=='play')return;const on=!!p.berserk;
 if(on&&!r11.wasB){r11.wingT0=m.t;r11Stat('awaken',1);const col=R11_WCOL[role];fx('ring',{x:p.x,y:p.y-60},18,col,150);fx('burst',{x:p.x,y:p.y-80},18,col,120);r11Sfx('ult',.55);r11Sfx(role===0?'ice':role===1?'fire':'wind',.7);r11Shake(5);
  alert9(r11AwakeName(role)+'  ·  날개 펼침',70)}
 r11.wasB=on
});
// R10.8 drakeArt108에서 서리 각성의 붉은 박쥐 날개·보라 후광만 빼고 그대로 둠(빙룡 날개가 대신)
function drakeArt108(){
 if(m.respawn)return;
 const b=m.drake108;
 if(b){glow(p.x,p.y-63,43+4*(m.t-b.start),'#fa146d',.84);embers87(1,p.x,p.y-43,92,(m.t-b.start)/16,11)}
 const s=m.slash108;
 if(s&&m.t-s.t<18){
  c.save();c.translate(s.x,s.y-60);c.rotate(-.86);c.globalAlpha=1-(m.t-s.t)/18;
  c.drawImage(art106[3].flash,-280,-64,560,128);c.scale(1,-1);glow(0,0,302,'#ff1d82',.89,.11);glow(0,0,191,'#c055ff',1,.24);c.restore()
 }
}
