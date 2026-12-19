// ---- H1 심장소리 '두근-두근': 전투(play) 중에만, 노트북·작은 스피커에서도 또렷하게
// 원인: R10.8D 는 제목·수성준비에서도 박동을 냈고(조용한 음악이라 잘 들림), 전투 박동은 50~210Hz 저음뿐이라
// 노트북 스피커(150~200Hz 아래 안 나옴)와 새 전투 음악(팀파니·금관 저음)에 묻혔다.
// 고침: ① play 가 아니면 0 ② 소리 자체에 150Hz~2.5kHz '쿵·톡' 성분 ③ 박마다 음악 −7dB·효과음 −3dB 덕킹 ④ 보스·저체력은 더 빠르고 세게
const r11a={next:0,on:false,bus:null,buf:null,musicDuck:null,sfxDuck:null,wired:false,live:[],lastName:{},n:0};
function r11Wire(){
 if(r11a.wired||!audio||!master||!mix9.duck||!mix9.music)return r11a.wired;
 r11a.wired=true;
 try{
  const md=audio.createGain();mix9.music.disconnect();mix9.music.connect(md);md.connect(mix9.duck);r11a.musicDuck=md;
  const sd=audio.createGain();sd.connect(master);for(const v of mix9.voices){try{v.g.disconnect()}catch{}v.g.connect(sd)}r11a.sfxDuck=sd;
  const bus=audio.createGain();bus.gain.value=0;bus.connect(master);r11a.bus=bus;
 }catch(e){console.warn('r11 wire',e)}
 return true
}
function r11BeatBuf(){
 const sr=audio.sampleRate,len=Math.ceil(.6*sr),b=audio.createBuffer(1,len,sr),o=b.getChannelData(0);
 let seed=91,n1=0,n2=0;
 for(let j=0;j<2;j++){
  const off=Math.round(j*.172*sr),g=j?.84:1,up=j?1.13:1,dur=Math.round((j?.27:.33)*sr);
  let ps=0,pp=0,pk=0;
  for(let i=0;i<dur&&off+i<len;i++){
   const t=i/sr;seed=(Math.imul(1664525,seed)+1013904223)>>>0;const w=seed/2147483648-1;
   n1+=(w-n1)*.22;n2+=(n1-n2)*.06;const band=n1-n2;
   const fs=(44+18*Math.exp(-14*t))*up,fp=(80+62*Math.exp(-22*t))*up,fk=(176+130*Math.exp(-34*t))*up;
   ps+=fs/sr;pp+=fp/sr;pk+=fk/sr;
   const att=Math.min(1,t*520),rel=Math.min(1,(dur-i)/(.02*sr));
   const sub=Math.sin(TAU*ps)*Math.exp(-7.5*t);
   const punch=Math.sin(TAU*pp)*Math.exp(-13*t);
   const knock=(Math.sin(TAU*pk)+.28*Math.sin(3*TAU*pk))*Math.exp(-21*t);
   const thock=band*Math.exp(-40*t)*2.4;
   const click=w*Math.exp(-230*t);
   o[off+i]+=g*att*rel*(.5*sub+.78*punch+.74*knock+.5*thock+.2*click)
  }
 }
 let peak=0;for(let i=0;i<len;i++){o[i]=Math.tanh(o[i]*1.9);peak=Math.max(peak,Math.abs(o[i]))}
 for(let i=0;i<len;i++)o[i]*=.96/peak;
 return b
}
function r11Duck(node,t,depth,hold){if(!node)return;const g=node.gain;g.setTargetAtTime(depth,t,.008);g.setTargetAtTime(1,t+hold,.055)}
function r11BeatAt(t,amp,dest){
 if(!r11a.buf)r11a.buf=r11BeatBuf();
 const s=audio.createBufferSource(),g=audio.createGain();s.buffer=r11a.buf;g.gain.value=amp*1.18*heartLevel/100;
 s.connect(g);g.connect(dest||r11a.bus||master);s.start(t);
 const k=heartLevel/100;
 r11Duck(r11a.musicDuck,t,1-.55*k*amp,.11);r11Duck(r11a.musicDuck,t+.172,1-.47*k*amp,.12);
 r11Duck(r11a.sfxDuck,t,1-.3*k*amp,.08);r11Duck(r11a.sfxDuck,t+.172,1-.24*k*amp,.08)
}
// 설정 화면 미리듣기(사용자가 누를 때만)
function beat106(amplitude,preview=false){
 if(!audio||!master||silent||heartLevel<=0)return;r11Wire();
 if(preview)r11BeatAt(audio.currentTime+.01,.9,master)
}
function r11Combat(){return mode==='play'&&m&&!trial10.active&&!m.paid}
function danger10(){
 if(!reel101.done||!audio||!master)return;r11Wire();
 let live=mode==='play',state=mode==='over'?m.won?'VICTORY':'DEFEAT':mode==='prep'?'PREP':!live?'TITLE':m.trial&&m.judge?.hp>0?'BOSS':'BATTLE';
 if(mode==='settings'||mode==='pause')state=mix10.want||'TITLE';
 song10(state);
 const now=audio.currentTime,fight=r11Combat()&&audio.state==='running'&&!silent&&heartLevel>0;
 if(!fight){
  if(r11a.on){r11a.on=false;if(r11a.bus){r11a.bus.gain.cancelScheduledValues(now);r11a.bus.gain.setTargetAtTime(0,now,.02)}
   for(const n of [r11a.musicDuck,r11a.sfxDuck])if(n){n.gain.cancelScheduledValues(now);n.gain.setTargetAtTime(1,now,.04)}}
  return
 }
 if(!r11a.on){r11a.on=true;r11a.next=now+.06;if(r11a.bus){r11a.bus.gain.cancelScheduledValues(now);r11a.bus.gain.setTargetAtTime(1,now,.01)}}
 if(now<r11a.next-.07)return;
 const boss=!!(m.trial&&m.judge?.hp>0),hp=p.max?p.hp/p.max:1,low=hp<.3||m.respawn;
 let r=Math.min(hp,m.heart.hp/m.heart.max);for(const w of m.walls)r=Math.min(r,.15+w.hp/w.max);
 let risk=Math.max(1-clamp(r,0,1),Math.min(1,m.en.length/90)*.45);
 if(boss)risk=Math.max(risk,.55);
 let bpm=boss?112+40*risk:82+44*risk;if(low)bpm+=m.respawn?-30:20;bpm=clamp(bpm,64,166);
 const amp=boss||low?1:.84+.16*risk;
 const t=Math.max(r11a.next,now+.012);r11BeatAt(t,amp);r11a.next=t+60/bpm;r11a.bpm=bpm;r11a.amp=amp;r11a.beats=(r11a.beats||0)+1
}

