#!/usr/bin/env node
// node tests/west36.cjs dist/maps/iksan.js [--cpu]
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
  [6314, 1, "영등동 851-7", "영등동 851-7", "왼쪽", 2, 61, [3969, 3970], [1, 2], 148],
  [7193, 2, "어양동 638-4", "어양동 638-4", "왼쪽", 18, 62, [1401], [2], 149],
  [7200, 0, "어양동 639-4", "어양동 639-4", "오른쪽", 19, 62, [1878, 1879, 1880, 1881], [0], 149],
  [7194, 1, "어양동 638-5", "어양동 638-5", "왼쪽", 20, 62, [1402, 1403], [1], 149],
  [7201, 0, "어양동 639-5", "어양동 639-5", "오른쪽", 21, 62, [1874, 1875], [0], 149],
  [7195, 1, "어양동 638-6", "어양동 638-6", "왼쪽", 22, 62, [1404], [1], 149],
  [7202, 0, "어양동 639-6", "어양동 639-6", "오른쪽", 23, 62, [1872, 1873], [0], 149],
  [7203, 0, "어양동 639-7", "어양동 639-7", "오른쪽", 24, 62, [1868, 1869, 1870], [0, 1, 2, 5], 149],
  [7309, 6, "어양동 651-1", "어양동 651-1", "오른쪽", 26, 62, [1865, 1866, 1867], [6], 149],
  [7310, 7, "어양동 651-2", "어양동 651-2", "오른쪽", 28, 62, [1863, 1864], [7], 149],
  [7301, 1, "어양동 650-2", "어양동 650-2", "왼쪽", 29, 62, [], [1], 149],
  [7302, 1, "어양동 650-3", "어양동 650-3", "왼쪽", 31, 62, [1405, 1406, 1407], [1], 149],
  [7312, 2, "어양동 651-4", "어양동 651-4", "오른쪽", 32, 62, [1857], [2, 3], 149],
  [7303, 1, "어양동 650-4", "어양동 650-4", "왼쪽", 33, 62, [1408, 1410, 1411], [1], 149],
  [7304, 0, "어양동 650-5", "어양동 650-5", "왼쪽", 34, 62, [1412, 1413], [0], 149],
  [7305, 2, "어양동 650-6", "어양동 650-6", "왼쪽", 35, 62, [1414, 1415, 1416, 1417], [2], 149]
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
 for(const [i,j,lot,addr,side,step,road,keys,edges,roadGroup] of sites){
  assert(geo[i]>25,'mesh '+i)
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),keys)
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,edges[0])
  for(const p of group.filter(p=>p.streetShop27)){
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
   const u=i===7203&&id===5?edge.l*.25:0
   const X=edge.x+u*edge.dx,Z=edge.z+u*edge.dz
   const x=X+edge.dz*d,z=Z-edge.dx*d
   const Y=roofs[i]-b[4]+(i===7200?5.18:1.692)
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
 assert.deepEqual([...seen].sort(),[1401,1403,1407,1410,1416,1868,1869])
 assert(panels.some(p=>p.index===7305&&p.idStore===1416&&p.siteText==='SBS 노래방'))
 for(const [i,text] of [[7203,'새벽시장'],[7309,'병천 황토방 순대'],[7195,'박인성치과의원'],[7304,'MARLEY COFFEE']])assert(panels.some(p=>p.index===i&&p.siteText===text))
 // Fit at the dental sign. West-facing cube, 768px across. The red
 // awning belongs to the receding bay beyond the two bright exhausts.
 function westPixel(i,j){
  const b=D.buildings[i][8],sx=b[2*j]+547.93,sz=b[2*j+1]-420.30
  return 384*(1+Math.tan(Math.atan2(-sz,-sx)+.0669))
 }
 for(const [i,j,px] of [[7195,2,690],[7194,2,509],[7202,0,89],[7201,0,265],[7200,0,314]]){
  assert(Math.abs(westPixel(i,j)-px)<12,'west face '+i)
 }
 assert(westPixel(7200,1)>westPixel(7201,0))
 assert(westPixel(7193,3)<westPixel(7194,2))
 const triangles=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(triangles<=5000)
 assert(ptr<=buf.length);console.log({total:ptr/(cpu?19:27),cpu,geo,triangles,stores:seen.size,near})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
