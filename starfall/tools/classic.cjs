// Derive game animation layers from the paid SIEGE sprites without changing
// the source files. Each opaque source pixel belongs to exactly one layer.
const {loadImage,createCanvas}=require('@napi-rs/canvas')
const fs=require('fs')
const jobs=['knight','wizard','bowman']
function equipment(job,x,y){
 if(job===0) return (x>=50&&x<56&&y>=84&&y<98)||(x>=56&&y>=88&&y<106&&(y<98||x>=76||y<100))||(x<34&&y>=84&&y<92)
 if(job===1) return (x>=84&&y<41)||(x>=88&&y>=40&&y<64)||(x>=86&&y>=64&&y<76)||(x>=84&&y>=76&&y<96)||(x>=84&&y>=96)
 return (x>=82&&y<62&&y>=40&&x<118)||(y>=62&&y<72&&x>=88)||(y>=72&&y<82&&x>=86)||(y>=82&&y<98&&x>=88)
}
async function split(job){
 const raw=await loadImage('art/pl_'+jobs[job]+'_df.png')
 if(raw.width!==128||raw.height!==128)throw Error('Unexpected source bounds')
 const tile=()=>createCanvas(128,128).getContext('2d')
 const ctx=tile()
 ctx.drawImage(raw,0,0)
 const original=ctx.getImageData(0,0,128,128)
 const parts=['torso','gear','leftfoot','rightfoot'].map(name=>({name,ctx:tile(),pixels:ctx.createImageData(128,128)}))
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const i=(128*y+x)*4
  if(!original.data[i+3])continue
  const foot=job===0?y>=102:job===1?y>=110&&x>=40&&x<78:y>=103&&x>=43
  const n=equipment(job,x,y)?1:foot?(x<59?2:3):0
  parts[n].pixels.data.set(original.data.subarray(i,i+4),i)
 }
 ctx.clearRect(0,0,128,128)
 for(const part of parts){
  part.ctx.putImageData(part.pixels,0,0)
  ctx.drawImage(part.ctx.canvas,0,0)
  fs.writeFileSync('art/'+part.name+job+'.png',part.ctx.canvas.toBuffer('image/png'))
 }
 const rebuilt=ctx.getImageData(0,0,128,128)
 if(!rebuilt.data.every((c,i)=>c===original.data[i]))throw Error('Pose mismatch '+jobs[job])
 console.log(jobs[job]+' exact resting pose')
}
Promise.all(jobs.map((_,i)=>split(i))).catch(e=>{console.error(e);process.exitCode=1})
