#!/usr/bin/env node
// node tests/central34.cjs dist/maps/iksan.js [--cpu]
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
  [21135,2,'마동 330-1','중앙로 128','오른쪽',363,1791,[7164,7974],419,7164],
  [21356,5,'마동 354-1','중앙로 162','오른쪽',436,1791,[5157],419,5157],
  [21364,1,'마동 354-6','중앙로 166','오른쪽',440,1791,[5633],419,5633],
  [21371,2,'마동 354-9','중앙로 170','오른쪽',448,2243,[5882],419,5882],
  [21394,1,'마동 358-4','중앙로 171','왼쪽',449,1791,[4621,8064],419,4621],
  [21150,9,'마동 331-2','고봉로 25','왼쪽',27,1807,[4197,8264],9,8264],
  [21410,3,'마동 360-7','마동 360-7','왼쪽',6,1561,[4266,6828],435],
  [21464,1,'마동 364-1','마동 364-1','오른쪽',23,1606,[],434],
  [21465,2,'마동 364-1','마동 364-1','오른쪽',24,1606,[4767,6991,7296],434],
  [21413,3,'마동 361-2','중앙로31길 15','왼쪽',25,1606,[7183],434,7183],
  [21466,2,'마동 364-2','마동 364-2','오른쪽',26,1606,[5197],434],
  [21468,1,'마동 364-3','마동 364-3','오른쪽',27,1606,[7457],434]
 ]
 const geo={},painted=new Set(),rows=[]
 for(const [i,j,lot,addr,side,step,road,stores,key] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [idx,r]=sourceRuns[key][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(j))
  assert.deepEqual((F.shops[i]||[]).map(t=>t[2]).sort(),stores)
  const model=shopModel25.get(i)
  assert(model.walls.has(j))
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
    for(let q of cpu?[0,9,14]:[0,9,18])rows.push([i,road,buf[p+q],buf[p+q+2],buf[p+q+1]])
   }
  }
 }
 assert.equal(painted.size,14);for(let spot of ['21464-2','21410-4'])assert(painted.has(spot))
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
 const total=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(total<4200)
 console.log({cpu,geo,frontages:painted.size,clear,total})
 for(const [i,j,lot,addr,side,step,road,stores,code,expected] of sites){
  assert(geo[i]>36)
  const group=panels.filter(p=>p.index===i)
  if(expected){
   const sign=group.filter(p=>p.idStore===expected)
   assert.equal(sign.length,1)
   assert(sign[0].siteText.length>=2)
  }
  if(i===21465||i===21468)assert.equal(group.length,0)
  for(const p of group)assert(![4197,8064].includes(p.idStore))
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,j)
  for(const p of group.filter(p=>p.streetShop27)){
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