// ---- H2 효과음: 기술 시전·타격 소리를 직접 합성(원본 음원 없음, 독창). 처음 쓸 때 한 번 굽는다.
const R11_SFX={
 slash:[.26,n=>{n.noise(0,.2,1,3400,700,.9,'bp');n.tone(.004,1900,1500,.09,.16,'tri',30);n.tone(0,220,120,.07,.35,'sine',30)}],
 swish:[.18,n=>{n.noise(0,.15,1,4200,1200,1.1,'bp');n.tone(0,2600,2000,.05,.08,'sine',40)}],
 heavy:[.7,n=>{n.tone(0,95,38,.6,1.1,'sine',6);n.tone(0,190,70,.25,.6,'tri',12);n.noise(0,.32,1,2400,180,1,'lp');n.noise(.01,.12,.7,5000,2000,.5,'bp');n.crunch(1.6)}],
 ice:[.6,n=>{n.tone(0,120,60,.25,.7,'sine',12);for(let i=0;i<9;i++)n.tone(.01+i*.035,2400+i*430%2900,2000+i*311%2500,.12,.22,'sine',28);n.noise(0,.25,1,6000,2500,.55,'bp')}],
 frostcast:[.75,n=>{for(let i=0;i<5;i++)n.tone(.02*i,900+i*240,1700+i*380,.5,.17,'sine',4,.03);n.noise(0,.6,1,1800,5200,.25,'bp',.12)}],
 fire:[.8,n=>{n.noise(0,.75,1,300,3200,1,'lp',.06);n.tone(0,70,45,.7,.7,'sine',4);n.noise(.05,.6,1,900,500,.5,'bp')}],
 boom:[1.1,n=>{n.tone(0,80,30,1,1.2,'sine',4);n.noise(0,.9,1,2400,160,1.2,'lp');n.noise(.02,.5,.9,700,300,.6,'bp');n.crunch(1.8)}],
 bounce:[.45,n=>{n.tone(0,140,60,.3,.9,'sine',9);n.noise(0,.35,1,3000,400,.9,'lp');n.noise(.05,.3,.6,5000,3000,.3,'hp')}],
 pillar:[1.2,n=>{n.noise(0,.25,1,400,900,.6,'bp',.15);n.noise(.25,.95,1,300,2600,1.25,'lp',.02);n.tone(.25,60,40,.9,1,'sine',3);n.crunch(1.4)}],
 bolt:[.5,n=>{n.zap(0,.35,1);n.noise(0,.08,1,7000,3000,.8,'hp');n.tone(0,70,40,.4,.7,'sine',8)}],
 arrow:[.32,n=>{n.tone(0,180,170,.22,.55,'tri',14);n.tone(0,540,520,.12,.2,'sine',20);n.noise(.02,.25,1,2600,900,.55,'bp')}],
 arrowhit:[.22,n=>{n.noise(0,.08,1,3000,900,.8,'bp');n.tone(0,420,180,.1,.6,'tri',28)}],
 void:[1.6,n=>{n.tone(0,55,38,1.5,.9,'sine',1.5,.2);n.tone(0,1600,180,1.3,.25,'sine',2,.1);n.noise(0,1.4,1,2500,200,.5,'lp',.4)}],
 quake:[1.6,n=>{n.noise(0,1.5,1,160,110,1.3,'lp',.04);n.tone(0,48,32,1.4,1,'sine',2);for(let i=0;i<5;i++)n.noise(.1+i*.22,.12,.9,1800,400,.7,'bp');n.crunch(1.5)}],
 charge:[.9,n=>{n.tone(0,180,880,.85,.45,'saw',1,.4);n.tone(0,360,1760,.85,.15,'sine',1,.4);n.noise(0,.85,1,400,3600,.35,'bp',.5)}],
 ult:[2,n=>{n.tone(0,70,32,1.6,1.2,'sine',2);n.noise(0,1.3,1,3200,140,1.2,'lp');for(const f of [196,247,294,392])n.tone(.05,f,f,1.8,.12,'saw',1.4,.2);n.crunch(1.5)}],
 summon:[.9,n=>{[523,659,784,1047,1319].forEach((f,i)=>n.tone(i*.06,f,f*1.01,.5,.2,'sine',5,.01));n.noise(0,.8,1,5000,8000,.25,'hp',.1)}],
 wind:[.6,n=>{n.noise(0,.55,1,700,2600,.9,'bp',.12)}],
 vault:[.55,n=>{n.noise(0,.3,1,800,2800,.7,'bp',.05);n.tone(.36,110,50,.18,.8,'sine',12);n.noise(.36,.14,1,1500,300,.5,'lp')}],
 heal:[.7,n=>{n.tone(0,880,880,.6,.18,'sine',4,.02);n.tone(.06,1320,1320,.55,.14,'sine',4,.02);n.tone(.12,1760,1760,.5,.1,'sine',5,.02)}],
 ting:[.5,n=>{for(const [f,g] of [[1480,.5],[2390,.35],[3870,.28],[5230,.18]])n.tone(0,f,f*.995,.45,g,'sine',7);n.noise(0,.03,1,8000,5000,.5,'hp')}],
 shatter:[1.1,n=>{n.tone(0,110,40,.8,1,'sine',5);for(let i=0;i<16;i++)n.tone(.02+i*.03,1800+(i*977)%4200,1400+(i*613)%3200,.25,.18,'sine',16);n.noise(0,.6,1,7000,2500,.7,'bp');n.crunch(1.4)}],
 prism:[.8,n=>{[1047,1175,1319,1397,1568,1760,1976].forEach((f,i)=>n.tone(i*.035,f,f,.4,.12,'sine',6));n.noise(0,.3,1,6000,9000,.25,'hp')}],
 gravity:[1.2,n=>{n.tone(0,40,90,1.1,.9,'sine',1.2,.3);n.tone(0,900,120,1,.25,'tri',2);n.noise(0,1,1,600,120,.6,'lp',.2)}],
 levelup:[.9,n=>{[523,659,784,1047].forEach((f,i)=>n.tone(i*.08,f,f,.45,.22,'tri',4,.005))}],
 warn:[.5,n=>{n.tone(0,880,660,.18,.3,'square',8);n.tone(.22,880,660,.18,.3,'square',8)}],
 coin:[.3,n=>{n.tone(0,1568,1568,.12,.25,'square',14);n.tone(.07,2093,2093,.2,.22,'square',10)}],
 click:[.12,n=>{n.tone(0,1200,800,.05,.3,'tri',40)}]
};
function r11Synth(def){
 const [dur,score]=def,sr=audio.sampleRate,len=Math.ceil(dur*sr),b=audio.createBuffer(1,len,sr),o=b.getChannelData(0);
 let seed=1234;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1};
 const env=(i,n,att,k)=>{const t=i/sr;return Math.min(1,t/Math.max(.001,att))*Math.exp(-k*t)*Math.min(1,(n-i)/(.01*sr))};
 const api={
  tone(at,f0,f1,d,g,type='sine',k=5,att=.003){const s=Math.round(at*sr),n=Math.min(len-s,Math.round(d*sr));let ph=0;for(let i=0;i<n;i++){const u=i/n,f=f0*Math.pow(f1/f0,u);ph+=f/sr;const x=ph%1;let v=type==='sine'?Math.sin(TAU*ph):type==='tri'?4*Math.abs(x-.5)-1:type==='saw'?2*x-1:x<.5?1:-1;o[s+i]+=g*v*env(i,n,att,k)}},
  noise(at,d,g,f0,f1,amp,kind='bp',att=.002){const s=Math.round(at*sr),n=Math.min(len-s,Math.round(d*sr));let l1=0,l2=0;for(let i=0;i<n;i++){const u=i/n,f=f0*Math.pow(f1/f0,u),a=Math.min(.99,TAU*f/sr);const w=rnd();l1+=(w-l1)*a;l2+=(l1-l2)*a*.5;const v=kind==='lp'?l1:kind==='hp'?w-l1:(l1-l2)*2;o[s+i]+=amp*g*v*env(i,n,att,3/d)}},
  zap(at,d,g){const s=Math.round(at*sr),n=Math.min(len-s,Math.round(d*sr));let ph=0,f=1200;for(let i=0;i<n;i++){if(i%Math.round(sr*.006)===0)f=700+Math.abs(rnd())*2400;ph+=f/sr;o[s+i]+=g*.6*(ph%1<.5?1:-1)*env(i,n,.001,9)}},
  crunch(k){for(let i=0;i<len;i++)o[i]=Math.tanh(o[i]*k)/Math.tanh(k)}
 };
 score(api);let pk=0;for(let i=0;i<len;i++)pk=Math.max(pk,Math.abs(o[i]));if(pk>0)for(let i=0;i<len;i++)o[i]*=.92/pk;
 return b
}
const r11Buf={};
function r11Sfx(name,gain=1,delay=0,rate=1){
 if(!audio||silent||!master||!sfx)return;const def=R11_SFX[name];if(!def)return;r11Wire();
 const t=audio.currentTime;if((r11a.lastName[name]||0)>t-.045&&!delay)return;r11a.lastName[name]=t;
 r11a.live=r11a.live.filter(v=>v.end>t);if(r11a.live.length>=22)return;
 const b=r11Buf[name]||(r11Buf[name]=r11Synth(def)),s=audio.createBufferSource(),g=audio.createGain();
 s.buffer=b;s.playbackRate.value=rate*(.97+Math.random()*.06);g.gain.value=.5*sfx/100*gain;s.connect(g);g.connect(r11a.sfxDuck||master);s.start(t+delay);
 r11a.live.push({end:t+delay+b.duration/rate})
}
// 첫 사용 때 끊기지 않게 소리를 미리 조금씩 굽는다(프레임당 1개)
function r11WarmSfx(){if(!audio||r11a.warm)return;const k=Object.keys(R11_SFX).find(x=>!r11Buf[x]);if(!k){r11a.warm=true;return}r11Buf[k]=r11Synth(R11_SFX[k])}
