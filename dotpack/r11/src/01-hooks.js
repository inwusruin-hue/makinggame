// R11 연결 고리: 원래 함수 이름을 *_r10 으로 바꿔 두고(reps_r11.py), 여기서 감싼다.
const r11Hooks={pre:[],over:[],tick:[],prep:[],key:[]};
function draw(){
 r11.frame=(r11.frame||0)+1;
 for(const f of r11Hooks.pre)try{f()}catch(e){console.warn('r11 pre',e)}
 // 카발식 타격감: 그리는 동안만 카메라를 킥·진동만큼 옮겼다가 그대로 되돌림(카메라 추적은 tick에서 함)
 const live=m&&mode==='play',cx=cam.x,cy=cam.y;
 if(live){const o=r11CamFx();cam.x+=o[0];cam.y+=o[1]}
 try{draw_r10()}finally{if(live){cam.x=cx;cam.y=cy}}
 c.save();screenTransform(1.2,0,0,1.2,0,0);c.imageSmoothingEnabled=false;
 for(const f of r11Hooks.over)try{f()}catch(e){console.warn('r11 over',e)}
 c.restore();
 if(audio&&!r11a.warm&&r11.frame%2)r11WarmSfx()
}
function tick(){
 const was=mode;
 // 새 판이면(시간이 되돌아감) 연출 비우기
 if(m&&(m!==r11.mObj||m.t<(r11.lastT||0))){r11.mObj=m;r11ResetSeq();r11ResetHF();r11HzReset()}
 // 미세 역경직: 이 프레임은 판을 멈춤(그림·소리는 계속)
 if(mode==='play'&&r11hf.stop>0&&!trial10.active){r11hf.stop--;return}
 tick_r10();
 if(m)r11.lastT=m.t;
 if(m&&(was==='play'||mode==='play'))for(const f of r11Hooks.tick)try{f()}catch(e){part106='r11';log106(e)}
}
function dispatch10(e){
 if(!e.repeat&&!stopped106&&!trial10.active&&!trial10.report&&!modal102&&runeLayer&&!keys[e.code])for(const f of r11Hooks.key)try{if(f(e.code,e)){e.preventDefault();try{audioStart()}catch(z){}return}}catch(z){console.warn('r11 key',z)}
 dispatch10_r10(e)
}
