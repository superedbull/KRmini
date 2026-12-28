#!/usr/bin/env node
// node tests/west37.cjs dist/maps/iksan.js [--cpu]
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
  [5792, 2, "영등동 770-8", "영등동 770-8", "오른쪽", 294, 1040, [], [2], 0],
  [6250, 7, "영등동 845-1", "무왕로 1083", "왼쪽", 301, 1041, [3326], [7], 0],
  [6336, 4, "영등동 856-2", "무왕로 1109", "왼쪽", 328, 1130, [3367], [4], 0],
  [6343, 1, "영등동 857-1", "영등동 857-1", "왼쪽", 0, 62, [3321, 3322, 3323, 3324, 3325], [1, 3], 149],
  [6344, 2, "영등동 857-2", "영등동 857-2", "왼쪽", 2, 62, [3327, 3328, 3329], [2], 149],
  [6345, 2, "영등동 857-3", "영등동 857-3", "왼쪽", 3, 62, [3334, 3335, 3336, 3337, 3338, 3339], [2], 149],
  [6271, 6, "영등동 847-1", "무왕로15길 18-2", "왼쪽", 21, 595, [3480, 3481], [6], 146],
  [6230, 5, "영등동 843-5", "무왕로15길 15", "오른쪽", 22, 595, [3471], [5], 146],
  [6280, 2, "영등동 847-10", "무왕로15길 16", "왼쪽", 23, 595, [3472, 3473], [2], 146],
  [6231, 5, "영등동 843-6", "무왕로15길 13", "오른쪽", 24, 595, [3469, 3470], [5], 146],
  [6279, 3, "영등동 847-9", "무왕로15길 12-1", "왼쪽", 25, 595, [3467], [3], 146],
  [5796, 0, "영등동 770-12", "영등동 770-12", "왼쪽", 14, 509, [4175, 4176, 4177, 4178, 4179], [0], 147],
  [5795, 10, "영등동 770-11", "무왕로16길 4", "왼쪽", 15, 509, [3519, 3520, 3521, 3522], [10, 9], 147]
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
 for(const [i,j,lot,addr,side,step,road,keys,edges,roadGroup] of sites){
  const b=D.buildings[i]
  assert.equal(b[14],lot)
  const [idx,r]=sourceRuns[roadGroup][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(j))
  assert.deepEqual((F.shops[i]||[]).map(t=>t[2]).sort(),keys)
  const model=(i===6336?extraWest37:shopModel25).get(i),draw=model.draw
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
 for(const [i,j,lot,addr,side,step,road,keys,edges,roadGroup] of sites){
  assert(geo[i]>25,'mesh '+i)
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),keys)
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,edges[0])
  for(const p of group.filter(p=>i===6336?p.westAnnex37:p.streetShop27)){
   assert(Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const e=edges.map(id=>sectionOf(face,id)).find(x=>Math.abs(p.dx-x.dx)+Math.abs(p.dz-x.dz)<1e-6)
   assert(e,'sign face '+i)
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005,'width '+i+' '+p.siteText)
   assert(Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6)
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z),'height '+i+' '+p.siteText)
   if(p.idStore){assert(keys.includes(p.idStore));seen.add(p.idStore)}
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
  const key=mapRoadStep('road-'+roadGroup+'-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  assert(Math.hypot(cam.x-e.x,cam.z-e.z)<.05,'view '+i)
  if(cpu)for(const id of edges){
   const edge=sectionOf(face,id),d=5.5
   const u=0
   const X=edge.x+u*edge.dx,Z=edge.z+u*edge.dz
   const x=X+edge.dz*d,z=Z-edge.dx*d
   const Y=roofs[i]-b[4]+([6344,6345,6271].includes(i)?5.18:1.692)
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
 assert.deepEqual([...shopModel25.get(6336).walls],[5])
 assert.equal(panels.filter(p=>p.index===6336&&p.idStore===3367).length,1)
 for(const [i,txt]of [[6336,'LIFEWORK'],[5792,'OLIVE'],[6250,'A R T B O X'],[5796,'다성학원'],[5795,'T WORLD'],[6343,'어뉴 필라테스'],[6231,'부라보 맥주'],[6280,'인생맥주']])assert(panels.some(p=>p.index===i&&p.siteText===txt))
 assert.deepEqual([...seen].sort(),[3328,3329,3334,3335,3336,3337,3339,3467,3469,3470,3471,3472,3473,3481,3519,3520,3521,3522])
 for(const [i,j,lot,addr,side,step,road,keys,edges,g] of sites) {
  const ref=stand36(...sourceRuns[g][step])
  assert(ref,'front-'+g+'-'+step)
  const key=mapRoadStep('road-'+g+'-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key,true)&&eye?.road36)
  assert(Math.hypot(eye.x-ref.x,eye.z-ref.z)<.01)
  assert(Number.isFinite(ref.x+ref.z+ref.y+ref.a+ref.e+ref.zoom))
  assert.equal(ref.agl,1.75)
 }
 // Reproject the two ends of each wall on the west-facing, 605px cube.
 for(const [i,j,px] of [[5796,1,27],[5796,0,289],[5795,0,385],[5795,10,535]]){
  const v=D.buildings[i][8],x=v[2*j],z=v[2*j+1]
  const u=302.5*(1+Math.tan(Math.atan2(426.45-z,-793.83-x)+.11572))
  assert(Math.abs(u-px)<3,'westward '+i+' '+j)
 }
 const triangles=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(triangles<=5000)
 assert(ptr<=buf.length);console.log({total:ptr/(cpu?19:27),cpu,geo,triangles,stores:seen.size,near})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
