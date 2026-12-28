#!/usr/bin/env node
// node tests/shop35.cjs dist/maps/iksan.js [--cpu]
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
  [24788, 3, "모현동1가 1-17", "익산대로 303-2", "왼쪽", 480, 1710, [4852, 5769, 7333], [3]],
  [24787, 1, "모현동1가 1-16", "익산대로 309", "왼쪽", 484, 1710, [7374, 7379, 8347], [1]],
  [24783, 2, "모현동1가 1", "익산대로 311", "왼쪽", 486, 1710, [5056], [2]],
  [24119, 1, "남중동 379-2", "남중동 379-2", "오른쪽", 487, 1710, [], [1]],
  [24938, 1, "모현동1가 13-194", "익산대로 316", "오른쪽", 495, 1710, [5977], [1]],
  [24893, 3, "모현동1가 13-123", "모현동1가 13-123", "왼쪽", 497, 1710, [], [3]],
  [24940, 2, "모현동1가 13-194", "모현동1가 13-194", "오른쪽", 500, 1710, [], [2]],
  [24912, 2, "모현동1가 13-153", "익산대로 318", "오른쪽", 507, 1710, [4922], [2]]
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
  if(cpu)for(const id of edges){
   const edge=sectionOf(face,id),d=8.5
   const u=0
   const X=edge.x+u*edge.dx,Z=edge.z+u*edge.dz
   const x=X+edge.dz*d,z=Z-edge.dx*d
   const Y=roofs[i]-b[4]+1.692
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
 assert.deepEqual([...seen].sort(),[4852,4922,5769,5977,7333,7374,7379,8347])
 // Reproject the shops on the opposite side of the road to the
 // respective public 768px cube faces. Positive s runs north.
 const ref=D.buildings[24893][8]
 const e=sectionOf(Array.from({length:ref.length/2},(_,k)=>[ref[k*2],0,ref[k*2+1]]),3)
 const project35=(i,j,north=false)=>{
  const b=D.buildings[i][8],x=b[j*2]-e.x,z=b[j*2+1]-e.z
  const s=-x*e.dx-z*e.dz-1.374,y=x*e.dz-z*e.dx-9.566,a=-.0656
  const X=y*cos(a)+s*sin(a),S=s*cos(a)-y*sin(a)
  return north?500+500*X/S:384-384*S/X
 }
 for(const [i,j,pixel] of [[24893,3,629],[24940,2,274],[24940,3,27]]){
  assert(Math.abs(project35(i,j)-pixel)<3,'street match '+i)
 }
 const south=[1,2].map(j=>project35(24938,j)),north=[2,3].map(j=>project35(24940,j))
 assert(Math.min(...south)>Math.max(...north)+30)
 assert(Math.min(...south)>305&&Math.max(...south)<510)
 const hardware=[2,3].map(j=>project35(24912,j,true))
 assert(hardware[0]>830&&hardware[0]<877&&hardware[1]>710&&hardware[1]<748)
 for(const [id,b] of [[5977,24938],[4922,24912]])assert(panels.some(p=>p.index===b&&p.idStore===id&&p.directory34))
 assert(panels.some(p=>p.index===24940&&!p.idStore&&p.siteText==='현대중고센터'))
 const triangles=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(triangles<=5000)
 assert(ptr<=buf.length);console.log({total:ptr/(cpu?19:27),cpu,geo,triangles,stores:seen.size,near})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
