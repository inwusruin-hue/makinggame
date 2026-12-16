// Build a self-contained browser version from the project's restricted
// scalar GDScript gameplay/drawing functions. This isn't a general compiler.
const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),b64=p=>fs.readFileSync(p).toString('base64')
const vars=[],funcs=[]
function convert(src,game){
 let js='',dep=0
 for(const line of src.split('\n')){
  if(!line.trim()||line.startsWith('extends')||line.trim().startsWith('#'))continue
  const n=line.match(/^\t*/)[0].length
  let str=line.trim()
  while(dep>n){dep--;js+='  '.repeat(dep)+'}\n'}
  if(n===0&&game){
   if(str.startsWith('func '))funcs.push(str.split(' ')[1].split('(')[0])
   else vars.push(str.split(' ')[1])
  }
  str=str.replace(/\.size\(\)/g,'.length').replace(/\.append\(/g,'.push(').replace(/func\((\w+)\): return /g,'$1=>').replace(/\band\b/g,'&&').replace(/\bor\b/g,'||').replace(/\bnot /g,'!').replace(/^var /,'let ').replace('commands.clear()','')
  if(str.endsWith(':')){
   dep=n+1
   if(str.startsWith('func '))str=str.slice(0,-1).replace(/^func /,'function ')
   else if(str.startsWith('for ')){
    const [,v,,w]=str.slice(0,-1).split(' ')
    str=(v=='i'||v=='j')?'for(let '+v+'=0;'+v+'<'+w+';'+v+'++)':'for(let '+v+' of '+w+')'
   }
   else if(str=='else:')str='else'
   else str=str.replace(/^(elif|if|while) (.*):$/,(_,k,p)=>(k=='elif'?'else if':k)+'('+p+')')
   str+=' {'
  }else str+=';'
  js+='  '.repeat(n)+str+'\n'
 }
 return js+'}\n'.repeat(dep)
}
const web='const {atan2,sin,cos,abs,floor,ceil,sqrt,min,max,round}=Math, clamp=(x,a,b)=>min(b,max(x,a)), int=Math.trunc,float=Number,str=String,fmod=(x,y)=>x%y;\nfunction make(){\n'+convert(read('src/battle.gd'),true)+'return {'+vars.map(v=>'get '+v+'(){return '+v+'}'+(/^[A-Z]/.test(v)?'':',set '+v+'(z){'+v+'=z}')).join(',')+','+funcs.join(',')+'}}\n'+convert(read('src/main.gd').split('# Scene drawing')[1],false)
const bitmaps={}
for(const [,k,path] of read('src/ink.gd').matchAll(/"(\w+)":preload\("res:\/\/(art\/\w+\.png)"\)/g))bitmaps[k]='data:image/png;base64,'+b64(path)
const sounds=Object.fromEntries(['blade','bow','warn','boom','strike','cast','bell','reward','debris'].map(k=>[k,b64('tools/web/sound/'+k+'.wav')]))
const html=read('tools/web/shell.html').replace('/*GAME*/',()=>web).replace('/*PICS*/',()=>JSON.stringify(bitmaps)).replace('/*SFX*/',()=>JSON.stringify(sounds)).replace('FONTDATA',b64('art/GroveKR.otf')).replace('<!--LICENSE-->','<!--\n'+read('art/GroveKR-LICENSE.txt').replace(/--+/g,'-')+'-->')
new Function(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync(process.argv[2]||'build/index.html',html)
