#!/usr/bin/env node
// node tests/madong36.cjs dist/maps/iksan.js [--cpu] [--original] [--dxf=archive.zip]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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
const original=process.argv.includes("--original")
const location={hash:"",search:original?"?madong36=0":""}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
function verify(){
 const near=(v,u,t=1e-6)=>assert(Math.abs(v-u)<t,`${v} differs from ${u}`)
 const body=D.buildings[20276],other=D.buildings[20272],twin=D.buildings[20277]
 const face=b=>Array.from({length:b[13]},(_,i)=>[b[8][i*2],0,b[8][i*2+1]])
 const shell=b=>b[8].slice(0,b[13]*2)
 const area=b=>{
  const a=face(b)
  return a.reduce((s,p,i)=>{const q=a[(i+1)%a.length];return s+p[0]*q[2]-p[2]*q[0]},0)/2
 }
 assert.equal(madong36,!original)
 assert.equal(hashText(JSON.stringify(kitchenSource36)),2428950323)
 assert.equal(hashText(JSON.stringify(twin)),527096301)
 assert.equal(body[14],'마동 76-14')
 assert.equal(other[14],'마동 76-11')
 assert.equal(body[14],twin[14])
 assert.equal(body[4],4.39);assert.equal(body[5],1)
 assert.deepEqual(F.shops[20276],[[9,1,8441]])
 assert.equal(D.links[8441],20276)
 assert.equal(S[8441][5],'서동로30길 7')
 assert(!F.shops[20277]?.length)
 assert(!roadReviewHolds.has(20276)&&!roadReviewHolds.has(20272))
 assert.equal(roadReviewHolds.has(20277),!original)
 assert.equal(heldOutlines.has(twin),!original)
 assert(!heldOutlines.has(body)&&!retiredParts.has(20276))
 const e=sectionOf(face(body),9)
 const model=shopModel25.get(20276)
 let count=0,points=[]
 if(!original){
  assert.deepEqual([...model.walls],[9])
  assert.equal(body[13],10)
  assert.equal(body[8].length,20)
  assert.equal(body[9].length,12)
  assert.deepEqual(face(body).filter((_,k)=>![1,3,5,8].includes(k)),[...face(twin).slice(2),...face(twin).slice(0,2)])
  for(const n of [1,3,5,8])for(const j of [0,2]){
   const a=face(body);near(a[n][j],(a[n-1][j]+a[n+1][j])/2)
  }
  const f=face(body);let triangles=0
  for(let j=0;j<body[9].length;j+=3){
   const [p,q,r]=body[9].slice(j,j+3).map(n=>f[n])
   const t=((q[0]-p[0])*(r[2]-p[2])-(q[2]-p[2])*(r[0]-p[0]))*.5
   assert(t<0);triangles-=t
  }
  near(area(body),116.32858,.001);near(area(body),area(twin));near(triangles,area(body))
  near(e.l,9.351,.002);assert(e.dx<0&&e.dz<0)
  const draw=model.draw,stride=cpu?19:27
  model.draw=(...args)=>{
   const start=ptr;draw(...args)
   assert(ptr<=buf.length&&(ptr-start)%stride===0)
   count++;assert(buf.subarray(start,ptr).every(Number.isFinite))
   for(let i=start;i<ptr;i+=stride)for(let j of cpu?[0,9,14]:[0,9,18])points.push([buf[i+j],buf[i+j+2]])
  }
 }else{
  assert.equal(body,kitchenSource36);assert(!model)
 }
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 const liveLots=new Set([...occupiedLots.values()].flat().map(l=>l.v))
 assert(liveLots.has(body[8])&&liveLots.has(other[8]))
 assert.equal(liveLots.has(twin[8]),original)
 assert.equal(liveLots.has(kitchenSource36[8]),original)
 assert(hitsLot(body[2],body[3],.1))
 assert.equal(panels.filter(p=>p.index===20277).length,0)
 const group=panels.filter(p=>p.index===20276)
 const primary=group.filter(p=>p.idStore===8441)
 assert.equal(primary.length,1)
 if(!original){
  assert.equal(count,1)
  assert(points.length>300)
  assert.equal(primary[0].siteText.replaceAll(' ',''),'군산순대국')
  const position=p=>(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
  assert(position(primary[0])<0) // Looking at j9, negative u is the right side.
  assert(position(group.find(p=>p.siteText==='마음을 담은 한그릇'))>0)
  assert(group.some(p=>p.siteText==='7'))
  for(let p of group){
   assert((p.x-e.x)*e.dz-(p.z-e.z)*e.dx>.25)
   assert(Math.abs(position(p))+p.w/2<e.l/2)
   assert(p.y+p.h/2<roofs[20276])
  }
 }
 // These are public source indices. The retained entries must not shift links.
 assert.deepEqual(sourceRuns[222].slice(6,10).map(p=>p[0]),[21484,20277,20276,21486])
 assert.equal(sourceRuns[222][8][1].address,'서동로30길 7')
 assert.deepEqual([...sourceRuns[222][8][1].edges],[9])
 assert.equal(frontageRuns[222].some(([id])=>id===20277),original)
 for(const n of [6,8,9,24]){
  const src='road-222-'+n,dst=mapRoadStep(src,sourceRuns,frontageRuns)
  assert.equal(mapRoadStep(dst,frontageRuns,sourceRuns),src)
  assert(changeTrip(dst))
  if(n===8){near(cam.x,e.x,.05);near(cam.z,e.z,.05)}
 }
 const a=D.roads[1903][2],road=paintedRoads52.filter(r=>r.id===1903)
 assert.equal(road.length,1)
 const {a:r,w}=road[0];near(w,5.68)
 assert.deepEqual(a,[-1727.88,2905.1,-1610.92,2936.36,-1535.68,2951.49,-1508.7,2962.22,-1485.73,2978.13,-1309.35,3100.32,-1262.77,3132.74,-1201.1,3182.49])
 assert.deepEqual(r.slice(0,2),a.slice(0,2));assert.deepEqual(r.slice(-6),a.slice(-6))
 if(!original)assert.deepEqual(r.slice(16,20),a.slice(6,10))
 if(original)assert.deepEqual(r,a)
 else assert.deepEqual(r.slice(2,16),[-1691.08,2915.45,-1639.05,2929.23,-1619.23,2933.79,-1610.92,2936.36,-1605.78,2937.93,-1523.84,2957.56,-1519.40,2958.73])
 const gap=([x,z],v=r)=>{
  let best=Infinity
  for(let j=2;j<v.length;j+=2){
   const dx=v[j]-v[j-2],dz=v[j+1]-v[j-1],u=x-v[j-2],t=z-v[j-1]
   const f=clamp((u*dx+t*dz)/(dx*dx+dz*dz),0,1)
   best=Math.min(best,Math.hypot(u-f*dx,t-f*dz))
  }
  return best
 }
 const clearance=(b,v)=>{
  const f=face(b);let d=Infinity
  for(const [j,p]of f.entries()){
   const q=f[(j+1)%f.length]
   for(let n=0;n<=128;n++)d=Math.min(d,gap([mix(p[0],q[0],n/128),mix(p[2],q[2],n/128)],v))
  }
  return d-w/2
 }
 const gaps=[clearance(kitchenSource36,a),clearance(other,a),clearance(body,r),clearance(other,r)]
 near(gaps[0],-.823,.003);near(gaps[1],-2.538,.005)
 if(!original){
  near(gaps[2],1.164,.003);near(gaps[3],.496,.005)
  const trim=Math.min(...points.map(p=>gap(p)))-w/2
  assert(trim>.51);gaps.push(trim)
 }
 const east=D.buildings[20359]
 near(clearance(east,a),-.887,.005)
 if(!original)near(clearance(east,r),1.802,.005)
 const ends=[]
 for(const [id,cuts] of [[487,[-1659.27,2923.44,-1560.26,2946.55]],[488,[-1522.72,2956.65,-1429.32,3017.21]],[489,[-1418.07,3025,-1203.43,3180.61]]]){
  const path=routes[id],raw=ST.routes[id][4]
  assert.deepEqual([...raw.slice(0,2),...raw.slice(-2)],cuts)
  assert.equal(path.name,'서동로30길');assert(!path.walk&&path.w===w)
  assert.equal(path.a.length,original?raw.length/2-1:id===488?6:5)
  const first=path.a[0],last=path.a.at(-1)
  const x=last.x+last.dx*last.l,z=last.z+last.dz*last.l
  near(first.x,cuts[0]);near(x,cuts[2])
  if(original){near(first.z,cuts[1]);near(z,cuts[3])}
  else for(const seg of path.a){
   assert(seg.dx>0&&seg.l>0)
   for(let n=0;n<=40;n++){
    const d=seg.s+seg.l*n/40
    const [a,b]=along(path,d,0,true)
    near(gap([a,b]),0)
    for(const offset of [-1.17,1.17]){
     const [u,v,,blocked]=along(path,d,offset,true)
     assert(!blocked&&gap([u,v])<=1.170001)
    }
   }
  }
  ends.push([id,+(first.z-cuts[1]).toFixed(3),+(z-cuts[3]).toFixed(3)])
 }
 console.log({cpu,original,triangles:points.length/3,gaps:gaps.map(d=>+d.toFixed(3)),ends})
 const zip=process.argv.find(s=>s.startsWith('--dxf='))
 if(zip&&!original)require('node:child_process').execFileSync('/usr/bin/python3',['-B',__dirname+'/../audit/madong36.py',zip.slice(6)],{input:JSON.stringify({a,r,w,old:shell(kitchenSource36),body:shell(body),other:shell(other),east:shell(east)}),stdio:['pipe','inherit','inherit']})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
