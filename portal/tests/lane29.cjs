#!/usr/bin/env node
// node tests/lane29.cjs dist/maps/iksan.js [--cpu]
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
const location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
const path=require('node:path'),domain=path.basename(process.argv[2],'.js')
assert(['iksan','sokcho'].includes(domain))
function solve(){
 resize();city()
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
 const ids=new Set([2721,2747,2982])
 for(const id of ids){
  const a=roads.get(id),b=old.get(id)
  assert.equal(a.name,b.name);assert.equal(a.w,b.w)
  if(id===2721)for(const k of [0,1,-2,-1])assert.equal(a.a.at(k),b.a.at(k))
  if(b.profile)assert.equal(a.profile.length,a.a.length*1.5)
 }
 assert(lane29Enabled)
 for(const [main,side,k] of [[2721,2747,-2],[2721,2982,0],[2721,3180,0]]){
  const a=roads.get(main).a,b=roads.get(side).a
  const x=b.at(k),z=b.at(k+1)
  assert(a.some((v,i)=>i%2===0&&hypot(v-x,a[i+1]-z)<.001),'disconnected R'+side)
 }
 for(const id of [31586,31655,31657,31662,32288,32291])assert(roadReviewHolds.has(id)&&!retiredParts.has(id))
 const area=p=>{
  let a=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)a+=p[j]*p[i+1]-p[j+1]*p[i]
  return a*.5
 }
 for(const [id,expected]of [[31578,67.790034],[31584,87.652273],[31587,16.333626]]){
  const [old,hash]=sourceLots29.get(id),b=D.buildings[id]
  assert(!roadReviewHolds.has(id)&&!retiredParts.has(id))
  assert.equal(hashText(JSON.stringify(old)),hash)
  assert.deepEqual(b.slice(14),old.slice(14))
  assert(area(old[8])>area(b[8])&&abs(area(b[8])-expected)<.0001)
  assert.equal(b[13]*2,b[8].length)
  assert.equal(b[9].length,3*(b[13]-2))
  assert(b[9].every(i=>i>=0&&i<b[13]))
  assert(hitsLot(b[2],b[3],.1),'missing B'+id)
 }
 assert(crossings6.some(r=>hypot(r.x+4663.69,r.z-1641.68)<.001),'traffic signal')
 function clearance(x,z,radius=0){
  if(x<-4700||x>-4580||z<1561||z>1721)return
  const road=roads.get(2721),a=road.a
  for(let j=2;j<a.length;j+=2){
   const dx=a[j]-a[j-2],dz=a[j+1]-a[j-1],u=x-a[j-2],v=z-a[j-1]
   const t=clamp((u*dx+v*dz)/(dx*dx+dz*dz),0,1)
   assert(hypot(u-t*dx,v-t*dz)>road.w/2+radius,'fixture on R2721 at '+[x,z])
  }
 }
 for(const [x,z,r]of TREES)clearance(x,z,2*r)
 for(const [x,z]of [...F.bays,...F.parking])clearance(x,z,3.1)
 for(let i=cityTiers.bldEnd;i<ptr;i+=9){
  const x=buf[i],y=buf[i+1],z=buf[i+2]
  if(x<-4700||x>-4580||z<1561||z>1721)continue
  if(y-altitude(x,z)<5)clearance(x,z)
 }
 prepareLines25()
 // Compare the older lane on the original metres, reversing the shift
 // of the Gun'ik-ro link. Inside the new bend there is no raw chainage.
 // Check its actual polyline independently, including road IDs.
 let links=0,moved=0,part395=0,inside32=0,restored32=0
 function prior(part,s,p){
  const h=part.gunik32
  if(!h)return beforeLane29(part,s)
  if(s<h.start&&h.a){restored32++;return beforeLane29(h.a,s)}
  if(s>h.stop){restored32++;return beforeLane29(h.b,s-h.stop+h.oldEnd)}
  const u=s-h.start
  let k=0
  while(k<h.ids.length-1&&h.d[k+1]<=u)k++
  const t=(u-h.d[k])/(h.d[k+1]-h.d[k]),a=h.xy[k],b=h.xy[k+1]
  assert(t>=-1e-7&&t<=1+1e-7)
  assert.equal(p[2],h.ids[k])
  assert(hypot(a[0]+t*(b[0]-a[0])-p[0],a[1]+t*(b[1]-a[1])-p[1])<1e-6)
  inside32++
  return null
 }
 for(const parts of byNumber25.values())for(const r of parts)if(r.link28){
  const {a,b,start,stop}=r.link28
  for(const part of [a,b])for(let s=part===a?1:75;s<(part===a?start:part.length);s+=.5){
   const p=linePoint25(part,s)
   if(!ids.has(p[2]))continue
   const q=linePoint25(r,part===a?s:s+stop),base=prior(part,s,p)
   assert(hypot(q[0]-p[0],q[1]-p[1])<.001&&q[2]===p[2])
   links++
   if(base&&hypot(p[0]-base[0],p[1]-base[1])>.001){
    moved++
    if(r.no==='39-5'&&p[2]===2721)part395++
   }
  }
 }
 console.log({links,moved,part395,inside32,restored32})
 assert(part395>0)
 assert.deepEqual([links,moved,part395,inside32,restored32],[6909,3406,156,304,3474])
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
   const row=totals.byRoad[id]??={centre28Visible:0,centre29:0,body28Visible:0,body29:0}
   for(let s=1+step*ceil((r.d[i]-1)/step);s<r.d[i+1];s+=step){
    if(s<0)continue
    const a=probe(r,s,beforeLane29),b=probe(r,s,linePoint25)
    assert.equal(a.id,b.id)
    totals.samples++
    if(!a.inside&&b.inside)totals.newCentre++
    if(!a.clip&&b.clip)totals.newBody++
    row.centre28Visible+=+a.inside;row.centre29+=+b.inside
    row.body28Visible+=+a.clip;row.body29+=+b.clip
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
  assert.equal(t.samples,t.step===11?616:13501)
  assert.equal(t.moved,t.step===11?252:5499)
  assert(t.maxOffset<18)
  assert.equal(t.byRoad[2721].centre29,0)
  assert(t.byRoad[2721].body29<=(t.step===11?0:6))
  assert.equal(t.newCentre+t.newBody+t.wrongSide+t.outside,0)
 }
}
try{eval(engine.slice(0,end)+'\nreturn ('+solve.toString()+')()\n})();')}
catch(e){console.error(e.stack.slice(0,650));process.exitCode=1}
