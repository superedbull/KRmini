#!/usr/bin/env node
'use strict'
// node tests/terrace16.cjs [candidate.js] [--cpu]
// Compare the real terrain with and without the local terrace fit. No external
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

// Capture the pre-fit ordinates in the real terrain closure, and use the
// engine's own height() interpolator for both versions of each sample.
const start=' if(heights13.count&&!source){',finish=' for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){\n  const tile=i+cols*j'
for(const token of [start,finish])assert.equal(source.split(token).length,2,'Check terrace fit order')
let oldGrid16,changes16,toggle16
const engine=source.slice(0,end)
 .replace(start,' oldGrid16=Y.slice();'+start)
 .replace(finish,`changes16=[]
  for(let k=0;k<Y.length;k++)if(oldGrid16[k]!==Y[k])changes16.push([k,oldGrid16[k],Y[k]])
  oldGrid16=null
  toggle16=active=>{for(const [k,old,current]of changes16)Y[k]=active?current:old}
 `+finish)
try{eval(engine+'\n('+check16.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function check16(){
 const targets=[231,4131,5561,25149,36286,36288]
 const near=(x,z,d)=>targets.some(id=>Math.hypot(D.buildings[id][2]-x,D.buildings[id][3]-z)<d)
 const positions=[]
 assert.ok(changes16.length>0&&changes16.length<=35)
 for(const [k,old,current] of changes16){
  const x=relief.X[k%relief.n],z=relief.Z[Math.floor(k/relief.n)]
  assert.ok(near(x,z,68)&&Math.abs(old-current)<.70,'foundation node out of bounds')
  positions.push([x,z])
 }
 const sample=(x,z)=>{const h=altitude(x,z);assert.ok(Number.isFinite(h));return h}
 const sites=[],roadSamples=[]
 for(const [id,b] of D.buildings.entries()){
  if(retiredParts.has(id)||roadReviewHolds.has(id))continue
  const [kind,,x,z,,,,,p,,,,,n]=b,wall=[]
  if(near(x,z,240))for(let i=0,j=2*n-2;i<2*n;j=i,i+=2){
   const dx=p[j]-p[i],dz=p[j+1]-p[i+1],steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)*4))
   for(let s=0;s<steps;s++)wall.push(p[i]+dx*s/steps,p[i+1]+dz*s/steps)
  }
  sites.push({id,kind,x,z,p,n,wall})
 }
 // Sample roads and paths inside all affected neighbourhoods, across the
 // entire painted width and around bends. Include both ends of each strip.
 const roads=new Set()
 for(const r of paintedRoads52)for(let k=2;k<r.a.length;k+=2){
  const x=r.a[k-2],z=r.a[k-1],dx=r.a[k]-x,dz=r.a[k+1]-z,L=Math.hypot(dx,dz)
  if(!L||!positions.some(([u,v])=>{
   const t=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(L*L)))
   return Math.hypot(x+dx*t-u,z+dz*t-v)<65+r.w/2
  }))continue
  roads.add(r.id)
  const n=Math.ceil(3*L),m=2*Math.ceil(1.5*r.w)
  for(let s=0;s<=n;s++)for(let j=0;j<=m;j++){
   const d=r.w*(j/m-.5)
   roadSamples.push(x+s*dx/n-dz*d/L,z+s*dz/n+dx*d/L)
  }
 }
 assert.ok(roadSamples.length&&roads.size)
 const spots=[[-1609.42,1328.44],[-1442.306,1272.349],[-3723.266,1150.996],[-3639.884,1181.382],
  [-2153.395,3699.548],[-1946.166,3632.307],[-2114.16,3807.37],[-1820.912,2034.675],[-1726.043,1934.101],
  [-986.799,1149.761],[-1062.048,1167.439]]
 const contours=[[-2004.702,3742.982,15],[-3748.025,1128.404,20],[-1475.675,1367.33,20]]
 function measure(active){
  toggle16(active)
  const lots={},flags=[0,0,0]
  for(const {id,kind,x,z,p,n,wall}of sites){
   const h=sample(x,z)
   let corner=0,edge=0
   for(let i=0;i<2*n;i+=2)corner=Math.max(corner,Math.abs(sample(p[i],p[i+1])-h))
   for(let i=0;i<wall.length;i+=2)edge=Math.max(edge,Math.abs(sample(wall[i],wall[i+1])-h))
   lots[id]={h,corner,edge}
   if(kind==='apartments')flags[0]+=corner>1
   else{flags[1]+=corner>2;flags[2]+=corner>1}
  }
  const lanes=new Float64Array(roadSamples.length/2)
  for(let i=0;i<lanes.length;i++)lanes[i]=sample(roadSamples[2*i],roadSamples[2*i+1])
  return {flags,lots,lanes,marks:spots.map(([x,z])=>sample(x,z)),
   residual:contours.map(([x,z,y])=>Math.abs(sample(x,z)-y))}
 }
 const before=measure(false),after=measure(true)
 assert.deepEqual(after.marks,before.marks,'DXF spot elevation changed')
 for(let i=0;i<contours.length;i++)assert.ok(after.residual[i]<before.residual[i],'DXF contour residual '+i)
 for(let i=0;i<after.lanes.length;i++)if(before.lanes[i]!==after.lanes[i])throw Error('road changed at '+roadSamples.slice(2*i,2*i+2))
 for(const [id,p]of Object.entries(before.lots)){
  const q=after.lots[id]
  assert.equal(q.h,p.h,'centre height B'+id)
  assert.ok(q.corner<=p.corner+.0001&&q.edge<=p.edge+.0001,'worse wall relief B'+id)
 }
 for(const id of targets){
  const a=before.lots[id],b=after.lots[id]
  assert.ok(b.corner<a.corner-.01&&b.edge<a.edge-.01,'missing foundation fit B'+id)
  console.log('B'+id,'centre to furthest perimeter vertex (m)',a.corner.toFixed(3),b.corner.toFixed(3))
 }
 assert.ok(after.flags[0]<before.flags[0]&&after.flags[1]<before.flags[1]&&after.flags[2]<=before.flags[2])
 console.log('Buildings [apt >1m, other >2m, other >1m]',before.flags,after.flags)
 console.log('Unchanged roads and paths',roads.size,'samples',after.lanes.length)
 console.log('PASS terraces, centres, facade relief, ground, roads and spot heights')
}
