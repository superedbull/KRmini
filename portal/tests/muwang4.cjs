// Validate the two Sindong roads and the adjoining street ends using the rendered scene.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const plan=require('../detail/iksan13.json'),extensions=plan.extends
assert.deepEqual(Object.keys(extensions).map(Number),[1878,2288])
const prior=require('../detail/iksan12.json')
const engine=fs.readFileSync(process.env.SD_MAP||__dirname+'/../dist/maps/iksan.js','utf8')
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&process.argv[2]!=='cpu'?{}:null,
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

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks = String.raw`
{
 resize()
 city()

 const ids=[1388,1389,1390,1396,1399,1869,1878,2288]
 const byId=new Map(paintedRoads52.map(q=>[q.id,q]))
 const section=(id,a)=>id===1389?a.slice(0,4):id===1396?a.slice(-6):a
 const roads=ids.map(id=>{
  const r=byId.get(id),q=plan.paths[id]||extensions[id],old=extensions[id]?prior.paths[id]:q
  if(extensions[id]){
   assert.deepEqual(q.before,old.after)
   assert.deepEqual(q.after.slice(2),old.after.slice(2))
  }
  assert.deepEqual(D.roads[id][2],old.before)
  assert.equal(D.roads[id][1],old.oldName)
  assert.equal(r.w,old.oldWidth)
  assert(!r.profile)
  if((id===1396||id===1869)&&typeof sindong19!=="undefined"&&sindong19){
   const amended=sindong19.paths[id]
   assert.deepEqual(amended.before,q.after)
   if(id===1396)assert.deepEqual(amended.after.slice(-10),q.after.slice(-10))
   if(id===1869)assert.deepEqual(amended.after.slice(0,2),q.after.slice(0,2))
   assert.deepEqual(r.a,amended.after)
  }else assert.deepEqual(r.a,q.after)
  const a=section(id,r.a)
  for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,n=ceil(hypot(dx,dz)*5)
   assert(n>0)
   for(let h=0;h<=n;h++)assert(!hitsLot(x+h*dx/n,z+h*dz/n,r.w/2),'lot on R'+id)
  }
  return {id,w:r.w,k:r.k,a,full:r.a,before:q.before}
 })
 function dist(x,z,r){
   const a=r.a
   let d=Infinity
   for(let i=2;i<a.length;i+=2){
    const u=x-a[i-2],v=z-a[i-1],dx=a[i]-a[i-2],dz=a[i+1]-a[i-1]
    const t=clamp((u*dx+v*dz)/(dx*dx+dz*dz),0,1)
    d=min(d,hypot(u-t*dx,v-t*dz))
   }
   return d
 }

 for(const [id,links] of [[1388,[1555,1842,1399,1389,2288,1865]],
    [1390,[1676,1880,1842,1869,1389,1396,1878,1881,1402,1403]],[1869,[1395,1873]]]){
  const a=byId.get(id).a
  for(const k of links){
   let hits=0
   for(let j=0;j<a.length;j+=2)if(dist(a[j],a[j+1],byId.get(k))<.001)hits++
   assert.equal(hits,1,'R'+id+' to R'+k)
  }
 }
 const [points,limits]=plan.guides[193]
 assert.deepEqual(ST.routes[193],plan.routes[193])
 assert.equal(routes[193].a.length,points.length/2-1)
 for(const [i,s] of routes[193].a.entries()){
  assert.equal(s.bound,limits[i])
  assert.deepEqual([s.x,s.z],points.slice(i*2,i*2+2))
 }
 // V193 follows R1396. Others cross the changed approaches on intact roads.
 const vehicles=[]
 for(const [id,rid] of [[193,1396],[197,1402],[198,1403],[306,1555],[474,1865],[475,1865],[476,1865],[477,1880]]){
  const path=routes[id],own=byId.get(rid)
  const fleet=traffic.filter(t=>t.path.id===id)
  assert(fleet.length>0&&fleet.every(t=>!t.bus&&!t.walk))
  for(const shift of new Set(fleet.map(t=>t.shift))){
   let prev,count=0
   for(let j=0;j<=ceil(path.len*10);j++){
    const [x,z,a,blocked]=along(path,j/10,shift,true)
    if(id!==193&&!roads.some(t=>dist(x,z,t)<9))continue
    if(id===193&&prev)assert(hypot(x-prev[0],z-prev[1])<.12,'lateral jump')
    prev=[x,z];count++
    assert(!blocked&&!vehicleClips(x,z,a,false,false),'blocked V'+id)
    for(const u of [-2.225,2.225])for(const v of [-.915,.915]){
     const d=dist(x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v,own)
     assert(d<=own.w/2,'V'+id+' left R'+rid)
    }
    vehicles.push([x,z,a,id])
   }
   assert(count>0)
  }
 }
 const near=(x,z)=>x>-3000&&x<-2370&&z>-400&&z<420
 const prop=[]
 for(let j=cityTiers.bldEnd;j<ptr;j+=27){
  const tri=[0,9,18].map(k=>[buf[j+k],buf[j+k+2]])
  if(tri.some(q=>near(...q)))prop.push(tri)
 }
 const walls=D.buildings.flatMap((b,i)=>!retiredParts.has(i)&&!roadReviewHolds.has(i)&&near(b[2],b[3])?[[i,b[8].slice(0,b[13]*2)]]:[])
 const parked=F.parking.filter(p=>near(...p)),bays=F.bays.filter(p=>near(...p))
 const signs=panels.filter(t=>near(t.x,t.z)).map(({x,z,dx,dz,w})=>[[x-dx*w/2,z-dz*w/2],[x+dx*w/2,z+dz*w/2]])
 const trees=TREES.filter(p=>near(...p))
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({roads,walls,vehicles,prop,trees,parked,bays,signs}))
 console.log('Muwang-ro 4-gil',gl?'GPU':'CPU','18 junction checks,',vehicles.length,'vehicle samples')
}
`
try {eval(engine.slice(0,end)+checks+'\n})();')}catch(e){console.error(e.stack.slice(0,800));process.exitCode=1}
