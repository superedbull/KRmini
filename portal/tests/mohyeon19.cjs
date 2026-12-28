#!/usr/bin/env node
'use strict'
// node tests/mohyeon19.cjs [candidate.js] [--cpu]
// Verify the rendered road axes, crossings and traffic. No external
// data services. Projection is in local metres.
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.argv.slice(2).find(s=>!s.startsWith('--'))||require('node:path').join(__dirname,'../dist/maps/iksan.js')
const source=fs.readFileSync(file,'utf8'),end=source.lastIndexOf('})();')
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!process.argv.includes('--cpu')?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
// This regression checks the original stage, before the Seonhwa-ro extension.
const location={hash:'',search:'?lane28=0'}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

const plan19=require('../detail/mohyeon19.json')
try{eval(source.slice(0,end)+'\n('+testMohyeon19.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function testMohyeon19(){
 resize();buildCity14()
 const byID=new Map(paintedRoads52.map(r=>[r.id,r]))
 const selected=Object.keys(plan19.paths).map(id=>byID.get(+id))
 function clearance(x,z,r){
  let best=Infinity
  const p=r.a
  for(let j=2;j<p.length;j+=2){
   const u=x-p[j-2],v=z-p[j-1],a=p[j]-p[j-2],b=p[j+1]-p[j-1],t=clamp((a*u+b*v)/(a*a+b*b),0,1)
   const w=r.profile?mix(r.profile[j*1.5-1],r.profile[j*1.5+2],t):r.w
   best=min(best,hypot(u-t*a,v-t*b)-w/2)
  }
  return best
 }

 const byId=(id)=>byID.get(id)
 const links={1457:[1450,1458,1459,1460,2297],1458:[1459,1460,1461,2257,2297],
   1459:[2155,1378],1461:[1451,1460],2295:[1454,1644,2010],1644:[1450,2294],
   2296:[1453,1623],2254:[2252,2253,2255],3173:[2251,3174,3176,3177],
   2252:[3174],2253:[3176],2255:[3177],3174:[3175],2299:[1681,2300,2573,2574],
   2300:[2573,2575,1702,1715],2573:[2574,2575],1696:[2577,2578,2724,1702,1715,1822]}
 for(const [id,list]of Object.entries(links))for(const other of list){
  const a=byId(+id).a,b=byId(other).a
  assert(a.some((x,j)=>!(j%2)&&b.some((v,k)=>!(k%2)&&x===v&&a[j+1]===b[k+1])),'joint R'+id+' and R'+other)
 }
 for(const [id,neighbour,index]of [[2251,1703,0],[3173,2724,-2],[2299,2298,-2],[2296,1455,-2]]){
  const join=byId(id).a.slice(index).slice(0,2),host=byId(neighbour)
  assert.ok(Math.abs(clearance(...join,host)+host.w/2)<.001,'join R'+id+' R'+neighbour)
 }
 const blockers=new Map(),audit={prop:[],mesh:[]}
 let peak=0,roadSamples=0
 for(const r of selected){
  const p=plan19.paths[r.id],a=r.a
  assert.deepEqual(D.roads[r.id][2],p.before)
  assert.deepEqual(r.a,p.after)
  assert.equal(r.w,p.w)
  if(p.profile)assert.deepEqual(r.profile,p.profile)
  for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],u=a[j]-x,v=a[j+1]-z,n=ceil(hypot(u,v)*8)
   assert(n>0)
   for(let k=0;k<=n;k++){
    const w=p.profile?mix(p.profile[j*1.5-1],p.profile[j*1.5+2],k/n):r.w
    if(hitsLot(x+k*u/n,z+k*v/n,w/2)){
     // Only the existing north tip beyond R2010 retains unresolved
     // registered corners. The separate GEOS test checks all three.
     assert(r.id===2295&&j>=a.length-4,'unexpected footprint on R'+r.id)
     blockers.set(r.id,[x+k*u/n,z+k*v/n])
    }
    roadSamples++
   }
  }
  const rail=alongRail(a),e=[]
  let grade=0
  for(let j=0;j<=floor(rail.len*4);j++){
   const [x,z]=railAt(rail,j/4)
   e.push(altitude(x,z))
   if(j>=20)grade=max(grade,abs(e[j]-e[j-20])/5)
  }
  peak=max(peak,grade)
  assert(grade<(r.id===1458 ? .115 : .1),'grade regression R'+r.id)
 }
 for(const [k,v]of Object.entries(plan19.routes))assert.deepEqual(ST.routes[k],v)
 assert.deepEqual([...blockers.keys()],[2295])
 for(const id of Object.keys(require('../audit/iksan19-mohyeon.json')).map(Number))
  assert(roadReviewHolds.has(id)&&!retiredParts.has(id),'B'+id)
 for(const id of [25356,25357,25442,25443])assert(!roadReviewHolds.has(id)&&!retiredParts.has(id),'retain B'+id)
 let samples=0,largest=-Infinity
 for(const [vid,id]of [[868,3173],[228,1457],[230,1461],[398,1696],[399,1696]]){
  const r=routes[vid],fleet=traffic.filter(t=>t.path.id===vid)
  assert.ok(fleet.length&&!fleet.some(t=>t.walk||t.bus))
  const [coords,caps]=plan19.guides[vid],original=plan19.routes[vid][4]
  assert.equal(caps.length,r.a.length)
  assert.ok((coords.at(-2)-coords[0])*(original.at(-2)-original[0])+
   (coords.at(-1)-coords[1])*(original.at(-1)-original[1])>0,'direction V'+vid)
  for(const [i,v]of r.a.entries())assert.deepEqual([v.x,v.z,v.bound],[coords[2*i],coords[2*i+1],caps[i]])
  let worst=-Infinity,step=0,blockedCount=0,clipCount=0
  for(const shift of new Set(fleet.map(t=>t.shift))){
   let last
   for(let j=0;j<=Math.ceil(r.len*10);j++){
    const [x,z,a,blocked]=along(r,min(j*.1,r.len),shift,true)
    if(blocked)blockedCount++
    if(vehicleClips(x,z,a,false,r.walk))clipCount++
    if(last)step=max(step,hypot(x-last[0],z-last[1]))
    if(last)assert((x-last[0])*cos(a)+(z-last[1])*sin(a)>=0,'backwards V'+vid)
    last=[x,z]
    for(const u of [-2.225,2.225])for(const v of [-.915,.915]){
     const bx=x+u*cos(a)-v*sin(a),bz=z+u*sin(a)+v*cos(a)
     const margin=clearance(bx,bz,byId(id))
     worst=max(worst,margin)
    }
    samples++
   }
  }
  assert.equal(clipCount+blockedCount,0,'blocked or clipped V'+vid)
  assert.ok(step<.16&&worst<0,'vehicle body outside road or jump V'+vid)
  largest=max(largest,worst)
 }
 const near=(x,z)=>x>=-4400&&x<-3210&&z>=390&&z<=1610
 const clear=(x,z,margin,tag)=>{
  for(const r of selected)if(x>r.x-5&&x<r.u+5&&z>r.z-5&&z<r.v+5){
   const d=clearance(x,z,r)
   if(d<margin&&audit[tag].length<12)audit[tag].push([r.id,x,z,d])
  }
 }
 for(const [rows,margin]of [[TREES,.24],[F.parking,2.65],[F.bays,2.82]])for(const [x,z]of rows)if(near(x,z))clear(x,z,margin,'prop')
 for(const s of panels)if(near(s.x,s.z))clear(s.x,s.z,0,'prop')
 let triangles=0
 for(let j=cityTiers.bldEnd;j<ptr;j+=cpuBase14?19:27){
  const tri=[0,9,cpuBase14?14:18].map(k=>[buf[j+k],buf[j+k+2]])
  if(!tri.some(p=>near(...p)))continue
  triangles++
  // CPU emits the crowns of mature verge trees in the static grove
  // after propEnd. Verify actual clearance at every vertex instead of
  // treating a canopy high above the road like a trunk on the pavement.
  for(const [i,p]of tri.entries()){
   if(cpuBase14&&j>=cityTiers.propEnd&&buf[j+[0,9,14][i]+1]-altitude(...p)>5)continue
   clear(...p,0,'mesh')
  }
 }
 assert.deepEqual(audit,{prop:[],mesh:[]},'fixed object inside road')
 console.log('PASS Mohyeon',gl?'GPU':'CPU',selected.length,'roads,',roadSamples,'samples,',samples,'vehicle poses,',triangles,'props,',
     'peak 5m grade',peak.toFixed(4),'max body offset',largest.toFixed(3))
}
