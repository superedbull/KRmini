#!/usr/bin/env node
'use strict'
// node tests/songhak20.cjs [candidate.js] [--cpu]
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

const plan20=require('../detail/songhak20.json')
try{eval(source.slice(0,end)+'\n('+testSonghak20.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function testSonghak20(){
 resize();buildCity14()
 const byID=new Map(paintedRoads52.map(r=>[r.id,r]))
 const selected=Object.keys(plan20.paths).map(id=>byID.get(+id))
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
 const links={2610:[2978,2979],2755:[2750,2757,3168,2968,2969,2970,2989,3182,2717],
  2901:[2982,2922,2596],2987:[2918,2990,2884,2916],2925:[2924],1733:[1471,1900],2899:[2898,1951]}
 for(const [id,list]of Object.entries(links))for(const other of list){
  const a=byId(+id).a,b=byId(other).a
  assert(a.some((x,j)=>!(j%2)&&b.some((v,k)=>!(k%2)&&x===v&&a[j+1]===b[k+1])),'joint R'+id+' and R'+other)
 }
 for(const [id,neighbour,index]of [[2610,2607,-2],[2975,2976,-2]]){
  const join=byId(id).a.slice(index).slice(0,2),host=byId(neighbour)
  assert.ok(Math.abs(clearance(...join,host)+host.w/2)<.001,'join R'+id+' R'+neighbour)
 }
 for(const id of [2986,3268]){
  const r=byId(id)
  assert.ok(clearance(r.a[0],r.a[1],byId(2987))<0,'R2987 to R'+id)
 }
 for(const id of [2975,2987,2901])assert(gunikHit79(...byId(id).a.slice(0,2),0),'R'+id+' to Gun-ik')
 const blockers=new Map(),audit={prop:[],mesh:[]}
 let peak=0,roadSamples=0
 for(const r of selected){
  const p=plan20.paths[r.id],a=r.a
  assert.deepEqual(D.roads[r.id][2],p.before)
  const prior=r.id===2987?sourcesI26.find(v=>v.id===2987):r
  assert.deepEqual(prior.a,p.after)
  const expected=paveI27(prior)
  assert.deepEqual(r.a,expected.a)
  assert.equal(r.w,p.w)
  if(p.profile){assert.deepEqual(prior.profile,p.profile);assert.deepEqual(r.profile,expected.profile)}
  for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],u=a[j]-x,v=a[j+1]-z,n=ceil(hypot(u,v)*8)
   assert(n>0)
   for(let k=0;k<=n;k++){
    const w=r.profile?mix(r.profile[j*1.5-1],r.profile[j*1.5+2],k/n):r.w
    if(hitsLot(x+k*u/n,z+k*v/n,w/2)){
     // The western branch beyond R2990 retains its previous pavement
     // and all existing raw-registry contacts outside the audit boundary.
     assert(r.id===2987&&x<=p.after.at(-4)&&z>2000,'unexpected footprint on R'+r.id+' at '+j)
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
  assert(grade<.08,'grade regression R'+r.id)
 }
 for(const [k,v]of Object.entries(plan20.routes))assert.deepEqual(ST.routes[k],v)
 const tail=plan20.paths[2987]
 assert.deepEqual(tail.after.slice(-4),tail.before.slice(-4))
 let samples=0,largest=-Infinity
 for(const [vid,id]of [[817,2901],[832,2987],[833,2987]]){
  const r=routes[vid],fleet=traffic.filter(t=>t.path.id===vid)
  assert.ok(fleet.length&&!fleet.some(t=>t.walk||t.bus))
  const [coords,caps]=plan20.guides[vid],original=plan20.routes[vid][4]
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
 const near=(x,z)=>x>=-5180&&x<-3880&&z>=1160&&z<=2840
 const clear=(x,z,margin,tag)=>{
  for(const r of selected)if(x>r.x-5&&x<r.u+5&&z>r.z-5&&z<r.v+5){
   const d=clearance(x,z,r)
   if(d<margin&&audit[tag].length<12)audit[tag].push([r.id,x,z,d])
  }
 }
 for(const [x,z]of TREES)if(near(x,z))clear(x,z,.24,'prop')
 for(const [rows,length,width]of [[F.bays,1.335,2.52],[F.parking,2.4,.99]]){
  for(const [x,z,a] of rows)if(near(x,z)){
   for(const u of [-length,0,length])for(const v of [-width,0,width])
    clear(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),.01,'prop')
  }
 }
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
 console.log('PASS Songhak',gl?'GPU':'CPU',selected.length,'roads,',roadSamples,'samples,',samples,'vehicle poses,',triangles,'props,',
     'peak 5m grade',peak.toFixed(4),'max body offset',largest.toFixed(3))
}
