#!/usr/bin/env node
'use strict'
// node tests/extra18.cjs [candidate.js] [--cpu]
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

const plan18=require('../detail/extra18.json')
try{eval(source.slice(0,end)+'\n('+testExtra18.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function testExtra18(){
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
 const adjacent={1450:[1718,1719,1454,1453,2010,1623,1644,2294,1455,1704,2258,1457,2011],
    1590:[1585,1621,1731,1556]}
 let peak=0
 for(const r of selected){
  const p=plan18.paths[r.id],a=r.a
  assert.deepEqual(D.roads[r.id][2],p.before)
  assert.deepEqual(r.a,p.after)
  assert.equal(r.w,p.w)
  if(p.profile)assert.deepEqual(r.profile,p.profile)
  for(const id of adjacent[r.id]){
   const q=byID.get(id)
   assert(a.some((x,i)=>!(i%2)&&q.a.some((u,j)=>!(j%2)&&x===u&&a[i+1]===q.a[j+1])),'junction R'+r.id+' R'+id)
  }
  for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],u=a[j]-x,v=a[j+1]-z,n=ceil(hypot(u,v)*8)
   assert(n>0)
   for(let k=0;k<=n;k++){
    const w=p.profile?mix(p.profile[j*1.5-1],p.profile[j*1.5+2],k/n):r.w
    assert(!hitsLot(x+k*u/n,z+k*v/n,w/2),'road on building R'+r.id+' '+[x+k*u/n,z+k*v/n])
   }
  }
  const run=alongRail(a),e=[]
  for(let j=0;j<=floor(run.len*4);j++){
   const [x,z]=railAt(run,j/4)
   e.push(altitude(x,z))
   if(j>=20)peak=max(peak,abs(e[j]-e[j-20])/5)
  }
 }
 assert(peak<.15)
 const near=(x,z)=>(x> -2410&&x< -2200&&z>2760&&z<3040)||(x> -3650&&x< -3350&&z>1120&&z<1640)
 // No through route has been added to these residential streets. Include
 // passing vehicles at nearby junctions and check them against buildings.
 let samples=0
 for(const v of routes){
  const fleet=traffic.filter(t=>t.path.id===v.id)
  if(!fleet.length)continue
  const variants=new Set()
  for(const t of fleet){
   const key=[t.shift,!!t.bus].join(':')
   if(variants.has(key))continue
   variants.add(key)
   for(let j=0;j<=ceil(v.len*2);j++){
    const [x,z,a,blocked]=along(v,min(j*.5,v.len),t.shift,true)
    if(near(x,z)&&selected.some(r=>clearance(x,z,r)<5)){
     assert(!blocked&&!vehicleClips(x,z,a,!!t.bus,v.walk),'body V'+v.id+' '+[x,z])
     samples++
    }
   }
  }
 }
 const clear=(x,z,margin)=>{
  for(const r of selected)assert(clearance(x,z,r)>margin,'obstruction R'+r.id+' at '+[x,z])
 }
 for(const [rows,margin]of [[TREES,.24],[F.parking,2.65],[F.bays,2.82]])for(const [x,z]of rows)if(near(x,z))clear(x,z,margin)
 for(const s of panels)if(near(s.x,s.z))clear(s.x,s.z,0)
 let triangles=0
 for(let j=cityTiers.bldEnd;j<ptr;j+=cpuBase14?19:27){
  const tri=[0,9,cpuBase14?14:18].map(k=>[buf[j+k],buf[j+k+2]])
  if(!tri.some(p=>near(...p)))continue
  triangles++
  for(const p of tri)clear(...p,0)
 }
 console.log('PASS Seonhwa and Seodong',gl?'GPU':'CPU',selected.length,'roads,',samples,'vehicle poses,',triangles,'props,',
     'peak 5m grade',peak.toFixed(4))
}
