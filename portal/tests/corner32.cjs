#!/usr/bin/env node
// node tests/corner32.cjs dist/maps/iksan.js [--cpu]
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
const location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
function verify(){
 const B=11677,A=11678
 const b=D.buildings[B],a=D.buildings[A]
 assert.equal(b[14],'창인동1가 11')
 assert.equal(a[14],b[14])
 assert.equal(b[13],6);assert.equal(a[13],4)
 assert.equal(b[4],4.39);assert.equal(a[4],4.39)
 assert(!retiredParts.has(A)&&!retiredParts.has(B))
 assert.deepEqual(F.shops[A],[[1,1,5140],[1,1,7173]])
 assert(!F.shops[B]?.length)
 assert(!shopModel25.has(A))
 const m=shopModel25.get(B),draw=m.draw
 assert.deepEqual([...m.walls],[0,5])
 let triangles=0
 m.draw=(...args)=>{
  const t=ptr
  draw(...args)
  triangles=(ptr-t)/(cpu?19:27)
  assert(Number.isInteger(triangles)&&triangles>250&&triangles<1100)
  assert(buf.subarray(t,ptr).every(Number.isFinite))
 }
 resize();buildCity14()
 assert(ptr<=buf.length&&triangles>0)
 const street=fineRoads.find(r=>r.id===2119),access=fineRoads.find(r=>r.id===2271)
 assert.equal(street.name,'익산대로');assert.equal(access.k,'service')
 function edge(b,j){
  const f=Array.from({length:b[13]},(_,i)=>[b[8][2*i],0,b[8][2*i+1]])
  return sectionOf(f,j)
 }
 const E=edge(a,1),station=edge(b,0),G=edge(b,5)
 function position(e,u,d){
  return [e.x+e.dx*u+e.dz*d,e.z+e.dz*u-e.dx*d]
 }
 function nearest(r,x,z){
  let best=Infinity,U,V
  for(let k=2;k<r.a.length;k+=2){
   const X=r.a[k-2],Z=r.a[k-1],dx=r.a[k]-X,dz=r.a[k+1]-Z
   const t=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz),0,1)
   const u=X+t*dx,v=Z+t*dz,d=hypot(x-u,z-v)
   if(d<best){best=d;U=u;V=v}
  }
  return [U,altitude(U,V)+1.65,V,best-r.w/2]
 }
 // First contact with the upright wall along the line to a road-level
 // observer. Keep the physical roof test separate from plan overlap.
 function contact(x,y,z,v,i){
  const [X,Y,Z]=v,dx=X-x,dz=Z-z,p=D.buildings[i],a=p[8]
  let t=Infinity
  for(let j=0;j<p[13];j++){
   const k=(j+1)%p[13],u=a[2*j],w=a[2*j+1],hx=a[2*k]-u,hz=a[2*k+1]-w
   const det=dx*hz-dz*hx
   if(abs(det)<1e-10)continue
   const q=((u-x)*hz-(w-z)*hx)/det
   const s=((u-x)*dz-(w-z)*dx)/det
   if(q>1e-6&&q<1&&s>=0&&s<=1)t=min(t,q)
  }
  return t<1&&y+(Y-y)*t<roofs[i]
 }
 const nearby=D.buildings.flatMap((p,k)=>!retiredParts.has(k)&&hypot(p[2]-station.x,p[3]-station.z)<100?[k]:[])
 const data=panels.filter(p=>p.index===B||p.index===A)
 assert.equal(data.length,11)
 assert.deepEqual(data.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),[5140,7173])
 const originals=data.filter(p=>p.index===A)
 assert.equal(originals.length,2)
 let blocked=0,rays=0,oldRays=0
 for(const p of originals){
  const [i,j,name,u,y,w,h]=observed28.get(p.idStore)
  assert.equal(i,A);assert.equal(j,1);assert.equal(name,p.siteText)
  assert.equal(p.host32,B);assert.equal(p.edge32,0)
  const Y=roofs[A]-a[4]+y
  for(let m=-4;m<=4;m++)for(let n=0;n<=4;n++){
   const [x,z]=position(E,(u+m*w/8)*E.l,.317)
   blocked+=Number(contact(x,Y+n*h/4,z,nearest(street,x,z),B))
   oldRays++
  }
 }
 assert.equal(blocked,oldRays)
 const junction=access.a.slice(0,2)
 assert(hypot(junction[0]-street.a[4],junction[1]-street.a[5])<.001)
 const cornerEye=[junction[0],altitude(...junction)+1.65,junction[1]]
 let junctionRays=0
 const faces=[station,G],labels=[0,0]
 for(const p of data){
  const k=abs(p.dx-station.dx)<1e-6?0:1,e=faces[k],r=k?street:access
  labels[k]++
  assert(abs(p.dx-e.dx)+abs(p.dz-e.dz)<1e-6)
  const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
  assert(abs(u)+p.w/2<e.l/2)
  const d=(p.x-e.x)*e.dz-(p.z-e.z)*e.dx
  assert(d>.26&&d<.35&&p.y+p.h/2<roofs[B]&&p.y-p.h/2>altitude(p.x,p.z))
  for(let m=-4;m<=4;m++)for(let n=0;n<=4;n++){
   const [x,z]=position(e,u+p.w*m/8,d),v=nearest(r,x,z)
   const y=p.y+(n/4-.5)*p.h
   assert((v[0]-x)*e.dz-(v[2]-z)*e.dx>0)
   for(const i of nearby)assert(!contact(x,y,z,v,i),'blocked '+p.siteText+' '+i)
   for(const i of nearby)assert(!contact(x,y,z,cornerEye,i),'junction '+p.siteText+' '+i)
   junctionRays++
   rays++
  }
 }
 assert.deepEqual(labels,[6,5])
 const gaps=[]
 for(const [idx,e,r] of [[0,station,access],[1,G,street]]){
  let gap=Infinity
  for(let k=0;k<=100;k++){
   const [x,z]=position(e,e.l*(k/100-.5),.55)
   gap=min(gap,nearest(r,x,z)[3])
  }
  assert(gap>3)
  gaps.push([r.id,r.w,gap])
 }
 for(const [key,i,j,e] of [[223,B,5,G],[224,A,1,station]]){
  const [idx,r]=sourceRuns[322][key]
  assert.equal(idx,i);assert.equal(r.side,'왼쪽');assert.equal(r.road,2119)
  assert(r.edges.has(j));assert(changeTrip(mapRoadStep('road-322-'+key,sourceRuns,frontageRuns)))
  assert(hypot(cam.x-e.x,cam.z-e.z)<.005)
  if(i===A)for(const p of data){
   const d=-sin(cam.a)*p.dz-cos(cam.a)*p.dx
   assert(d>.5)
   const [x,y]=project(p.x,p.y,p.z)
   assert(x>0&&x<width&&y>0&&y<heightPx)
  }
 }
 console.log({cpu,triangles,total:ptr/(cpu?19:27),heights:[roofs[A],roofs[B]],blocked,oldRays,rays,junctionRays,gaps,labels})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
