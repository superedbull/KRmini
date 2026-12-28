#!/usr/bin/env node
// node tests/lane28.cjs dist/maps/iksan.js [--cpu]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
let engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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
const location={hash:'',search:'?lane29=0'}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
const path=require('node:path'),domain=path.basename(process.argv[2],'.js')
assert(['iksan','sokcho'].includes(domain))
function solve(){
 resize();if(typeof buildCity14==='function')buildCity14();else city()
 prepareLines25()
 const test=typeof hitsLot==='function'?hitsLot:(x,z,r)=>overlapsBuilding(x,z,-999,0,r,r)
 function body(x,z,a){
  const dx=Math.cos(a)*1.5,dz=Math.sin(a)*1.5
  for(let j=-3;j<=3;j++)if(test(x+j*dx,z+j*dz,1.49))return true
  return false
 }
 // Compare the new and previous paths at fixed chainages and project onto
 // the actual rendered road polyline, not its source centreline.
 const roads=new Map(paintedRoads52.map(r=>[r.id,r]))
 const old=new Map(sourcesI26.map(r=>[r.id,r]))
 const ids=new Set([1702,2721,2745])
 for(const id of ids){
  const a=roads.get(id),b=old.get(id)
  assert.equal(a.name,b.name);assert.equal(a.w,b.w)
  for(const k of [0,1,-2,-1])assert.equal(a.a.at(k),b.a.at(k))
  if(b.profile)assert.equal(a.profile.length,a.a.length*1.5)
 }
 // Compare with the previous traffic line against the same visible lots.
 // The separate clearI28 audit also reconstructs the original v27 lot set.
 assert(lane28Enabled)
 for(const [main,side,index] of [[1702,2300,0],[1702,2576,2],[2745,3178,-2]]){
  const a=roads.get(main).a,b=roads.get(side).a,k=index<0?b.length+index:index
  assert(a.some((x,i)=>!(i%2)&&hypot(x-b[k],a[i+1]-b[k+1])<.001),'disconnected R'+side)
 }
 // R2903 crosses R2745 at an interior vertex, between two densified
 // pavement samples. Its far endpoint is more than 200 m from the join.
 {
  const a=roads.get(2745).a,b=roads.get(2903).a,raw=old.get(2903).a
  const j=raw.findIndex((v,i)=>i%2===1&&abs(v-1738.99)<.001)
  assert(j>0&&abs(raw[j-1]+4694.556175)<.001)
  assert.equal(b.length,raw.length)
  assert(b.every((x,i)=>i===j-1||x===raw[i]))
  const k=a.findIndex((v,i)=>i%2===1&&v>=b[j])
  assert(k>=3)
  const x=mix(a[k-3],a[k-1],(b[j]-a[k-2])/(a[k]-a[k-2]))
  assert(abs(x-b[j-1])<.001,'disconnected R2903')
  assert(abs(x+4696.188965)<.001)
 }
 assert.equal(roads.get(2300).profile.length,1.5*roads.get(2300).a.length)
 for(const [key,reference] of Object.entries(holdsLane28)){
  const id=Number(key),building=D.buildings[id]
  assert.equal(hashText(JSON.stringify(building)),reference)
  assert(roadReviewHolds.has(id)&&!retiredParts.has(id))
  assert(!F.shops[id]?.length&&!streetFronts.has(id))
 }
 for(const id of [27015,27016,31578,31580,31584,31586,31587,31656,32285,32287]){
  assert(!roadReviewHolds.has(id)&&!retiredParts.has(id),'preserve B'+id)
 }
 function probe(r,s,get){
  const [x,z,id]=get(r,s),a=get(r,s-4.7),b=get(r,s+4.7)
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  return {x,z,id,inside:test(x,z,.1),clip:body(x,z,angle)}
 }
 const checks=[11,.5].map(step=>{
  const totals={step,samples:0,moved:0,newCentre:0,newBody:0,wrongSide:0,outside:0,maxOffset:0,byRoad:{}}
  for(const r of lines25)for(const [i,id] of r.roads.entries()){
   if(!ids.has(id))continue
   const p=roads.get(id),points=p.a
   const ux=r.a[i*2+2]-r.a[i*2],uz=r.a[i*2+3]-r.a[i*2+1]
   const row=totals.byRoad[id]??={centre27Visible:0,centre28:0,body27Visible:0,body28:0}
   for(let s=1+step*ceil((r.d[i]-1)/step);s<r.d[i+1];s+=step){
    if(s<0)continue
    const a=probe(r,s,beforeLane28),b=probe(r,s,linePoint25)
    assert.equal(a.id,b.id)
    totals.samples++
    if(!a.inside&&b.inside)totals.newCentre++
    if(!a.clip&&b.clip)totals.newBody++
    row.centre27Visible+=+a.inside;row.centre28+=+b.inside
    row.body27Visible+=+a.clip;row.body28+=+b.clip
    const off=hypot(a.x-b.x,a.z-b.z)
    if(off<.001)continue
    totals.moved++;totals.maxOffset=max(totals.maxOffset,off)
    let d=Infinity,normal=0,width=p.w
    for(let j=2;j<points.length;j+=2){
     const u=points[j-2],v=points[j-1],dx=points[j]-u,dz=points[j+1]-v,len=hypot(dx,dz)
     if(len<.001)continue
     const k=clamp(((b.x-u)*dx+(b.z-v)*dz)/(len*len),0,1)
     const dist=hypot(b.x-u-k*dx,b.z-v-k*dz)
     if(dist<d){
      d=dist;normal=((b.z-v)*dx-(b.x-u)*dz)*Math.sign(ux*dx+uz*dz)/len
      if(p.profile)width=mix(p.profile[3*j/2-1],p.profile[3*j/2+2],k)
     }
    }
    if(d>width/2)totals.outside++
    if(!p.one&&normal<-.01)totals.wrongSide++
   }
  }
  return totals
 })
 console.log(JSON.stringify(checks))
 for(const t of checks){
  assert.equal(t.samples,t.step===11?391:8489)
  assert.equal(t.moved,t.step===11?141:3110)
  assert(t.maxOffset<18)
  if(t.step===11){
   assert.deepEqual([1702,2721,2745].map(id=>t.byRoad[id].centre28),[0,2,0])
   assert.deepEqual([1702,2721,2745].map(id=>t.byRoad[id].body28),[0,49,2])
  }
  if(t.step===.5)assert.deepEqual([1702,2721,2745].map(id=>t.byRoad[id].body28),[0,1076,44])
  assert.equal(t.newCentre+t.newBody+t.wrongSide+t.outside,0)
 }
}
try{eval(engine.slice(0,end)+'\nreturn ('+solve.toString()+')()\n})();')}
catch(e){console.error(e.stack.slice(0,650));process.exitCode=1}
