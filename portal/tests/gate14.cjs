// Both static mesh builders run without a browser or a network connection.
const fs=require('node:fs'), assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {createHash}=require('node:crypto')
if(process.argv[2]!=='--probe'){
 const probe=k=>JSON.parse(execFileSync(process.execPath,[__filename,'--probe',k],{encoding:'utf8'}))
 const gpu=probe('gpu'),cpu=probe('cpu'),original=probe('source')
 assert.deepEqual(cpu,gpu,'CPU and GPU geometry')
 assert.equal(original.seed,gpu.seed,'other lots must retain their finishes')
 console.log('Iksan sanctuary gate: both builders, '+gpu.count+' faces, 3 passages, map search, signage, picking and source restoration passed.')
 process.exit(0)
}
const mode=process.argv[3],source=mode==='source'
const engine=fs.readFileSync(process.env.GATE_MAP||__dirname+'/../dist/maps/iksan.js','utf8')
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
const plan=require('../detail/gate14.json').paths['2785']
const checks=String.raw`
{
 const id=34908,raw=D.buildings[id],original=wonGate14
 let from=-1,to
 wonGate14=()=>{
  assert.equal(from,-1,'duplicate gate')
  from=ptr;original();to=ptr
 }
 resize();buildCity14()
 assert.equal(hashText(JSON.stringify(raw)),1869752718)
 assert(!roadReviewHolds.has(id)&&!retiredParts.has(id))
 const entry=registry.find(p=>p.b===id)
 assert(entry)
 const road=paintedRoads52.find(p=>p.id===2785)
 assert.deepEqual(road.a,source?plan.before:plan.after)
 assert.equal(road.w,3.53)
 assert.deepEqual(road.a.slice(0,4),plan.before.slice(0,4))
 assert.deepEqual(road.a.slice(-20),plan.before.slice(-20))
 const labels=panels.filter(p=>p.index===id)
 if(source){
  assert(!gate14&&from===-1)
  assert(hitsLot(raw[2],raw[3],.3))
  assert.equal(entry.name,raw[14])
  assert(!labels.length)
  return {seed}
 }
 assert.equal(raw,gate14.raw)
 assert(!facadeRows.some(p=>p.i===id))
 assert.equal(entry.name,'원불교 익산성지 정문')
 assert(entry.key.includes('원불교중앙총부')&&!entry.key.includes('단독주택'))
 assert(sourceInfo(id).includes('추정'))
 assert.deepEqual(labels.map(p=>p.siteText),['圓佛敎益山聖地','원불교중앙총부'])
 const {at,base,poles,a}=gate14
 for(const p of labels){
  assert(p.dz*(-sin(a))-p.dx*cos(a)>.99)
  const chars=[]
  drawBoard(p,{width:512,getContext:()=>new Proxy({fillText:c=>chars.push(c)},{get:(q,k)=>q[k]||noop})})
  assert.equal(chars.join(''),p.siteText)
 }
 assert.equal(poles.length,8)
 assert(gate14.trees.length>=8,'gate trees '+gate14.trees.length)
 for(const [x,z,r] of gate14.trees)assert(!hitsLot(x,z,r))
 assert(hitsLot(...at(12.75,-1.08),.25))
 const panels14=[]
 gateCourt14(ctx,()=>true,(p,w,c,fill)=>{if(fill)panels14.push(c)},4)
 assert.equal(panels14.length,4)
 for(const pair of [...poles,...gate14.walls])assert(hitsLot(...at(...pair),.1))
 for(const u of [-5.62,5.62])for(let v=-4;v<=4;v+=.08)assert(!hitsLot(...at(u,v),1.19))
 const aa=road.a
 for(let k=2;k<aa.length;k+=2){
  const x=aa[k-2],z=aa[k-1],dx=aa[k]-x,dz=aa[k+1]-z
  if(hypot(x-raw[2],z-raw[3])>24)continue
  const n=ceil(hypot(dx,dz)*20),turn=Math.atan2(dz,dx)
  for(let j=0;j<=n;j++){
   const X=x+j*dx/n,Z=z+j*dz/n
   assert(!hitsLot(X,Z,road.w*.5),'pavement')
   for(const bus of [false,true])assert(!vehicleClips(X,Z,turn,bus,false),'vehicle')
  }
 }
 const stride=cpuBase14?19:27,hash=createHash('sha256')
 const count=(to-from)/stride
 assert(count>1500&&count<12500)
 let high=0,under=Infinity
 for(let i=from;i<to;i+=stride){
  const tri=[0,9,stride===19?14:18].map(k=>[buf[i+k],buf[i+k+1],buf[i+k+2]])
  const coords=tri.map(([x,y,z])=>{
   assert(Number.isFinite(x+y+z))
   return [(x+2960.31)*cos(a)+(z+967.98)*sin(a),y-base]
  })
  const u=coords.map(p=>p[0]),h=coords.map(p=>p[1])
  high=max(high,...h)
  for(const [x,w,H] of [[0,3.13,4.4],[-5.62,1.31,3.36],[5.62,1.31,3.36]]){
   if(max(...u)<x-w||min(...u)>x+w)continue
   assert(min(...h)>H,'solid triangle in opening '+x+' '+JSON.stringify(coords))
   if(x===0)under=min(under,...h)
  }
  hash.update(tri.map(p=>p.join(',')).sort().join('|')+';')
 }
 assert(under<4.6&&under>4.4)
 assert(abs(high+base-entry.y)<.01,'roof lookup')
 cam={x:-2960.31,z:-967.98,a:-.987,e:.37,k:13,lift:4.3,px:0,py:0}
 limit();prepareCamera()
 const [x,z]=at(0,3.186)
 assert.equal(buildingAt(...project(x,base+5,z)),id)
 const pre=buf
 releaseScene14({persisted:true})
 assert.equal(buf,pre)
 let released=0
 if(gl)gl.getExtension=key=>key==='WEBGL_lose_context'?{loseContext(){released++}}:null
 releaseScene14({persisted:false})
 releaseScene14({persisted:false})
 assert.equal(released,gl?1:0)
 assert.equal(buf,null)
 return {seed,count,digest:hash.digest('hex')}
}
`
try{process.stdout.write(JSON.stringify(eval(engine.slice(0,end)+checks+'\n})();')))}
catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}
