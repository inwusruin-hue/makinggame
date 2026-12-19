// ---- H35 다크판타지 도트 손질(장난감 티 빼기): 도트팩이 구운 몬스터·보스 프레임을 한 번만 손질
//  위는 빛, 아래로 갈수록 그늘(입체감) · 윗면 가장자리 림라이트 · 오른쪽·아래 가장자리 그림자
//  채도 살짝 낮추고 대비 올림 · 어두운 쪽은 푸른 보라로, 밝은 쪽은 따뜻하게(분할 색조)
//  빛나는 부분(불꽃·눈·룬)은 그대로 둬서 어두워진 몸 위에서 더 또렷하게 · 체크 무늬 디더로 질감
//  굽는 순간 한 번만 계산 → 그리기(FPS) 비용 없음
var r11GradeOn=true,r11GradeN=0;
function r11GradeFrame(d,w,h,boss){
 if(!r11GradeOn||!d||!w||!h)return;
 let top=h,bot=-1;
 for(let y=0;y<h;y++){const o=y*w*4;for(let x=0;x<w;x++)if(d[o+x*4+3]>16){if(y<top)top=y;bot=y;break}}
 if(bot<0)return;const span=Math.max(1,bot-top);
 const A=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3];
 const L=(x,y)=>{const i=(y*w+x)*4;return .299*d[i]+.587*d[i+1]+.114*d[i+2]};
 const src=new Uint8ClampedArray(d);
 const k=boss?1:.8; // 몬스터는 조금 약하게(작은 몸에서 너무 어두워지지 않게)
 for(let y=top;y<=bot;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;if(src[i+3]<=16)continue;
  let r=src[i],g=src[i+1],b=src[i+2];
  const lum=.299*r+.587*g+.114*b,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;
  if(lum<34)continue;                            // 외곽선·아주 어두운 곳은 그대로
  if(mx>215&&sat>.45||lum>232){                  // 빛나는 곳: 더 또렷하게
   d[i]=Math.min(255,r*1.06);d[i+1]=Math.min(255,g*1.06);d[i+2]=Math.min(255,b*1.06);continue}
  const v=(y-top)/span;
  let s=1.08-.42*v*k;                            // 위 빛 → 아래 그늘
  const up=A(x,y-1)<=16||(y>0&&src[i-w*4+3]>16&&L(x,y-1)<34);
  const lf=A(x-1,y)<=16,rt=A(x+1,y)<=16,dn=A(x,y+1)<=16;
  if(up)s+=.3*k;else if(lf)s+=.12*k;             // 윗면·왼쪽 림라이트
  if(rt||dn)s-=.2*k;                             // 오른쪽·아래 형태 그림자
  s+=((x+y)&1?.03:-.03)*k;                       // 체크 디더 질감
  // 채도 −18% · 대비 +20%(보스) / −10% · +12%(몬스터)
  const ds=boss?.82:.9,ct=boss?1.2:1.12;
  r=lum+(r-lum)*ds;g=lum+(g-lum)*ds;b=lum+(b-lum)*ds;
  r=118+(r-128)*ct;g=118+(g-128)*ct;b=118+(b-128)*ct;
  r*=s;g*=s;b*=s;
  // 분할 색조: 그늘은 푸른 보라, 빛은 따뜻하게
  const sh=Math.max(0,1-s)*1.4*k,hi=Math.max(0,s-1)*1.2*k;
  const tq=boss?.3:.22;r=r*(1-sh*tq)+26*sh*tq+hi*16;g=g*(1-sh*tq)+14*sh*tq+hi*9;b=b*(1-sh*tq)+56*sh*tq-hi*4;
  d[i]=r;d[i+1]=g;d[i+2]=b
 }
 r11GradeN++
}
window.SIEGE_DOT_GRADE=function(o,key,kind){
 if(kind==='boss'&&typeof r11GemFrames==='function'&&r11GemFrames(key,o))return; // 제미나이 원화로 바꾼 보스는 이미 손질된 그림
 if(kind==='boss'){for(const an of o.anims||[])for(const f of (o.frames&&o.frames[an])||[])r11GradeFrame(f.d,f.w,f.h,1)}
 else if(o&&o.d)r11GradeFrame(o.d,o.w,o.h,0)
};
