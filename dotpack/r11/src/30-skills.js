// ---- H13·H15 기술: 6칸(Q W E R T F), 해금 분산, 기술 Lv 1~50(쓸수록 성장·직업별 영구 저장), T 준필살기
// k: 0 Q · 1 W · 2 E · 3 R · 8 F(필살기) · 10 T(준필살기) / 4 5 6 7 9 = 자동 발동(패시브)
const R11_UNLOCK=[1,3,6,10,5,8,13,18,22,26,15];
UNLOCK104.splice(0,10,...R11_UNLOCK.slice(0,10));
const R11_SLOTS=[0,1,2,3,10,8],R11_KEYS=['Q','W','E','R','T','F'];
// T 준필살기 이름(참고 작품 이름은 쓰지 않고 연출만 참고): 서리 빙룡 일섬 / 별부름이 겁화의 불덩이 / 바람결 중력 붕괴시
const R11_T=[
 {name:'빙룡 일섬',short:'빙룡',tip:'얼음을 모았다가 거대한 빙룡 참격파 · 길 위로 얼음 가시 연쇄',cd:720},
 {name:'겁화의 불덩이',short:'겁화',tip:'마그마 불덩이가 적 사이를 튕기며 폭발 · 튕길 때마다 불꽃비',cd:780},
 {name:'중력 붕괴시',short:'붕괴',tip:'활을 끝까지 당겨 공간을 비트는 화살 · 끌어당긴 뒤 폭발·기절',cd:750}
];
const R11_AWAKE=[['빙룡 각성','#8ff3ff'],['피닉스 각성','#ffb35c'],['실피드 각성','#8dffb8']];
function r11AwakeName(r){return R11_AWAKE[r][0]}
function r11Slots(){return R11_SLOTS}
function r11KeyOf(k){const i=R11_SLOTS.indexOf(k);return i<0?'자동':R11_KEYS[i]}
function keyName104(k){const i=R11_SLOTS.indexOf(k);return i<0?'패시브':R11_KEYS[i]}
function r11Unlock(k){return role===2&&k===6?4:R11_UNLOCK[k]}
function unlocked104(k){return !m||sandbox102||m.level>=r11Unlock(k)}
function r11Open(k){return unlocked104(k)}
function r11SkillName(r,k){return k===10?R11_T[r].name:names10[r][k]}
function r11Short(r,k){return k===10?R11_T[r].short:short102[r][k]}
function r11SkillTip(r,k){return k===10?R11_T[r].tip:tips102[r][k]}
function lockedNote104(k){m.notice=keyName104(k)+'  '+r11SkillName(role,k)+'   ·   캐릭터 Lv '+r11Unlock(k)+'에 해금';m.castTime=50;play9('ui',.5,1)}
function levelUp104(){
 let k=-1;for(let j=0;j<11;j++)if(r11Unlock(j)===m.level)k=j;
 if(k>=0&&!sandbox102){m.newSlot104={k,until:m.t+240};alert9((R11_SLOTS.includes(k)?'새 기술 해금   ·   ':'자동 발동 해금   ·   ')+keyName104(k)+'  '+r11SkillName(role,k),170);fx('ring',p,30,AUTO104,190);play9('rune',1.15,3);r11Sfx('levelup',.8)}
 else alert9('레벨 '+m.level+(m.awake?'  ·  룬 각성':'  ·  체력과 공격 상승'))
}
// 기술 Lv: 직업별 영구 저장(memory.r11.slv). 시전 +3, 적중 +1(시전당 12까지), 보스 적중 +2
function r11Mem(){const a=memory.r11??={};a.slv??=[[],[],[]];return a}
function r11SL(){const s=r11Mem().slv[role];while(s.length<11)s.push({lv:1,xp:0});return s}
function r11SkillLv(k){return m&&m.r11lab?50:r11SL()[k]?.lv||1}
function r11Need(L){return Math.round(20*Math.pow(L,1.35))}
function r11GainSkill(k,xp){
 if(sandbox102||!m||k<0||k>10)return;const s=r11SL()[k];if(s.lv>=50)return;
 s.xp+=xp*(m.r11xpMul||1)*r11K.sxp;let up=false;
 while(s.lv<50&&s.xp>=r11Need(s.lv)){s.xp-=r11Need(s.lv);s.lv++;up=true}
 if(up){
  if(s.lv>=50)s.xp=0;
  m.r11lvPop={k,lv:s.lv,until:m.t+150};r11Sfx('levelup',.75);fx('ring',p,26,'#ffe58a',150);
  if(s.lv%10===0)alert9(r11SkillName(role,k)+'  Lv '+s.lv+'   ·   타격 횟수 +1 · 효과 한층 화려하게',170);
  boardStats();r11Stat('skillLv',s.lv,true);persist()
 }
}
// 레벨 비율 0~1, 크기·색·다단 히트
function r11LvT(k){return (r11SkillLv(k)-1)/49}
function r11Size(k){return .62+.56*r11LvT(k)}
function r11Hits(k){return 1+Math.floor((r11SkillLv(k)-1)/10)}
// 기술 위력에 Lv 반영: Lv1 ×0.8 → Lv50 ×2.47 (m.skills 는 u 계산에 들어감)
function boardStats(){
 boardStats_r10();
 if(!m||!m.skills)return;
 for(let k=0;k<10;k++)m.skills[k]=(m.skills[k]||0)+(r11SkillLv(k)-1)*.45;
 m.r11u=k=>.8+.034*(r11SkillLv(k)-1)
}
// 시전 기록: 원래 skill() 뒤에 쿨이 새로 생겼으면 시전한 것
function r11SkillA(i,autoGoal=null){
 if(!m||mode!=='play')return;
 const k=slot10.indexOf(i);
 if(m.r11charge&&i!==3){return}
 if(k===8&&r11UltWanted(i,autoGoal))return;
 const before=p.cd[i];
 skill_r10(i,autoGoal);
 if(k>=0&&i!==3&&before<=0&&p.cd[i]>0){
  m.r11cast={k,t:m.t,hits:0};r11OnCast(m.r11cast);r11GainSkill(k,3);r11CastSfx(k);r11Stat('casts',1)
 }
}
// 기술 적중 경험치(시전당 최대 12) + 레벨 배율
function r11SkillHit(e){
 const c2=m.r11cast;if(!c2||m.t-c2.t>90||m.ghost102||m.structure)return;
 if(c2.hits<12){c2.hits++;r11GainSkill(c2.k,e&&e.k===4?3:1)}
}
// ---- T 준필살기 입력
r11Hooks.key.push((code)=>{
 if(code!=='KeyT'||mode!=='play')return false;
 r11CastT(null);return true
});
function r11CastT(goal){
 if(!m||mode!=='play'||m.respawn||p.hp<=0||m.r11charge)return false;
 if(!unlocked104(10)){lockedNote104(10);return false}
 if((m.r11cdT||0)>0){m.notice=R11_T[role].name+'   ·   '+Math.ceil(m.r11cdT/60)+'초 뒤';m.castTime=30;return false}
 if(m.motionF||p.dash>0||m.roll104)return false;
 const e=goal||closest106(role===0?560:900),t=e?angle(p,e):face104();
 m.r11cdT=round(R11_T[role].cd*(1-.004*(r11SkillLv(10)-1)));
 r11GainSkill(10,3);r11Stat('casts',1);r11Stat('tcast',1);r11OnCast({k:10,t:m.t});
 r11Charge(10,role===2?34:28,t,e,()=>r11TSkill(t,e));
 return true
}
r11Hooks.tick.push(()=>{if(mode==='play'&&m.r11cdT>0)m.r11cdT--});

