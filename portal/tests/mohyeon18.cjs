#!/usr/bin/env node
'use strict'
// node tests/mohyeon18.cjs [candidate.js] [--cpu]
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
const location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

const plan18=require('../detail/mohyeon18.json')
try{eval(source.slice(0,end)+'\n('+testMohyeon18.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function testMohyeon18(){
 resize();buildCity14()
 const byID=new Map(paintedRoads52.map(r=>[r.id,r]))
 const selected=Object.keys(plan18.paths).map(id=>byID.get(+id))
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
 const links={2726:[2858,2859,3234,1698,2725,2727,2857],2727:[2858,1698,2725],
  2725:[1697],2857:[2729],3234:[2581],3235:[3233],1559:[1715],
  2009:[1451,1452,1559,1623,2293],2010:[1450,1623,1704,2295]}
 for(const [id,list]of Object.entries(links))for(const other of list){
  const a=byId(+id).a,b=byId(other).a
  assert(a.some((x,j)=>!(j%2)&&b.some((v,k)=>!(k%2)&&x===v&&a[j+1]===b[k+1])),'joint R'+id+' and R'+other)
 }
 // R2009 meets the unchanged Baesan-ro exactly on its existing segment.
 const join=byId(2009).a.slice(-2),baesan=byId(1715)
 assert.ok(Math.abs(clearance(...join,baesan)+baesan.w/2)<.001)
 const blockers=new Map(),audit={prop:[],mesh:[]}
 let peak=0,roadSamples=0
 for(const r of selected){
  const p=plan18.paths[r.id],a=r.a
  assert.deepEqual(D.roads[r.id][2],p.before)
  assert.deepEqual(r.a,p.after)
  assert.equal(r.w,p.w)
  if(p.profile)assert.deepEqual(r.profile,p.profile)
  for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],u=a[j]-x,v=a[j+1]-z,n=ceil(hypot(u,v)*8)
   assert(n>0)
   for(let k=0;k<=n;k++){
    const w=p.profile?mix(p.profile[j*1.5-1],p.profile[j*1.5+2],k/n):r.w
    if(hitsLot(x+k*u/n,z+k*v/n,w/2))blockers.set(r.id,[x+k*u/n,z+k*v/n])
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
  assert(grade<.08,'grade regression R'+r.id)
 }
 for(const [k,v]of Object.entries(plan18.routes))assert.deepEqual(ST.routes[k],v)
 assert.equal(blockers.size,0,'road meets displayed lot '+JSON.stringify([...blockers]))
 for(const id of [25383,25384,25388])assert(roadReviewHolds.has(id)&&!retiredParts.has(id),'B'+id)
 assert(!roadReviewHolds.has(25372)&&!retiredParts.has(25372),'restore the old north end shed')
 let samples=0,largest=-Infinity
 for(const [vid,id]of [[309,1559],[540,2010],[749,2726]]){
  const r=routes[vid],fleet=traffic.filter(t=>t.path.id===vid)
  assert.ok(fleet.length&&!fleet.some(t=>t.walk||t.bus))
  const [coords,caps]=plan18.guides[vid],original=plan18.routes[vid][4]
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
 const near=(x,z)=>(x>=-4450&&x<=-4200&&z>170&&z<490)||(x>-4100&&x<-3780&&z>1200&&z<1430)||(x>-3510&&x<-3300&&z>1220&&z<1460)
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
  for(const p of tri)clear(...p,0,'mesh')
 }
 assert.deepEqual(audit,{prop:[],mesh:[]},'fixed object inside road')
 console.log('PASS Mohyeon',gl?'GPU':'CPU',selected.length,'roads,',roadSamples,'samples,',samples,'vehicle poses,',triangles,'props,',
     'peak 5m grade',peak.toFixed(4),'max body offset',largest.toFixed(3))
}
