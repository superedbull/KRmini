// Both static mesh builders run without a browser or a network connection.
const fs=require('node:fs'), assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {createHash}=require('node:crypto')
if(process.argv[2]!=='--probe'){
 const probe=k=>JSON.parse(execFileSync(process.execPath,[__filename,'--probe',k],{encoding:'utf8'}))
 const gpu=probe('gpu'),cpu=probe('cpu'),original=probe('source')
 assert.deepEqual(cpu,gpu,'CPU and GPU geometry')
 assert.equal(original.seed,gpu.seed,'other lots must retain their finishes')
 console.log('Changin shops: both builders, '+gpu.count+' faces, 4 lots, map search, signage, picking and source restoration passed.')
 process.exit(0)
}
const mode=process.argv[3],source=mode==='source'
const engine=fs.readFileSync(process.env.SHOP_MAP||__dirname+'/../dist/maps/iksan.js','utf8')
const end=engine.lastIndexOf('})();')
assert(end>0)
const noop=()=>{},ctx=new Proxy({
  measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,
  getImageData:()=>({data:new Uint8Array(64)})},{get:(o,k)=>o[k]||noop})
function element(){
  return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&mode!=='cpu'?{}:null,remove:noop,after:noop,
    append:noop,blur:noop,replaceChildren:noop,addEventListener:noop,insertAdjacentHTML:noop}
}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,
  getElementById:id=>nodes[id]??=element(),body:element(),addEventListener:noop}
const location={hash:'',search:source?'?footprints=1':''},Option=function(){},Path2D=function(){}
const innerWidth=390,innerHeight=740,devicePixelRatio=2.625,requestAnimationFrame=noop,navigator={}
const matchMedia=()=>({matches:true}),window={...element(),matchMedia,cityUI:{bind:noop,select:noop}}
const marker='join(bottom,face,special?pearl:wall,.99)'
assert.equal(engine.split(marker).length,2)
let watch
const checks=String.raw`
{
 const records=[
  [12396,4051525644,'익산종합기계',87.3425],
  [12395,2111735038,'대림·효성 오토바이',58.652],
  [12499,1605937775,'전국연합가전',93.525],
  [12458,3664893229,'',21]
 ]
 const ranges=new Map(),original=finishShop15
 watch=(i,bottom,face,start)=>{
  if(!shopRow15.has(i))return
  assert(!ranges.has(i))
  ranges.set(i,{start})
  for(let j=0;j<4;j++)for(let n=0;n<=160;n++){
   const a=bottom[j],b=bottom[(j+1)%4],t=n/160
   const h=altitude(mix(a[0],b[0],t),mix(a[2],b[2],t))
   assert(mix(a[1],b[1],t)<h-.2&&face[j][1]>h+2.7,'ground gap B'+i)
  }
 }
 finishShop15=(i,u,face)=>{
  original(i,u,face)
  ranges.get(i).end=ptr
 }
 resize();buildCity14()
 assert.equal(shopRow15.size,source?0:4)
 assert.equal(ranges.size,source?0:4)
 const stride=cpuBase14?19:27,hash=createHash('sha256')
 let count=0
 for(const [i,signature,name,area] of records){
  const b=D.buildings[i],u=shopRow15.get(i),raw=source?b:u.raw
  assert.equal(hashText(JSON.stringify(raw)),signature)
  assert(!retiredParts.has(i)&&!roadReviewHolds.has(i))
  const entry=registry.find(p=>p.b===i)
  assert(entry)
  const labels=panels.filter(p=>p.index===i)
  if(source){
   assert.equal(entry.name,b[14]);assert(!labels.length)
   continue
  }
  assert.deepEqual(b.slice(14),raw.slice(14))
  assert.equal(entry.name,name||raw[14])
  assert(sourceInfo(i).includes('추정'))
  assert.equal(b[13],4)
  assert(abs(b[10]*b[11]-area)<.001)
  assert.equal(roofs[i],altitude(b[2],b[3])+b[4])
  assert(!facadeRows.some(p=>p.i===i))
  assert.equal(labels.length,name?1:0)
  for(const p of labels){
   assert.equal(p.siteText,name)
   assert(p.dz*cos(.324)-p.dx*sin(.324)>.999)
   const text=[]
   drawBoard(p,{width:512,getContext:()=>new Proxy({fillText:c=>text.push(c)},{get:(q,k)=>q[k]||noop})})
   assert.deepEqual(text,[name,name])
  }
  const {start,end}=ranges.get(i)
  assert(end>start)
  count+=(end-start)/stride
  let high=-Infinity
  for(let j=start;j<end;j+=stride){
   const triangle=[0,9,stride===19?14:18].map(k=>[buf[j+k],buf[j+k+1],buf[j+k+2]])
   for(const [x,y,z] of triangle){
    assert(Number.isFinite(x+y+z))
    high=max(high,y)
    const east=(x+3618.69)*cos(.324)+(z-2806.66)*sin(.324)
    const south=(z-2806.66)*cos(.324)-(x+3618.69)*sin(.324)
    assert(east<12&&south>=u.T-.001&&south<=u.B+.001,'B'+i+' crossed a neighbouring frontage')
   }
   hash.update(triangle.map(p=>p.join(',')).sort().join('|')+';')
  }
  assert(abs(high-entry.y)<.001,'roof B'+i)
  for(const x of [u.L+.08,u.R-.08])for(const z of [u.T+.08,u.B-.08])assert(hitsLot(...shopAt15(x,z),.03))
  cam={x:b[2],z:b[3],a:-1.247,e:1.53,k:12,lift:4,px:0,py:0}
  limit();prepareCamera()
  assert.equal(buildingAt(...project(b[2],entry.y,b[3])),i)
 }
 if(source)return {seed}
 assert(count>500&&count<3000)
 assert.equal(hashText(JSON.stringify(D.buildings[12462])),1871072505)
 for(const [u,v] of [[5,-1.72],[3,18.02],[.98,23],[0,26.93],[10,6],[15,10]])assert(!hitsLot(...shopAt15(u,v),.046))
 for(const id of [2118,2274]){
  const r=paintedRoads52.find(q=>q.id===id),a=r.a
  let samples=0
  for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,n=ceil(hypot(dx,dz)*8)
   for(let k=0;k<=n;k++){
    const X=x+dx*k/n,Z=z+dz*k/n
    const u=(X+3618.69)*cos(.324)+(Z-2806.66)*sin(.324)
    const v=(Z-2806.66)*cos(.324)-(X+3618.69)*sin(.324)
    if(id===2118?v< -1.48||v>18:u< -3.75||u>9)continue
    if(hypot(X+3618,Z-2816)>40)continue
    assert(!hitsLot(X,Z,r.w*.5),'road contact R'+id)
    samples++
   }
  }
  assert(samples>80)
 }
 let strokes=0
 const canvas=new Proxy({stroke(){strokes++}},{get:(t,k)=>t[k]||noop})
 shopPaving15(canvas,1);assert.equal(strokes,0)
 shopPaving15(canvas,5);assert.equal(strokes,1)
 return {seed,count,digest:hash.digest('hex')}
}
`
try {
 const body=engine.slice(0,end).replace(marker,'(watch(i,bottom,face,ptr),'+marker+')')
 process.stdout.write(JSON.stringify(eval(body+checks+'\n})();')))
}catch(e){console.error(e.stack.slice(0,900));process.exitCode=1}
