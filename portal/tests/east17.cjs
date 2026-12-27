#!/usr/bin/env node
'use strict'
// node tests/east17.cjs [candidate.js] [--cpu]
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

const plan17=require('../detail/east17.json')
try{eval(source.slice(0,end)+'\n('+testEast17.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function testEast17(){
 resize();buildCity14()
 const byID=new Map(paintedRoads52.map(r=>[r.id,r]))
 const selected=Object.keys(plan17.paths).map(id=>byID.get(+id))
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
 const adjacent={3352:[3316,3350,3300],3350:[3352,3351,3354],2552:[1602,2556,2554,2553,2557],
  1561:[1613,1671,1599,1606,2099],1613:[1808,1606,1561,1671,1608,1791]}
 let peak=0
 for(const r of selected){
  const p=plan17.paths[r.id],a=r.a
  assert.deepEqual(D.roads[r.id][2],p.before)
  assert.deepEqual(r.a,p.after)
  assert.equal(r.w,p.w)
  if(r.id===1613){
   // Preserve the parking entrance and use the midpoint of DXF #4E02/#4E54.
   assert.deepEqual(a.slice(0,2),p.before.slice(0,2))
   assert.deepEqual(a.slice(6,10),[-1526.75,2827.7,-1532.48,2816.27])
   assert(r.profile[14]>=5.5)
  }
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
 for(const [k,v]of Object.entries(plan17.routes))assert.deepEqual(ST.routes[k],v)
 let samples=0,worst=-Infinity
 for(const [vid,id]of [[311,1561],[347,1613],[348,1613]]){
  const r=routes[vid],fleet=traffic.filter(t=>t.path.id===vid)
  assert(fleet.length&&fleet.every(t=>!t.bus))
  for(const shift of new Set(fleet.map(t=>t.shift))){
   let last
   for(let j=0;j<=Math.ceil(r.len*10);j++){
    const [x,z,a,blocked]=along(r,min(j*.1,r.len),shift,true)
    assert(!blocked&&!vehicleClips(x,z,a,false,r.walk),'body V'+vid+' '+[x,z])
    assert(clearance(x,z,byID.get(id))<-.92,'wheel path V'+vid)
    if(last)assert(hypot(x-last[0],z-last[1])<.22,'discontinuous V'+vid)
    last=[x,z]
    for(const u of [-2.225,2.225])for(const v of [-.915,.915]){
     const bx=x+u*cos(a)-v*sin(a),bz=z+u*sin(a)+v*cos(a)
     worst=max(worst,clearance(bx,bz,byID.get(id)))
    }
    samples++
   }
  }
 }
 assert(worst<=.0001,"vehicle outside its street "+worst)
 const near=(x,z)=>(x> -1980&&x< -1430&&z>2670&&z<3020)||(x> -871&&x< -497&&z>2475&&z<2790)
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
 console.log('PASS East Iksan',gl?'GPU':'CPU',selected.length,'roads,',samples,'vehicle poses,',triangles,'props,',
     'peak 5m grade',peak.toFixed(4),'max body offset',worst.toFixed(3))
}
