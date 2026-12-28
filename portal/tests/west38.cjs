#!/usr/bin/env node
// node tests/west38.cjs dist/maps/iksan.js [--cpu]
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
  [5786, 3, "영등동 770-2", "무왕로 1060", "오른쪽", 285, 1040, [3289, 3290, 3291, 3292], [3], 0],
  [5787, 5, "영등동 770-3", "무왕로 1062", "오른쪽", 286, 1040, [3293, 3294, 3295, 3296], [5], 0],
  [6164, 9, "영등동 833-15", "영등동 833-15", "왼쪽", 287, 1040, [], [9], 0],
  [5788, 2, "영등동 770-4", "무왕로 1064", "오른쪽", 288, 1040, [3298, 3299], [2], 0],
  [5789, 0, "영등동 770-5", "영등동 770-5", "오른쪽", 289, 1040, [], [0], 0],
  [5790, 3, "영등동 770-6", "무왕로 1068", "오른쪽", 290, 1040, [3300, 3301, 3302, 3303], [3], 0],
  [6186, 6, "영등동 837-1", "영등동 837-1", "왼쪽", 291, 1040, [], [6, 7], 0],
  [5791, 0, "영등동 770-7", "무왕로 1072", "오른쪽", 292, 1040, [3309, 3310, 3311, 3312], [0], 0],
  [6187, 0, "영등동 837-2", "무왕로 1071", "왼쪽", 293, 1040, [3304, 3305, 3306, 3307, 3308], [0], 0],
  [6188, 0, "영등동 837-3", "영등동 837-3", "왼쪽", 295, 1040, [], [0], 0],
  [5793, 0, "영등동 770-9", "무왕로 1074", "오른쪽", 296, 1040, [3313, 3314], [0], 0],
  [6189, 2, "영등동 837-4", "무왕로 1075", "왼쪽", 297, 1040, [3315, 3316, 3317], [2], 0],
  [5794, 0, "영등동 770-10", "무왕로 1078", "오른쪽", 298, 1040, [3318, 3319, 3320], [0], 0],
  [5795, 4, "영등동 770-11", "영등동 770-11", "오른쪽", 299, 1039, [3519, 3520, 3521, 3522], [4], 0],
  [6143, 0, "영등동 831-2", "무왕로9길 7", "오른쪽", 6, 95, [3606, 3607, 3608, 3629, 3630, 3631, 3632, 3633], [0, 1], 141],
  [6141, 11, "영등동 830-7", "영등동 830-7", "왼쪽", 7, 95, [2618, 2619, 2620, 2621], [11, 10], 141],
  [6157, 5, "영등동 833-1", "영등동 833-1", "오른쪽", 8, 295, [2628, 2629, 2630, 2631, 2632], [5], 141]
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
  const model=(i===5795?extraWest37:shopModel25).get(i),draw=model.draw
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
  for(const p of group.filter(p=>i===5795?p.westAnnex37:p.streetShop27)){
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
   const u=i===6143&&id===0?edge.l*.461:0
   const X=edge.x+u*edge.dx,Z=edge.z+u*edge.dz
   const x=X+edge.dz*d,z=Z-edge.dx*d
   const Y=roofs[i]-b[4]+(1.692)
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
 assert.deepEqual([...shopModel25.get(5795).walls],[10,9])
 assert.deepEqual([...shopModel25.get(5792).walls],[2])
 assert.equal(panels.filter(p=>p.index===5795&&p.idStore===3522).length,1)
 for(const [i,txt]of [[5786,'kt'],[5787,'Papageno'],[5788,'OLENS'],[5789,'원광새마을금고'],[5790,'BURGER KING'],[5791,'MRI  CT'],[5793,'GS25'],[5794,'연어판다'],[5795,'Kodak'],[6141,'PC'],[6143,'본죽 & 비빔밥'],[6164,'NH'],[6186,'본 안과'],[6187,'우리들 안과 의원  2F'],[6188,'웅진씽크빅'],[6189,'MLB']])assert(panels.some(p=>p.index===i&&p.siteText===txt))
 assert.equal(sites.length,17)
 assert.equal(sites.reduce((n,s)=>n+s[7].length,0),52)
 assert.equal(sites.reduce((n,s)=>n+s[8].length,0),20)
 assert.deepEqual([...seen].sort(),sites.flatMap(([i,,,,,,,,edges])=>
  i===5795?[]:(F.shops[i]||[]).filter(s=>edges.includes(s[0])).map(s=>s[2])).sort())
 assert.equal(seen.size,36)
 for(const [i,j,lot,addr,side,step,road,keys,edges,g] of sites) {
  const ref=stand36(...sourceRuns[g][step])
  if(i===5791&&!ref)continue // Original road entry has no safe eye position. Aerial view tested above.
  assert(ref,'front-'+g+'-'+step)
  const key=mapRoadStep('road-'+g+'-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key,true)&&eye?.road36)
  assert(Math.hypot(eye.x-ref.x,eye.z-ref.z)<.01)
  assert(Number.isFinite(ref.x+ref.z+ref.y+ref.a+ref.e+ref.zoom))
  assert.equal(ref.agl,1.75)
 }
 // The south and north photos from August 2023 share their horizontal vanishing point.
 for(const [i,j,px] of [[5789,1,221],[5789,0,496],[6186,0,424],[6186,7,502]]){
  const v=D.buildings[i][8],x=v[2*j],z=v[2*j+1]
  const u=310*(1+Math.tan(Math.atan2(z-398.112,x+945.9463)-1.553014))
  assert(Math.abs(u-px)<1.5,'corner '+i+' '+j)
 }
 const triangles=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(triangles<=5000)
 assert(ptr<=buf.length);console.log({total:ptr/(cpu?19:27),cpu,geo,triangles,stores:seen.size,near})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
