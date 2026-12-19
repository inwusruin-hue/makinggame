// ---- 3AI 검수 리텐션 훅 '등불 상자': 세 영웅이 함께 쌓은 웨이브 50개마다 상자 1개(자동·수동 똑같이 셈)
//  수성준비 화면에서 열면 세 칸이 돌다가 하나씩 멈춤(골드·보스 정수·별) · 세 칸이 같으면 대박(보상 두 배 + 번쩍)
//  놓친 출석과 상관없이 플레이만으로 따라잡을 수 있는 보상 축
const R11_CHEST_N=50;
function r11ChestInfo(){
 const M=r11Meta(),w=M.st.waves|0,got=Math.floor(w/R11_CHEST_N);
 if(got-(M.chest|0)>9)M.chest=got-9; // 9개까지만 쌓임
 return {w,next:R11_CHEST_N-w%R11_CHEST_N,pend:Math.max(0,got-(M.chest|0))}
}
function r11ChestGold(){return 500+20*Math.min(r11Meta().st.wave||0,300)}
function r11ChestRoll(){
 if(r11J.chest||sandbox102)return;const M=r11Meta(),I=r11ChestInfo();if(!I.pend)return;
 M.chest=(M.chest|0)+1;
 const types=[];for(let i=0;i<3;i++){const r=Math.random();types.push(r<.55?'coin':r<.85?'gem':'star')}
 const jack=types[0]===types[1]&&types[1]===types[2];let gold=0,ess=0,stars=0;
 for(const t of types){if(t==='coin')gold+=r11ChestGold();else if(t==='gem')ess+=1;else stars+=2}
 if(jack){gold*=2;if(ess)ess+=2;if(stars)stars+=5}
 if(gold)r11GiveGold(gold);if(ess)r11GiveEss('rand',ess,true);if(stars)r11GiveStars(stars);
 r11StatG('chests',(M.st.chests|0)+1,true);r11MSave(1);
 r11J.chest={t0:clock,types,jack,gold,ess,stars,s:[0,0,0],fl:0};
 try{r11Sfx('charge',.55)}catch(z){}
}
function r11ChestDraw(){
 const C=r11J.chest;targets.length=0;rect(0,0,1600,900,'#020812d8');
 const X=470,Y=176,W=660,H=548,age=clock-C.t0,stops=[.9,1.35,1.8],done=age>=2.05,ICO=['coin','gem','star'];
 panel(X,Y,W,H,'#0a0f1af8','#e0b866',18);r11Glow(X,Y,W,H,C.jack&&done?'#fff0a0':'#ffd36b');
 r11Ico('chest',800,Y+58,58);txt('등불 상자',800,Y+112,32,'#fff4d6','center',serif,900,4);
 const lab={coin:()=>r11ChestGold().toLocaleString('ko-KR')+' 골드',gem:()=>'보스 정수 1',star:()=>'별 2'};
 for(let i=0;i<3;i++){
  const x=X+55+i*190,y=Y+146,w=170,h=180,stop=age>=stops[i],t=C.types[i];
  panel(x,y,w,h,'#0f1828','#8a7a5e',12);
  if(stop){
   if(!C.s[i]){C.s[i]=1;try{play9('ui',.8,1);r11Sfx(t==='coin'?'coin':t==='gem'?'ice':'levelup',.5)}catch(z){}fx&&0}
   if(C.jack&&done)r11Glow(x,y,w,h,'#ffe08a');
   const pop=Math.min(1,(age-stops[i])/.14);r11Ico(t,x+w/2,y+76,Math.round(64+24*pop));
   txt(lab[t](),x+w/2,y+150,17,t==='coin'?'#ffd36b':t==='gem'?'#d8b0ff':'#ffe08a','center',font,900,2)
  }else{
   c.save();c.beginPath();c.rect(x+4,y+4,w-8,h-8);c.clip();
   const f=age/.075+i*1.7,k=Math.floor(f)%3,u=f%1;
   for(let q=-1;q<=1;q++){const ic=ICO[(k+q+3)%3];c.globalAlpha=.85-.35*Math.abs(q);r11Ico(ic,x+w/2,y+76+(q+u-.5)*84,70)}
   c.restore();c.globalAlpha=1
  }
 }
 if(done){
  if(!C.fl){C.fl=1;if(C.jack){r11Flash('#fff0a0',.5,26);r11Shake(8);try{r11Sfx('levelup',1);r11Sfx('ult',.7,.08)}catch(z){}}}
  if(C.jack)txt('대박!  세 칸이 같은 그림  ·  보상 두 배',800,Y+364,24,'#fff0a0','center',serif,900,4);
  const s=[C.gold?'+'+C.gold.toLocaleString('ko-KR')+' 골드':'',C.ess?'보스 정수 +'+C.ess:'',C.stars?'별 +'+C.stars:''].filter(Boolean).join('    ·    ');
  txt(s,800,Y+(C.jack?404:376),20,ivory,'center',font,900,3);
  const I=r11ChestInfo();
  if(I.pend){button(X+70,Y+H-92,250,60,'받기   Enter',()=>{r11J.chest=null;play9('ui',.6,1)},true);button(X+W-320,Y+H-92,250,60,'하나 더 열기  ('+I.pend+')',()=>{r11J.chest=null;r11ChestRoll()})}
  else button(X+W/2-125,Y+H-92,250,60,'받기   Enter',()=>{r11J.chest=null;play9('ui',.6,1)},true)
 }else txt('상자를 여는 중…',800,Y+H-62,17,fog,'center',font,800,0)
}
// 수성준비 화면 버튼(모험 수첩 옆)
function r11ChestBtn(x,y,w,h){
 const I=r11ChestInfo(),on=I.pend>0;
 r11Btn(x,y,w,h,{icon:'chest',label:'등불 상자'+(on?'  ×'+I.pend:''),sub:on?'눌러서 열기':'다음 상자까지 '+I.next+'웨이브',on,dim:!on,glow:on,fn:()=>{if(on)r11ChestRoll()}})
}
// 웨이브를 막을 때 상자가 생기면 알림
r11OnWave=(o=>function(w){
 const a=r11ChestInfo().pend;o.apply(this,arguments);
 try{const b=r11ChestInfo().pend;if(b>a)r11Toast('chest','등불 상자 도착!','누적 '+r11Meta().st.waves+'웨이브  ·  수성준비 화면에서 열어요','#ffd36b',1)}catch(z){}
})(r11OnWave);
r11Hooks.over.push(()=>{
 if(r11J.chest&&mode!=='prep'&&mode!=='title')r11J.chest=null;
 if(mode==='prep'&&!r11J.open&&!r11J.pop&&!r11J.chest&&!modal102&&!sandbox102)r11ChestBtn(796,732,232,48);
 if(r11J.chest)r11ChestDraw()
});
r11Hooks.key.unshift((code)=>{
 if(!r11J.chest)return false;
 if(['Enter','NumpadEnter','Space','Escape'].includes(code)){if(clock-r11J.chest.t0>=2.05){r11J.chest=null;try{play9('ui',.6,1)}catch(z){}}else r11J.chest.t0=clock-2.05}
 return true
});
