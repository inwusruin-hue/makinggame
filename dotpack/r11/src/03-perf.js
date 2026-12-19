// ---- 60fps 다듬기: 자주 찍는 빛 그림(glow)을 ImageBitmap 으로 바꿔 찍기
//  캔버스를 그대로 drawImage 하면 브라우저가 매번 복사본(스냅샷)을 만들 수 있어 느림(도트팩 굽기에서 확인한 것과 같은 이유)
//  원래 glow 의 모양·크기·투명도는 그대로, 그림 원본만 비트맵으로
var r11GlowBM={},r11PerfOn=true;
glow=(o=>function(x,y,r,col,opacity=.75,sy=1){
 if(!r11PerfOn)return o.apply(this,arguments);
 if(mode==="play"&&r>130)r=min(156,r*.71);
 if(!cache[col]&&mode==="play")col=accents[role];
 const bm=r11GlowBM[col];
 if(!bm){
  o.call(this,x,y,r,col,opacity,sy);                       // 처음엔 원래대로(캔버스 캐시 생성)
  if(cache[col]&&bm===undefined&&typeof createImageBitmap==='function'){r11GlowBM[col]=null;createImageBitmap(cache[col]).then(b=>{r11GlowBM[col]=b},()=>{delete r11GlowBM[col]})}
  return
 }
 const al=c.globalAlpha;c.globalAlpha*=clamp(opacity,0,1);c.drawImage(bm,x-r,y-r*sy,r*2,r*2*sy);c.globalAlpha=al
})(glow);
