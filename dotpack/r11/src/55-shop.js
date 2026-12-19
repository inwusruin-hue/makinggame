// ---- H30 시즈 상점: 무기·갑옷 따로 구매/강화 + 갑옷 외형 진화(빛·장식) / H8 시즈 옆 자동 회복 + 연두색 치유 빛
const R11_GMAP=[0,-1,1,2,3];   // 내 상점 칸 → 원래 상점 번호(갑옷은 새로)
function r11ArmLv(){return m&&m.r11arm|0}
function r11ArmorName(l){return l<=0?'평상복':l<10?'가죽 갑옷':l<30?'사슬 갑옷':l<60?'판금 갑옷':l<100?'영웅의 갑주':'전설의 갑주'}
function r11ArmTier(l){return l<=0?0:l<10?1:l<30?2:l<60?3:l<100?4:5}
function r11ArmPrice(l){return l>=150?0:Math.round(55+140*l+2.3*l*l+Math.max(0,l-99)**2*11)}
function r11Price(i){return i===1?r11ArmPrice(r11ArmLv()):price102(R11_GMAP[i])}
function r11ShopLv(i){return i===1?r11ArmLv():shopLevel106(R11_GMAP[i])}
function r11Buy(i){
 if(i!==1){shopIndex=i;return purchase102(R11_GMAP[i])}
 if(near102()!==-1||m.wallCD>m.t)return;shopIndex=1;
 const fee=r11ArmPrice(r11ArmLv());if(!fee)return alert9('최고 단계입니다',45);
 if(m.scrap<fee)return alert9('골드가 '+(fee-m.scrap)+' 더 필요해요',50);
 const before=r11ArmTier(r11ArmLv());m.scrap-=fee;m.wallCD=m.t+8;m.r11arm=r11ArmLv()+1;p.max+=12;p.hp=Math.min(p.max,p.hp+12);
 const tier=r11ArmTier(m.r11arm);
 if(tier>before){alert9('갑옷 진화!  '+r11ArmorName(m.r11arm),90);r11Sfx('levelup',.9);fx('ring',p,26,R11_ARMCOL[tier],150);r11Stat('armorTier',tier,true)}
 else alert9('갑옷 Lv '+m.r11arm+'  /  150   ·   받는 피해 −'+Math.round((1-1/(1+.012*m.r11arm))*100)+'%',58);
 m.tierUp=24;play9('level',1.1,4)
}
// 원래 상점의 '무기'도 내 칸 번호(shopIndex 0~4)로 맞춤
function interact102(){if(near102()===-1)r11Buy(shopIndex)}
r11Hooks.key.push(code=>{
 if(mode!=='play'||near102()!==-1)return false;
 const d=/^Digit([1-5])$/.exec(code);if(!d)return false;r11Buy(+d[1]-1);return true
});
// 받는 피해: 갑옷 Lv마다 줄어듦(Lv150 = 약 −64%)
function hurt(e,n,wall,ball){if(!wall&&m&&m.r11arm>0)n=n/(1+.012*m.r11arm);return hurt_r10(e,n,wall,ball)}
// 갑옷 외형 진화: 발밑 빛 고리 + 어깨 반짝임 + (영웅·전설) 떠오르는 빛가루
const R11_ARMCOL=['#000000','#c8a070','#cfe6ff','#ffd86b','#c08bff','#8CF8FF'];
function r11ArmorArt(){
 if(!m||mode!=='play'||m.respawn||p.hp<=0)return;
 const tier=r11ArmTier(r11ArmLv());if(tier<2)return;
 const col=tier===5?r11Rainbow():R11_ARMCOL[tier],y=p.y-(p.lift||0),pul=.5+.5*Math.sin(clock*3);
 c.save();c.globalCompositeOperation='lighter';
 c.globalAlpha=.16+.1*pul+.04*tier;c.strokeStyle=col;c.lineWidth=2+tier*.6;c.beginPath();c.ellipse(p.x,p.y+4,34+tier*3,12+tier,0,0,Math.PI*2);c.stroke();
 if(tier>=3)for(const s of [-1,1]){const tw=.5+.5*Math.sin(clock*7+s*2);c.globalAlpha=.5*tw;c.fillStyle=col;const sx=p.x+s*20,sy=y-96;c.fillRect(sx-1,sy-6,2,12);c.fillRect(sx-6,sy-1,12,2)}
 if(tier>=4&&m.t%6===0)r11Mote(p.x+(Math.random()-.5)*50,p.y-Math.random()*20,col,.8);
 c.restore()
}
// ---- 치유 빛(모든 회복 공통): 연두색 + 모양 빛가루가 위로 떠오름, +HP 작은 숫자
const r11Mo=[];for(let i=0;i<80;i++)r11Mo.push({on:0,x:0,y:0,vy:0,t:0,life:1,col:'#9dff7a',s:1});let r11MoI=0;
function r11Mote(x,y,col,s=1){const q=r11Mo[r11MoI];r11MoI=(r11MoI+1)%r11Mo.length;q.on=1;q.x=x;q.y=y;q.vy=-(1+Math.random()*1.4);q.t=0;q.life=34+Math.random()*20;q.col=col;q.s=s}
function r11MoteArt(){
 const dt=Math.min(3,Math.max(0,(clock-(r11.moClock||clock))*60));r11.moClock=clock;
 let any=false;for(const q of r11Mo)if(q.on){any=true;break}if(!any)return;
 c.save();c.globalCompositeOperation='lighter';
 for(const q of r11Mo){if(!q.on)continue;q.t+=dt;if(q.t>=q.life){q.on=0;continue}q.y+=q.vy*dt;q.x+=Math.sin((q.t+q.y)*.12)*.3*dt;
  const a=Math.min(1,(1-q.t/q.life)*1.6),z=(2+q.s*2)*(1-q.t/q.life*.4);c.globalAlpha=a;c.fillStyle=q.col;c.fillRect(q.x-z*.5,q.y-z*1.6,z,z*3.2);c.fillRect(q.x-z*1.6,q.y-z*.5,z*3.2,z);
  c.globalAlpha=a*.35;c.beginPath();c.arc(q.x,q.y,z*3,0,Math.PI*2);c.fill()}
 c.restore()
}
r11Hooks.world.push(r11ArmorArt,r11MoteArt);
// 시즈 성역: 시즈 가까이(반경 170) 서 있으면 초당 최대 체력 2% 회복(전투 중에도), 회복은 모두 연두 빛으로 보임
const R11_SANCT=170;
r11Hooks.tick.push(()=>{
 if(mode!=='play'||m.respawn||p.hp<=0)return;
 const inS=Math.hypot(p.x-O9,p.y-O9)<R11_SANCT;
 if(inS&&p.hp<p.max&&m.t%15===0){const add=Math.max(1,Math.round(p.max*.005));p.hp=Math.min(p.max,p.hp+add);r11.healAcc=(r11.healAcc||0)+add}
 if(inS&&m.t%40===0)r11Mote(O9+(Math.random()-.5)*2*R11_SANCT*.7,O9+(Math.random()-.5)*R11_SANCT*.6,'#7dff9a',.6);
 const prev=r11.lastHp==null?p.hp:r11.lastHp,gain=p.hp-prev;r11.lastHp=p.hp;
 if(gain>0&&gain<p.max*.9){r11.healAcc=(r11.healAcc||0)+(inS?0:gain);for(let q=0;q<Math.min(4,1+Math.floor(gain/Math.max(1,p.max*.02)));q++)r11Mote(p.x+(Math.random()-.5)*44,p.y-10-Math.random()*60,Math.random()<.5?'#9dff7a':'#e8ffb0',1)}
 if(r11.healAcc>=1&&m.t%45===0){fx('num',{x:p.x+26,y:p.y-150-(p.lift||0)},28,'#9dff7a',22,0,{str:'+'+Math.round(r11.healAcc),vx:.3});r11.healAcc=0;if(inS)r11Sfx('heal',.25)}
});
// 성역 바닥 표시(은은한 연두 원) — 플레이어가 안에 있으면 조금 더 밝게
r11Hooks.world.unshift(()=>{
 if(!m||mode!=='play')return;const inS=Math.hypot(p.x-O9,p.y-O9)<R11_SANCT,a=(inS?.16:.07)+.03*Math.sin(clock*2);
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.strokeStyle='#7dff9a';c.lineWidth=3;c.setLineDash([14,10]);c.lineDashOffset=-clock*20;c.beginPath();c.ellipse(O9,O9+20,R11_SANCT,R11_SANCT*.55,0,0,Math.PI*2);c.stroke();c.restore()
});
