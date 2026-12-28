#!/usr/bin/env node
// node tests/shop34.cjs dist/maps/iksan.js [--cpu]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
const end=engine.lastIndexOf('})();')
const noop = ()=>{}
const ctx = new Proxy({
  measureText:t=>({width:String(t).length*12}),
  createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  getImageData:()=>({data:new Uint8Array(64)})
}, {get:(obj,key)=>obj[key] || noop})
function element(){
  return {
    dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!cpu?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
function verify(){
 const sites=[
  [11739, 3, "창인동1가 48-2", "창인동1가 48-2", "오른쪽", 303, 2119, [], [3]],
  [24549, 5, "남중동 480-2", "익산대로 222-1", "오른쪽", 334, 2119, [6509], [5]],
  [24419, 5, "남중동 462-13", "남중동 462-13", "왼쪽", 336, 2119, [], [5]],
  [24547, 1, "남중동 479-31", "남중동 479-31", "오른쪽", 340, 2119, [], [1]],
  [24542, 1, "남중동 479-2", "남중동 479-2", "오른쪽", 341, 2119, [], [1]],
  [24545, 1, "남중동 479-10", "익산대로 226-1", "오른쪽", 343, 2119, [5611], [1, 0]],
  [24469, 2, "남중동 469-11", "익산대로 247", "왼쪽", 362, 1710, [6546], [2]],
  [24352, 8, "남중동 455-58", "익산대로 252", "오른쪽", 367, 1710, [4780], [8, 7]],
  [24319, 16, "남중동 455-5", "남중동 455-5", "오른쪽", 382, 2003, [], [3, 4]],
  [23644, 2, "남중동 350-17", "익산대로 286", "오른쪽", 437, 1710, [7081], [2]],
  [23642, 9, "남중동 350-11", "익산대로 285", "왼쪽", 440, 1710, [4431], [9, 10]],
  [23641, 2, "남중동 350-5", "익산대로 288", "오른쪽", 441, 1710, [4316, 5651], [2]],
  [23647, 4, "남중동 350-32", "남중동 350-32", "왼쪽", 443, 1710, [], [4]]
 ]
 const geo={},seen=new Set(),near=[],bounds={}
 // Intersect the centre ray in camera space with the actual triangle stream.
 // The CPU static buffer packs vertices two and three in five floats.
 function hit(data,start,end,step){
  const dx=step===19?14:18
  let z=Infinity
  for(let k=start;k<end;k+=step){
   const x0=data[k]-eye.x,z0=data[k+2]-eye.z
   const x1=data[k+9]-eye.x,z1=data[k+11]-eye.z
   const x2=data[k+dx]-eye.x,z2=data[k+dx+2]-eye.z
   const a=x0*co+z0*si,b=x1*co+z1*si,c=x2*co+z2*si
   if(Math.min(a,b,c)>0||Math.max(a,b,c)<0)continue
   const l0=x0*si-z0*co,l1=x1*si-z1*co,l2=x2*si-z2*co
   const h0=data[k+1]-eye.y,h1=data[k+10]-eye.y,h2=data[k+dx+1]-eye.y
   const f=l0*sp+h0*cp,g=l1*sp+h1*cp,h=l2*sp+h2*cp
   const u=b*h-c*g,v=c*f-a*h,w=a*g-b*f,den=u+v+w
   if(Math.abs(den)<1e-8||u/den<0||v/den<0||w/den<0)continue
   const dep=((l0*u+l1*v+l2*w)*cp-(h0*u+h1*v+h2*w)*sp)/den
   if(dep>.38&&dep<z)z=dep
  }
  return z
 }
 for(const [i,j,lot,addr,side,step,road,keys,edges] of sites){
  const b=D.buildings[i]
  assert.equal(b[14],lot)
  const [idx,r]=sourceRuns[322][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(j))
  assert.deepEqual((F.shops[i]||[]).map(t=>t[2]).sort(),keys)
  const model=shopModel25.get(i),draw=model.draw
  assert.deepEqual([...model.walls],edges)
  model.draw=(...args)=>{
   const first=ptr
   draw(...args)
   const stride=cpu?19:27
   assert.equal((ptr-first)%stride,0)
   assert(ptr-first>stride*25&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride;bounds[i]=[first,ptr]
  }
 }
 resize();buildCity14()
 const basePtr=ptr
 for(const [i,j,lot,addr,side,step,road,keys,edges] of sites){
  assert(geo[i]>25,'mesh '+i)
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),keys)
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,edges[0])
  for(const p of group.filter(p=>p.streetShop27)){
   assert(Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005,'width '+i+' '+p.siteText)
   assert(Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6)
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z),'height '+i+' '+p.siteText)
   if(p.idStore){assert(keys.includes(p.idStore));seen.add(p.idStore)}
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
  const key=mapRoadStep('road-322-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  assert(Math.hypot(cam.x-e.x,cam.z-e.z)<.05,'view '+i)
  if(step===382){
   assert(!shopModel25.get(i).walls.has(16))
   const ref=sectionOf(Array.from({length:4},(_,k)=>[D.buildings[11737][8][k*2],0,D.buildings[11737][8][k*2+1]]),1)
   const projection=([x,,z])=>{
    x-=ref.x;z-=ref.z
    return 384+384*(.952*x+.305*z+4.3)/(.305*x-.952*z-560)
   }
   for(const [k,u] of [[2,248],[3,230],[4,161]])assert(Math.abs(projection(face[k])-u)<3)
   const m=sectionOf(face,4),v=modules.filter(t=>t.i===i&&Math.abs(t.e.dx-m.dx)<1e-7&&Math.abs(t.e.dz-m.dz)<1e-7)
   assert(v.some(t=>t.start===0&&t.end===5&&Math.abs(t.e.l-m.l)<1e-5))
   assert(v.some(t=>t.start===5&&t.end===17&&Math.abs(t.e.l+7-m.l)<1e-5))
  }
  if(cpu)for(const id of edges){
   const edge=sectionOf(face,id),d=step===382?17:(step===343&&id===0?3.8:8.5)
   const u=step===382&&id===4?(7-edge.l)/2:0
   const X=edge.x+u*edge.dx,Z=edge.z+u*edge.dz
   const x=X+edge.dz*d,z=Z-edge.dx*d
   const Y=roofs[i]-b[4]+(step===382?28.7:1.692)
   const y=altitude(x,z)+2.15
   eye={x,z,y,a:Math.atan2(-edge.dz,-edge.dx),e:Math.atan2(y-Y,d),zoom:1}
   prepareCamera()
   assert(view.every(Number.isFinite))
   const [px,py]=project(X,Y,Z)
   assert(Math.hypot(px-width*.5,py-heightPx*.5)<1e-4)
   exteriorDetail(false)
   assert(architecturalMesh.length>0&&architecturalMesh.length%27===0)
   assert(architecturalMesh.every(Number.isFinite))
   const depth=hit(buf,...bounds[i],19)
   const other=hit(architecturalMesh,0,architecturalMesh.length,27)
   assert(Number.isFinite(depth)&&depth<other,i+' j'+id+' overlay '+depth+' / '+other)
   assert.equal(ptr,basePtr)
   near.push([i,id,architecturalMesh.length/27,Math.round(depth*100)/100])
   eye=null
  }
 }
 assert.deepEqual([...seen].sort(),[4316,4431,4780,5611,5651,6509])
 const triangles=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(triangles<=5000)
 assert(ptr<=buf.length);console.log({total:ptr/(cpu?19:27),cpu,geo,triangles,stores:seen.size,near})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
