#!/usr/bin/env node
// node tests/central29.cjs dist/maps/iksan.js [--cpu]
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
  // model, registry edge, displayed edge, lot, registry address, side, step, road, businesses, visible IDs
  [12627,1,1,'중앙동1가 45-3','중앙로 12-23','오른쪽',105,1534,[6761],[]],
  [12641,1,1,'중앙동1가 52-3','중앙로 15-1','왼쪽',149,1544,[7371],[7371]],
  [12644,1,1,'중앙동1가 52-16','중앙로 15-3','왼쪽',154,1544,[5589,5687],[5589]],
  [12684,0,0,'중앙동1가 86','중앙로 22-112','오른쪽',188,1534,[6172,6897,8069],[6172]],
  [12687,3,3,'중앙동1가 86-4','중앙로 22-114','왼쪽',189,1483,[5754],[5754]],
  [12879,8,0,'중앙동3가 26-1','중앙로 28-1','왼쪽',208,1534,[7089],[7089]],
  [12851,1,1,'중앙동3가 7-1','중앙동3가 7-1','왼쪽',218,1480,[],[]]
 ]
 const geo={},painted=new Set(),rows=[]
 for(const [i,j,k,lot,addr,side,step,road,stores] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [idx,r]=sourceRuns[419][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(j))
  assert.deepEqual((F.shops[i]||[]).map(t=>t[2]).sort(),stores)
  const model=shopModel25.get(i)
  assert(model.walls.has(k))
  for(let h of model.walls)painted.add(i+'-'+h)
  const draw=model.draw
  model.draw=(...args)=>{
   const first=ptr
   draw(...args)
   const stride=cpu?19:27
   assert.equal((ptr-first)%stride,0)
   assert(ptr-first>stride*36&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride
   for(let p=first;p<ptr;p+=stride){
    for(let q of cpu?[0,9,14]:[0,9,18])rows.push([i,i===12879?1480:road,buf[p+q],buf[p+q+2]])
   }
  }
 }
 assert.equal(painted.size,9)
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
 for(const [i,id,x,z] of rows){
  const v=i===12684?min(gap(1483,x,z),gap(id,x,z)):gap(id,x,z)
  clear[i]=min(clear[i]??Infinity,v)
 }
 console.log({cpu,geo,frontages:painted.size,clear})
 for(const [i,j,k,lot,addr,side,step,rd,stores,keys] of sites){
  assert(geo[i]>36)
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),keys)
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  for(const p of group){
   assert(p.siteText&&Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const edge=[...shopModel25.get(i).walls].find(v=>{
    const e=sectionOf(face,v)
    return Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6
   })
   assert(edge!==undefined)
   const e=sectionOf(face,edge),u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005,'board span '+i+' '+p.siteText)
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z))
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
  const key=mapRoadStep('road-419-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  const expected=sectionOf(face,k)
  assert(Math.hypot(cam.x-expected.x,cam.z-expected.z)<.05)
  assert(clear[i]>.065,'road gap '+i)
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
