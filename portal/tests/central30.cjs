#!/usr/bin/env node
// node tests/central30.cjs dist/maps/iksan.js [--cpu]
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
  [12854,3,'중앙동3가 7-7','중앙로 27','왼쪽',212,1480,[6286],6286],
  [12878,0,'중앙동3가 26','중앙로 30','오른쪽',217,2032,[5002,6780],5002],
  [12905,0,'중앙동3가 49-1','중앙동3가 49-1','왼쪽',229,1480,[],null],
  [14223,5,'갈산동 20-6','중앙로 48','오른쪽',235,2032,[4889,5295,5718,5783,7313,7681,8348],8348],
  [14225,1,'갈산동 22','중앙로 50','오른쪽',237,2032,[6036],6036]
 ]
 const geo={},painted=new Set(),rows=[]
 for(const [i,j,lot,addr,side,step,road,stores] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [idx,r]=sourceRuns[419][step]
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
    for(let q of cpu?[0,9,14]:[0,9,18])rows.push([i,road,buf[p+q],buf[p+q+2]])
   }
  }
 }
 assert.equal(painted.size,6);assert(painted.has('12854-2'))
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
 assert(total<4000)
 console.log({cpu,geo,frontages:painted.size,clear,total})
 for(const [i,j,lot,addr,side,step,rd,stores,keyID] of sites){
  assert(geo[i]>36)
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore),keyID?[keyID]:[])
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,j)
  for(const p of group){
   assert(p.siteText&&Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   const depth=(p.x-e.x)*e.dz-(p.z-e.z)*e.dx
   const along=p.dx*e.dx+p.dz*e.dz
   if(p.blade30){
    assert(Math.abs(along)<1e-6)
    assert(Math.abs(u)<e.l/2-.02&&p.w*.5<depth&&depth+p.w*.5<1.42)
    assert(group.some(q=>q.blade30&&q.siteText===p.siteText&&Math.hypot(q.dx+p.dx,q.dz+p.dz)<1e-6))
   }else{
    assert(Math.abs(u)+p.w/2<=e.l/2+.005,'board span '+i+' '+p.siteText)
    assert(Math.abs(along-1)<1e-6&&depth>0)
   }
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z))
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
  const key=mapRoadStep('road-419-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  assert(Math.hypot(cam.x-e.x,cam.z-e.z)<.05)
  assert(clear[i]>4,'road gap '+i)
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
