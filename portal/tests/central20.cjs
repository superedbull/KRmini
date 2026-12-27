#!/usr/bin/env node
'use strict'
// node tests/central20.cjs [candidate.js] [--cpu]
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

const plan20=require('../detail/central20.json')
try{eval(source.slice(0,end)+'\n('+testCentral20.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function testCentral20(){
 resize();buildCity14()
 for(const i of [13969,13970,13971])assert(roadReviewHolds.has(i))
 for(const i of [28069,28016,28017,33760,33811])assert(!roadReviewHolds.has(i))
 const verge=[]
 let points=[]
 ctx.beginPath=()=>{points=[]}
 ctx.moveTo=(x,z)=>points.push([x,z]);ctx.lineTo=ctx.moveTo
 ctx.stroke=()=>{if(ctx.strokeStyle==='#a46f61'&&ctx.lineWidth===.44)verge.push(points)}
 drawStreetMap(ctx,-4270,4900,280,false,10)
 assert.equal(verge.length,6)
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
 for(const segment of verge){
  assert.equal(segment.length,2)
  for(const [x,z] of segment)assert(clearance(x,z,byID.get(3212))<-.22)
 }
 const adjacent={1518:[1443],1673:[1674],1674:[1675,1673],1675:[1670,2484,1674,2020],2388:[1485,2389],2389:[2388,2115],2560:[1444,2561,2562,2563],2561:[2560,2562,2563,2564],2562:[2560,2561],2563:[2560,2561,2564],2616:[2619],3212:[2468,2623,3214,3213]}
 let peak=0
 for(const r of selected){
  const p=plan20.paths[r.id],a=r.a
  assert.deepEqual(D.roads[r.id][2],p.before)
  assert.deepEqual(r.a,p.after)
  assert.equal(r.w,p.w)
  if(r.id===1518)assert(clearance(a.at(-2),a.at(-1),byID.get(1447))<-2.839,'lost Inbuk-ro connection')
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
 assert(peak<.15,'road grade '+peak)
 for(const [k,v]of Object.entries(plan20.routes))assert.deepEqual(ST.routes[k],v)
 let samples=0,worst=-Infinity,meeting=Infinity
 for(const [vid,id]of [[389,1674],[390,1675],[391,1675]]){
  const r=routes[vid],fleet=traffic.filter(t=>t.path.id===vid)
  assert(fleet.length&&fleet.every(t=>!t.bus))
  // Equal-speed traffic repeats after a lap. Check both meetings at
  // 4 cm intervals including rotated body corners on the southern bends.
  for(let i=0;i<fleet.length;i++)for(const v of fleet.slice(i+1)){
   const u=fleet[i]
   if(u.sign===v.sign)continue
   assert.equal(u.speed,v.speed)
   for(let n=0;n<2;n++){
    const center=((u.start+v.start+n*r.len)*.5)%r.len
    for(let j=-75;j<=75;j++){
     const d=j*.04
     if(center-abs(d)<0||center+abs(d)>r.len)continue
     const [x,z,a]=along(r,center+d,u.shift,true),[p,q,b]=along(r,center-d,v.shift,true)
     const c=abs(cos(a-b)),s=abs(sin(a-b))
     function separation(t){
      const dx=(x-p)*cos(t)+(z-q)*sin(t),dz=(z-q)*cos(t)-(x-p)*sin(t)
      return max(abs(dx)-2.225*(1+c)-.915*s,abs(dz)-.915*(1+c)-2.225*s)
     }
     const sep=max(separation(a),separation(b))
     assert(sep>0,'opposing traffic V'+vid+' at '+center+' off '+sep)
     meeting=min(meeting,sep)
    }
   }
  }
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
 const near=(x,z)=>(x> -3100&&x< -2870&&z>2060&&z<3050)||(x> -4400&&x< -3910&&z>4350&&z<5340)||(x> -5050&&x< -4900&&z>5240&&z<5370)
 const clear=(x,z,margin)=>{
  for(const r of selected)assert(clearance(x,z,r)>margin,'obstruction R'+r.id+' at '+[x,z])
 }
 for(const [rows,margin]of [[TREES,.24],[F.parking,2.65],[F.bays,2.82]])for(const [x,z]of rows)if(near(x,z))clear(x,z,margin)
 for(const s of panels)if(near(s.x,s.z))clear(s.x,s.z,0)
 const geometry=process.argv.find(v=>v.startsWith('--geometry='))
 const mesh=[]
 let triangles=0
 for(let j=cityTiers.bldEnd;j<ptr;j+=cpuBase14?19:27){
  const tri=[0,9,cpuBase14?14:18].map(k=>[buf[j+k],buf[j+k+2]])
  if(!tri.some(p=>near(...p)))continue
  if(geometry)mesh.push(tri)
  triangles++
  for(const p of tri)clear(...p,0)
 }
 if(geometry)fs.writeFileSync(geometry.slice(11),JSON.stringify(mesh))
 console.log('PASS Central Iksan',gl?'GPU':'CPU',selected.length,'roads,',samples,'vehicle poses,',triangles,'props,',
     'peak 5m grade',peak.toFixed(4),'max body offset',worst.toFixed(3),'meeting gap',meeting.toFixed(3))
}
