#!/usr/bin/env node
// node tests/east36.cjs dist/maps/iksan.js [--cpu]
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
  [21372,3,"마동 354-10","서동로5길 69","왼쪽",208,1588,[4647,4906],203,null,4,[4,3,2]],
  [21388,2,"마동 356-6","마동 356-6","왼쪽",210,1588,[7009],203,7009,1,[1,2,3]],
  [21479,2,"마동 365-3","서동로30길 2","오른쪽",1,1903,[4343,7485,8230],222,null,2,[2]],
  [21482,1,"마동 365-5","서동로30길 4","오른쪽",2,1903,[6728],222,null,1,[1]],
  [21484,4,"마동 365-7","마동 365-7","오른쪽",6,1903,[],222,null,4,[4,0]],
  [21486,1,"마동 365-9","서동로30길 8-1","오른쪽",9,1903,[6315],222,null,1,[1]],
  [21432,2,"마동 362-1","마동 362-1","왼쪽",164,1599,[],199,null,2,[2]],
  [21433,2,"마동 362-2","마동 362-2","왼쪽",169,1599,[],199,null,2,[2,1,0]],
  [20431,1,"마동 98-14","마동 98-14","왼쪽",27,1561,[],435,null,1,[1]],
  [20430,2,"마동 98-13","마동 98-13","왼쪽",29,1561,[],435,null,2,[2]],
  [20429,0,"마동 98-1","중앙로33길 8-41","왼쪽",31,1561,[6652],435,null,0,[0]],
  [21443,2,"마동 362-9","중앙로33길 8-34","오른쪽",26,1561,[7683],435,7683,2,[2]],
  [21445,2,"마동 362-11","마동 362-11","오른쪽",28,1561,[],435,null,2,[2]],
  [21447,2,"마동 362-13","중앙로33길 8-40","오른쪽",30,1561,[8206],435,null,2,[2]]
 ]
 const geo={},painted=new Set(),rows=[]
 for(const [i,j,lot,addr,side,step,road,stores,key,expected,original,edges] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [idx,r]=sourceRuns[key][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(original))
  assert.deepEqual((F.shops[i]||[]).map(t=>t[2]).sort(),stores)
  const model=shopModel25.get(i)
  assert(model.walls.has(j));assert.deepEqual([...model.walls],edges)
  for(let h of model.walls)painted.add(i+'-'+h)
  const draw=model.draw
  model.draw=(...args)=>{
   const first=ptr
   draw(...args)
   const stride=cpu?19:27
   assert.equal((ptr-first)%stride,0)
   assert(ptr-first>stride*18&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride
   for(let p=first;p<ptr;p+=stride){
    for(let q of cpu?[0,9,14]:[0,9,18])rows.push([i,road,buf[p+q],buf[p+q+2],buf[p+q+1]])
   }
  }
 }
 assert.equal(painted.size,21);for(let spot of ['21372-3','21433-0','21484-4'])assert(painted.has(spot))
 resize();buildCity14()
 const roads=new Map(paintedRoads52.map(r=>[r.id,r]))
 const gap=(id,x,z)=>{
  const road=roads.get(id)
  let best=Infinity
  for(let i=2;i<road.a.length;i+=2){
   const u=road.a[i-2],v=road.a[i-1],dx=road.a[i]-u,dz=road.a[i+1]-v
   const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1)
   best=min(best,hypot(x-u-t*dx,z-v-t*dz))
  }
  return best-road.w*.5
 }
 const clear={}
 for(const [i,id,x,z] of rows)clear[i]=min(clear[i]??Infinity,gap(id,x,z))
 for(const [i,id,x,z] of rows){
  for(let k of [1588,1640,1808,1903,2243,1791,1606,1561,1599,1613])clear[i]=min(clear[i],gap(k,x,z))
 }
 const total=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(total<5500)
 console.log({cpu,geo,frontages:painted.size,clear,total})
 for(const [i,j,lot,addr,side,step,road,stores,code,expected] of sites){
  assert(geo[i]>18)
  const group=panels.filter(p=>p.index===i)
  if(expected){
   const sign=group.filter(p=>p.idStore===expected)
   assert.equal(sign.length,1)
   assert(sign[0].siteText.length>=2)
  }
  if(i===21372||i===21482||i===20431)assert(group.length>=2)
  if(i===21388)assert(group.some(p=>p.siteText==='약'))
  if(i===21484)assert(group.some(p=>p.siteText==='에코빌'))
  assert(!group.some(p=>p.idStore&&!expected))
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,j)
  for(const p of group.filter(p=>p.streetShop27)){
   const e=sectionOf(face,i===21484?0:j)
   const dx=p.x-e.x,dz=p.z-e.z
   assert(dx*e.dz-dz*e.dx>.25)
   assert(Math.abs(dx*e.dx+dz*e.dz)+p.w/2<e.l/2)
   assert(p.y+p.h/2<roofs[i])
  }
  const key=mapRoadStep('road-'+code+'-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  assert(Math.hypot(cam.x-e.x,cam.z-e.z)<.05)
  assert(clear[i]>.5,'road gap '+i)
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
