#!/usr/bin/env node
// node tests/east35.cjs dist/maps/iksan.js [--cpu]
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
  [20261,1,'마동 70-1','마동 70-1','오른쪽',204,1808,[],199,null,1],
  [20264,2,'마동 70-1','서동로 164','오른쪽',212,1808,[5618,6467,7269],199,7269,2],
  [21463,5,'마동 363-7','마동 363-7','오른쪽',73,1613,[7492],433,null,5],
  [21462,2,'마동 363-6','마동 363-6','오른쪽',66,1606,[],434,null,2],
  [30673,0,'금강동 950-1','금강동 950-1','왼쪽',227,2239,[],199,null,0],
  [30676,2,'금강동 950-1','금강동 950-1','왼쪽',224,2239,[],199,null,2],
  [20432,0,'마동 99-6','마동 99-6','왼쪽',23,1903,[],222,null,0],
  [20282,1,'마동 77-2','서동로30길 25','왼쪽',24,1903,[8456],222,8456,1]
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
 assert.equal(painted.size,10);for(let spot of ['21463-4','21463-2'])assert(painted.has(spot))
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
  if(i===20432||i===20282)clear[i]=min(clear[i],gap(1612,x,z))
  if(i===21463)clear[i]=min(clear[i],gap(1606,x,z))
  if(i===20264)clear[i]=min(clear[i],gap(1613,x,z))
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
  if(i===30673){
   assert.equal(group.filter(p=>p.siteText==='정열자동차공업사').length,1)
   assert.equal(panels.filter(p=>p.index===30671&&p.idStore===5701).length,0)
   assert.equal(D.buildings[30671][14],lot);assert.equal(D.links[5701],30671)
  }
  if(i===21463)assert.equal(group.length,0)
  if(i===20264)assert.deepEqual(group.map(p=>p.idStore).filter(Boolean).sort(),stores)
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
  if(i===20264)assert(Math.abs(Math.hypot(cam.x-e.x,cam.z-e.z)-11)<.05)
  else assert(Math.hypot(cam.x-e.x,cam.z-e.z)<.05)
  assert(clear[i]>.5,'road gap '+i)
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