// ---- 준비 동작(T·F 공통): 제자리에서 기를 모은다 → 발동
function r11Charge(k,frames,t,e,then){
 m.r11charge={k,t0:m.t,len:frames,t,e,then,x:p.x,y:p.y};p.locked=m.t+frames+4;p.poseDir=compass(t);p.compass=compass(t);if(abs(cos(t))>.01)p.dir=cos(t)>0?1:-1;
 m.notice=r11SkillName(role,k);m.castTime=frames+30;r11Sfx('charge',.9);if(k===8)r11Sfx('charge',.6,.12,.8)
}
r11Hooks.tick.push(()=>{
 const g=m.r11charge;if(!g)return;
 if(m.respawn||p.hp<=0){m.r11charge=null;return}
 p.x=g.x;p.y=g.y;p.dash=0;
 if(m.t-g.t0>=g.len){m.r11charge=null;try{g.then()}catch(z){part106='r11 skill';log106(z)}}
});
// 준비 동작 그림: 모여드는 빛 입자 + 발밑 룬 + 무기 끝 빛
function r11ChargeArt(){
 const g=m.r11charge;if(!g)return;const u=(m.t-g.t0)/g.len,col=g.k===10?R11_AWAKE[role][1]:accents[role],R=150*(1-u)+30;
 c.save();c.globalCompositeOperation='lighter';
 el(p.x,p.y+4,90+40*u,30+14*u,col+'55',2);el(p.x,p.y+4,60*u+20,22*u+8,col+'88',3);
 for(let i=0;i<14;i++){const a=i*TAU/14+m.t*.09,r=R*(1-((m.t*.04+i*.37)%1)*.5);glow(p.x+cos(a)*r,p.y-50+sin(a)*r*.6,9,col,.85)}
 glow(p.x+(p.dir||1)*20,p.y-70,40+60*u,col,.6+.4*u);gem(p.x+(p.dir||1)*20,p.y-70,4+8*u,'#ffffff');
 c.restore();txt(r11SkillName(role,g.k),p.x,p.y-150,16,col,'center',font,900,4)
}
