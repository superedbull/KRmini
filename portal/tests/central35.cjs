#!/usr/bin/env node
// node tests/central35.cjs dist/maps/iksan.js [--cpu]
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
  [21398,4,'마동 358-6','중앙로33길 1','오른쪽',2,1561,[5902],435,null,4],
  [21399,4,'마동 358-6','마동 358-6','왼쪽',4,1561,[],435,null,4],
  [21387,0,'마동 356-5','서동로 127','왼쪽',149,1808,[4287,6915,8403,8461],199,8461,0],
  [21477,3,'마동 365-1','서동로 140','오른쪽',155,1808,[5592,5606,6960,7496,7909],199,7909,4],
  [21478,1,'마동 365-2','서동로 142','오른쪽',157,1808,[4804],199,4804,1],
  [21469,3,'마동 364-4','서동로 143','왼쪽',158,1808,[4974,5429,5699],199,5699,3],
  [21453,3,'마동 363-1','서동로 151','왼쪽',172,1599,[5008],199,5008,0],
  [21454,3,'마동 363-2','서동로 153','왼쪽',176,1808,[4890,5126,6190,8266,8352],199,null,3],
  [20266,2,'마동 70-11','서동로 160-1','왼쪽',200,1575,[5569],199,5569,0]
 ]
 const geo={},painted=new Set(),rows=[]
 for(const [i,j,lot,addr,side,step,road,stores,key,expected,original] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [idx,r]=sourceRuns[key][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(original))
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
   assert(ptr-first>stride*18&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride
   for(let p=first;p<ptr;p+=stride){
    for(let q of cpu?[0,9,14]:[0,9,18])rows.push([i,road,buf[p+q],buf[p+q+2],buf[p+q+1]])
   }
  }
 }
 assert.equal(painted.size,12);for(let spot of ['21399-0','21399-1','21477-4'])assert(painted.has(spot))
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
  if(i===21453||i===20266)clear[i]=min(clear[i],gap(1808,x,z))
  if(i===21399)clear[i]=min(clear[i],gap(2099,x,z))
 }
 const total=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(total<4200)
 console.log({cpu,geo,frontages:painted.size,clear,total})
 for(const [i,j,lot,addr,side,step,road,stores,code,expected] of sites){
  assert(geo[i]>18)
  const group=panels.filter(p=>p.index===i)
  if(expected){
   const sign=group.filter(p=>p.idStore===expected)
   assert.equal(sign.length,1)
   assert(sign[0].siteText.length>=2)
  }
  if(i===21398)assert.equal(group.length,0)
  if(i===21399)assert.equal(group.filter(p=>p.siteText==='DESSERT 39').length,1)
  if(i===21477)assert.equal(group.filter(p=>p.siteText==='Yoajung').length,2)
  if(i===21469)assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),stores)
  for(const p of group)assert(![5902,6915,8403,4890,5126].includes(p.idStore))
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,j)
  for(const p of group.filter(p=>p.streetShop27&&(i!==21477||p.idStore===7909))){
   const dx=p.x-e.x,dz=p.z-e.z
   assert(dx*e.dz-dz*e.dx>.25)
   assert(Math.abs(dx*e.dx+dz*e.dz)+p.w/2<e.l/2)
   assert(p.y+p.h/2<roofs[i])
  }
  const key=mapRoadStep('road-'+code+'-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  if(i===21398||i===21399)assert(Math.hypot(cam.x+1790.7,cam.z-2884.75)<.15)
  else if(i===21454)assert(Math.abs(Math.hypot(cam.x-e.x,cam.z-e.z)-4)<.05)
  else assert(Math.hypot(cam.x-e.x,cam.z-e.z)<.05)
  assert(clear[i]>.5,'road gap '+i)
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
