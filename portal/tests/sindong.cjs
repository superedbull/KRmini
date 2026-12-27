// Probe only the Sindong portion of the combined Iksan 12 plan.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const extensions=require('../detail/iksan13.json').extends
assert.deepEqual(Object.keys(extensions).map(Number),[1878,2288])
const plan=require(process.env.SD_PLAN||'../detail/iksan12.json')
const restoreLots=process.argv[2]==='source'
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
const location={hash:'',search:restoreLots?'?footprints=1':''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks = String.raw`
{
 resize()
 city()
 const holds12=[28836,28837,28838,28843]
 const sd=sindong12
 assert.equal(sd.active(),!restoreLots)
 for(const i of holds12)assert.equal(roadReviewHolds.has(i),!restoreLots,'parking footprint B'+i)
 for(const i of [28824,28828,28833,28845,28909,28910])assert(!roadReviewHolds.has(i)&&!retiredParts.has(i))
 if(restoreLots){
  assert.equal(sd.trees.length,0)
  for(const i of holds12)assert(registry.some(p=>p.b===i),'historical source B'+i)
  console.log('Sindong original lots restored, new vegetation off')
  return
 }
 assert(sd.trees.length>0&&sd.bays.length>0)
 for(const row of sd.trees)assert(TREES.includes(row),'missing park tree')
 const originalTreeCount=TREES.length
 sindongTrees12()
 assert.equal(TREES.length,originalTreeCount,'repeated grove doubled tree count')
 for(const density of [.26,.94,2.6]){
  const outlines=[],marks=[]
  const pen=new Proxy(ctx,{get:(o,k)=>k==='rect'?(...args)=>marks.push(args):o[k]})
  sindongPaint12(pen,()=>true,(a,w,c,fill)=>{
   assert(fill&&w===0&&a.every(Number.isFinite))
   outlines.push(a)
  },density)
  assert.deepEqual(outlines,[...sd.park,sd.yard,sd.paved].map(q=>q.a))
  assert.deepEqual(marks,density<.5?[]:sd.bays,'painted stalls at '+density)
 }
 const ids=new Map([[197,1402],[474,1865],[478,1881]])
 const zone=new Set([1864,1866,1868,1875,1876,1877,1878,1879,2288,2427])
 const axes=paintedRoads52.filter(t=>zone.has(t.id))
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
 const byId=new Map(paintedRoads52.map(r=>[r.id,r]))
 assert.equal(axes.length,zone.size)
 for(const r of axes){
  const p=plan.paths[r.id]
  assert(p,'missing Sindong correction R'+r.id)
  assert.deepEqual(D.roads[r.id][2],p.before)
  if(extensions[r.id])assert.deepEqual(extensions[r.id].before,p.after)
  assert.deepEqual(r.a,extensions[r.id]?.after??p.after)
  assert.equal(r.w,p.oldWidth)
  assert(!r.profile)
  for(let i=2;i<r.a.length;i+=2){
   const x=r.a[i-2],z=r.a[i-1],dx=r.a[i]-x,dz=r.a[i+1]-z,n=ceil(hypot(dx,dz)*5)
   assert(n)
   for(let j=0;j<=n;j++)assert(!hitsLot(x+dx*j/n,z+dz*j/n,r.w/2),'R'+r.id+' lot contact')
  }
 }
 // The western church entrance now ends at the parking lot. Do not reconnect the dead ends.
 for(const [i,j,n] of [[1864,1875,0],[1864,1876,1],[1864,1877,1],[1864,1878,1],
   [1864,2288,1],[1864,1881,1],[1866,1879,1],[1866,1875,2],[1879,1875,1],
   [1877,1881,1],[1878,1390,1],[1868,1408,1],[1868,1402,1],[1868,1881,1],
   [1875,1865,1],[1875,2290,1],[2288,1388,1],[2288,2427,1]]){
  const a=byId.get(i),b=byId.get(j),shared=new Set()
  for(const [from,to] of [[a,b],[b,a]])for(let k=0;k<from.a.length;k+=2){
   const x=from.a[k],z=from.a[k+1]
   if(dist(x,z,to)<.001)shared.add(x+':'+z)
  }
  assert.equal(shared.size,n,'R'+i+' to R'+j)
 }
 // No ST route runs down these service roads. Check actual vehicles on the three adjoining roads.
 for(const [i,id] of ids){
  const road=byId.get(id),route=routes[i]
  let probes=0
  for(const t of traffic.filter(q=>q.path.id===i)){
   for(let j=0;j<=ceil(route.len*10);j++){
    const [x,z,a,blocked]=along(route,j/10,t.shift,true)
    if(!axes.some(r=>dist(x,z,r)<10))continue
    probes++
    assert(!blocked&&!vehicleClips(x,z,a,t.bus,t.walk),'V'+i+' blocked')
    for(const q of [-2.225,2.225])for(const u of [-.915,.915]){
     const d=dist(x+q*cos(a)-u*sin(a),z+q*sin(a)+u*cos(a),road)
     assert(d<=road.w/2,'V'+i+' left R'+id)
    }
   }
  }
  assert(probes>0,'no vehicle sampled on V'+i)
 }
 const near=(x,z)=>x>-2980&&x< -2580&&z> -65&&z<280
 for(const [x,z,radius] of TREES)if(near(x,z))for(const r of axes){
  assert(dist(x,z,r)>r.w/2+2*radius,'canopy R'+r.id)
 }
 const prop=[]
 for(let j=cityTiers.bldEnd;j<ptr;j+=27){
  const tri=[0,9,18].map(k=>[buf[j+k],buf[j+k+2]])
  if(tri.some(p=>near(...p)))prop.push(tri)
 }
 const roads=axes.map(({id,a,w,k})=>({id,a,w,k}))
 const walls=D.buildings.flatMap((b,i)=>!retiredParts.has(i)&&!roadReviewHolds.has(i)&&near(b[2],b[3])?[[i,b[8].slice(0,b[13]*2)]]:[])
 const parked=F.parking.filter(p=>near(...p)),bays=F.bays.filter(p=>near(...p))
 const nearby=paintedRoads52.filter(r=>r.u> -2950&&r.x< -2650&&r.v> -56&&r.z<225)
  .map(({id,k,a,w,profile})=>({id,k,a,w,profile}))
 const ground={paved:sd.paved.a,yard:sd.yard.a,park:sd.park.map(b=>b.a),stalls:sd.bays,trees:sd.trees}
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({roads,walls,prop,parked,bays,nearby,ground}))
 console.log('Sindong',gl?'GPU':'CPU','approach, width, source paths, trees and 3 vehicle tracks passed')
}
`
try {eval(engine.slice(0,end)+checks+'\n})();')}catch(e){console.error(e.stack.slice(0,800));process.exitCode=1}
