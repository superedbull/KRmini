#!/usr/bin/env node
// node tests/central28.cjs dist/maps/iksan.js [--cpu]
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
  [12581,1,'중앙동1가 16-8','중앙로 3-1','왼쪽',24,1480,[5063,6063]],
  [12603,1,'중앙동1가 29-7','중앙로 7','오른쪽',74,2241,[7883,7983]],
  [12602,3,'중앙동1가 29-5','중앙로 5-8','오른쪽',78,2241,[5146]],
  [12618,5,'중앙동1가 42-17','중앙로 12-26','왼쪽',94,1428,[4781]],
  [12629,0,'중앙동1가 46-1','중앙로 12-9','오른쪽',103,1428,[6401]],
  [12906,3,'중앙동3가 49-1','중앙동3가 49-1','왼쪽',226,1480,[]]
 ]
 const geo={},painted=new Set(),rows=[]
 for(const [i,j,lot,addr,side,step,road] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [idx,r]=sourceRuns[419][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(i===12603?2:j))
  const model=shopModel25.get(i)
  assert(model.walls.has(j))
  for(let h of model.walls)painted.add(i+'-'+h)
  const draw=model.draw
  model.draw=(...args)=>{
   const first=ptr
   draw(...args)
   const stride=cpu?19:27
   assert.equal((ptr-first)%stride,0)
   assert(ptr-first>stride*52&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride
   if(i===12603||i===12602)for(let p=first;p<ptr;p+=stride){
    for(let q of cpu?[0,9,14]:[0,9,18])rows.push([buf[p+q],buf[p+q+2]])
   }
  }
 }
 assert.equal(painted.size,8)
 resize();buildCity14()
 const road=paintedRoads52.find(r=>r.id===2241)
 const gap=(x,z)=>{
  let best=Infinity
  for(let i=2;i<road.a.length;i+=2){
   const u=road.a[i-2],v=road.a[i-1],dx=road.a[i]-u,dz=road.a[i+1]-v
   const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1)
   best=min(best,hypot(x-u-t*dx,z-v-t*dz))
  }
  return best-road.w*.5
 }
 const clear=Math.min(...rows.map(q=>gap(...q)))
 assert(clear>.08,'R2241 facade gap '+clear)
 assert(outings.some(o=>o.index===5146&&o.p.index===12602))
 for(const [i,j,lot,addr,side,step,rd,stores] of sites){
  assert(geo[i]>52)
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),stores)
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  for(const p of group.filter(p=>p.central28||p.streetShop27)){
   const e=sectionOf(face,i===12603&&p.streetShop27&&p.siteText.length===1&&p.y>roofs[i]-b[4]+4.5?2:j)
   assert(Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005,'board span '+i+' '+p.siteText)
   assert(Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6)
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z))
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
  const key=mapRoadStep('road-419-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  const expected=sectionOf(face,j)
  assert(Math.hypot(cam.x-expected.x,cam.z-expected.z)<.05)
 }
 console.log({cpu,geo,frontages:painted.size,clear})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
