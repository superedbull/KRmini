#!/usr/bin/env node
'use strict'
// node tests/madong_grade16.cjs [candidate.js] [--cpu]
// Compare the real terrain with and without the Seonhwa 1-ro 3-gil grade correction. No external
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

// Toggle only the two grade corrections inside the same triangulated surface.
const hook=' if(madongGround16)for(const [k,h] of madongGround16)Y[k]=h'
assert.equal(source.split(hook).length,2)
let enableGrade16,changes16
const engine=source.slice(0,end).replace(hook,`
 assert.equal(madongGround16?.length,2)
 changes16=madongGround16.map(([k,h])=>[k,Y[k],h])
 enableGrade16=active=>{for(const [k,before,after] of changes16)Y[k]=active?after:before}
`+hook)
try{eval(engine+'\n('+check16.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function check16(){
 const r=paintedRoads52.find(row=>row.id===186)
 assert.equal(r.w,4)
 assert.deepEqual(r.a,madong16.paths[186].after)
 const path=alongRail(r.a)
 assert.ok(path.len>109&&path.len<111)
 for(const [j,[k,old,h]] of changes16.entries()){
  assert.ok(Math.abs(relief.X[k%relief.n]+1459.64)<.01)
  assert.ok(Math.abs(relief.Z[Math.floor(k/relief.n)]-[2133.83,2138.8][j])<.01)
  assert.ok(Math.abs(h-[21.78,21.62][j])<.001)
  assert.ok(old>h&&old-h<.18)
 }
 // Both ends and survey controls 35604029 #6007, #6054, #6005 and #3DD.
 const fixed=[r.a.slice(0,2),r.a.slice(-2),[-1494.604,2136.482],[-1512.945,2122.328],
              [-1383.476,2145.446],[-1436.8,2143.9]]
 const roads=new Set()
 const near=(x,z,d)=>Math.hypot(x+1459.64,z-2136.31)<d
 for(const s of paintedRoads52)if(s.id!==186){
  const p=alongRail(s.a)
  for(let j=0;j<=Math.ceil(4*p.len);j++){
   const [x,z,u,v]=railAt(p,Math.min(p.len,j*.25))
   if(!near(x,z,60+s.w/2))continue
   roads.add(s.id)
   const n=Math.ceil(2*s.w)
   for(let i=-n;i<=n;i++){
    const d=s.w*i/(2*n)
    fixed.push([x-v*d,z+u*d])
   }
  }
 }
 for(const i of [3,216,1379])assert.ok(roads.has(i),'missing protected junction road R'+i)
 const sites=[]
 for(const [id,b] of D.buildings.entries()){
  if(retiredParts.has(id)||roadReviewHolds.has(id)||!near(b[2],b[3],125))continue
  const p=b[8],wall=[]
  for(let i=0,j=2*b[13]-2;i<2*b[13];j=i,i+=2){
   const dx=p[j]-p[i],dz=p[j+1]-p[i+1],n=Math.ceil(Math.hypot(dx,dz)*8)
   for(let s=0;s<n;s++)wall.push([p[i]+s*dx/n,p[i+1]+s*dz/n])
  }
  sites.push([id,b[2],b[3],wall])
 }
 function measure(active){
  enableGrade16(active)
  const strips=[[],[],[]],lots={}
  let grade=0,jerk=0,edge=0,cross=0,peak=0
  for(let i=0;i<=Math.floor(path.len*4);i++){
   const [x,z,u,v]=railAt(path,i*.25)
   for(let j=0;j<3;j++){
    const d=(j-1)*r.w/2,a=strips[j]
    a.push(altitude(x-v*d,z+u*d))
    if(i>=20&&j!==1)edge=Math.max(edge,Math.abs(a[i]-a[i-20])/5)
   }
   const y=strips[1]
   if(i>=20&&Math.abs(y[i]-y[i-20])/5>grade){grade=Math.abs(y[i]-y[i-20])/5;peak=i*.25}
   if(i>=16)jerk=Math.max(jerk,Math.abs(y[i]-2*y[i-8]+y[i-16]))
   cross=Math.max(cross,Math.abs(strips[0][i]-strips[2][i])/r.w)
  }
  for(const [id,x,z,wall]of sites){
   const h=altitude(x,z),edge=wall.map(([a,b])=>altitude(a,b))
   lots[id]={h,edge,relief:edge.reduce((m,y)=>Math.max(m,Math.abs(y-h)),0)}
  }
  return {grade,edge,cross,jerk,peak,lots,controls:fixed.map(([x,z])=>altitude(x,z))}
 }
 const a=measure(false),b=measure(true)
 assert.ok(a.grade>.16&&a.peak>=97.75&&a.peak<=99.5)
 assert.ok(b.grade<.145&&b.edge<.15&&b.jerk<a.jerk&&b.cross<=a.cross+.00001)
 assert.deepEqual(b.controls,a.controls)
 assert.ok(a.lots[8031])
 let largest=0
 for(const [id,q]of Object.entries(b.lots)){
  const p=a.lots[id]
  assert.equal(q.h,p.h,'centre B'+id)
  assert.ok(q.relief<=p.relief+.0001,'wall relief B'+id)
  for(let j=0;j<q.edge.length;j++){
   const delta=Math.abs(p.edge[j]-q.edge[j])
   if(delta>0)assert.equal(+id,8031,'unexpected wall movement B'+id)
   largest=Math.max(largest,delta)
  }
 }
 assert.ok(largest<.067)
 console.log('R186 centre and edge maxima (%)',...[a.grade,b.grade,a.edge,b.edge].map(v=>(100*v).toFixed(2)))
 console.log('Fixed samples',fixed.length,'buildings',sites.length,'max. B8031 ground change (m)',largest)
 console.log('PASS Seonhwa 1-ro 3-gil, Boseok-ro and surrounding lots')
}
