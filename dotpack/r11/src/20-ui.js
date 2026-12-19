// ---- H21 일시정지: '환경 설정 O' 로 통일 + 6칸 기술(Q W E R T F) 안내 / 결과 화면
function decisionUI(){
 c.save();rect(0,0,1600,900,'#020b1cbe');
 if(mode==='pause'){
  panel(356,170,888,540,'#071322fa','#bd975e',18);r11Label('pause','일시정지',800,236,36,ivory,'center',serif,900,4);
  const keys6=r11Slots();
  for(let n=0;n<keys6.length;n++){
   const j=keys6[n],y=296+n*31,open=r11Open(j);
   r11Ico(r11SkillIcon(role,j),452,y,24,open?1:.45);
   txt(r11KeyOf(j)+'   '+r11SkillName(role,j),474,y,17,open?accents[role]:fog,'left');
   txt(open?'Lv '+r11SkillLv(j)+' / 50':'캐릭터 Lv '+r11Unlock(j)+' 해금',760,y,15,open?ivory:fog,'left');
   txt(r11SkillTip(role,j),900,y,14,open?'#a9c3d6':fog,'left')
  }
  const y0=296+keys6.length*31+12;
  txt('F 성벽 옆: 수리 25%    G 네 벽 ×2    B '+r11AwakeName(role)+'    Shift 대시(성벽 넘기)    Y 자동 공격',800,y0,16,gold);
  button(404,y0+34,250,61,'계속   Esc',pause,true);
  button(675,y0+34,250,61,'환경 설정   O',openSettings);
  button(946,y0+34,250,61,'캐릭터 선택',home);
  keysHUD(760)
 }else{
  let t=clock-overAt;panel(389,202,822,495,'#060e1deb','#ac8861',17);
  txt('S I E G E    /    '+pad(m.wave)+' 웨이브',800,278,20,gold);
  txt(m.won?'시즈 수성 성공':'시즈 함락',800,376,round(72+30*max(0,1-t/.4)),m.won?gold:'#C8102E','center',serif,900,6);
  txt('처치  '+m.kills+'    ·    '+m.clears+'개 웨이브 방어',800,446,22,ivory);
  r11Gold('획득 '+m.earned,800,482,22,'center');
  txt('이번 기록은 정산되어 이어갈 수 없습니다',800,556,17,fog);
  if(t>=.8){button(506,596,283,65,'다시 시작   Enter',new10,true);button(811,596,283,65,'타이틀   Esc',home)}
 }c.restore()
}
// ---- H31 치명타 숫자: 크고 반짝이는 다이아몬드 색(#8CF8FF). 필살기 숫자는 금빛으로 구분
let r11Dia=null;
function r11DiaGlyphs(){
 if(r11Dia)return r11Dia;
 const mk=(chs,size,top,mid,bot,edge,glowc)=>Array.from(chs,ch=>{
  const sc=1.2,style='950 '+size*sc+'px '+font,t=off(1,1).getContext('2d');t.font=style;
  const w=Math.ceil(t.measureText(ch).width),pad=10,g=off(w+pad*2,Math.ceil(size*1.5*sc)+pad*2),d=g.getContext('2d');
  d.font=style;d.textAlign='center';d.textBaseline='middle';d.lineJoin='round';
  const cx=g.width/2,cy=g.height/2;
  d.shadowColor=glowc;d.shadowBlur=12;d.strokeStyle=edge;d.lineWidth=6.5*sc;d.strokeText(ch,cx,cy);d.shadowBlur=0;
  const gr=d.createLinearGradient(0,cy-size*.6*sc,0,cy+size*.6*sc);gr.addColorStop(0,top);gr.addColorStop(.45,mid);gr.addColorStop(.55,mid);gr.addColorStop(1,bot);
  d.fillStyle=gr;d.fillText(ch,cx,cy);
  d.globalCompositeOperation='source-atop';d.fillStyle='#ffffff55';d.fillRect(0,0,g.width,cy-size*.12*sc);
  g.advance=w;return g
 });
 r11Dia={crit:mk('0123456789!',44,'#ffffff','#8CF8FF','#3ab8e8','#06223a','#8CF8FF'),ult:mk('0123456789!',40,'#fffbe6','#ffd86b','#ff9a2e','#2a1200','#ffc94a')};
 return r11Dia
}
function impactDigits108(f,x,y){
 const ult=f.r===53,tr=stageMatrix10,l=f.left,age=f.life-l,G=r11DiaGlyphs()[ult?'ult':'crit'],s=f.str;
 const bounce=age<8?1+.42*sin(PI*age/8):1,w=ult?26:29;
 c.save();c.translate(round(x*tr.a+tr.e),round(y*tr.d+tr.f-14*sin(min(1,age*.09)*1.2)));c.scale(bounce,bounce);c.globalAlpha=min(1,l/9);
 let total=0;for(const ch of s){const g=G[ch==='!'?10:+ch];if(g)total+=w}
 let X=-total/2;
 if(!ult){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.75;gem(X-16,0,9,'#8CF8FF');gem(X-16,0,4.5,'#ffffff');c.restore()}
 for(const ch of s){const g=G[ch==='!'?10:+ch];if(!g)continue;c.drawImage(g,round(X+w/2-g.width/2),round(-g.height/2));X+=w}
 if(age<14){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-age/14)*.9;const sx=total/2+10;line(xy(sx-9,-18,sx+9,-18),'#ffffff',2);line(xy(sx,-27,sx,-9),'#ffffff',2);c.restore()}
 c.restore()
}
// ---- H5 스킬 AUTO 표시도 같은 빛 테두리
function autoBand104(x,y){r11Glow(x,y,46,46,AUTO104,'AUTO')}
// ---- H36 타이틀 강화 제단 버튼: 모루 아이콘 + 금빛 코인 골드(모든 화면 골드 표기 통일)
function r11TitleAltar(x,y,w,h){
 r11Ico('anvil',x+34,y+h/2,28);txt('강화 제단',x+56,y+h/2,20,ivory,'left',font,800);
 const kx=x+170;panel(kx,y+h/2-13,26,26,'#081320','#8a7a5e',5);txt('G',kx+13,y+h/2,15,gold,'center',font,900);
 r11Gold(memory.shards||0,x+w-18,y+h/2,20,'right',true)
}
// 조작 안내: Q W E R T F, T·F 필살기
try{faceKeys[1]='Q W E R T F';keyNotes[1]='기술 · T·F 필살기'}catch(z){}
