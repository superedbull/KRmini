#!/usr/bin/env node
'use strict'
// node tests/slope18.cjs [candidate.js] [--cpu]
// Compare the real terrain with and without the approach grade correction. No external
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

// Compare the two surfaces on exactly the same triangulation. This hook
// excludes the independent plinth adjustments which follow the road fit.
const start=' if(!source&&heights13.count>0&&riverArea){\n  const approaches18='
const finish=' // Each group has [building, footprint check, adjustments].'
for(const token of [start,finish])assert.equal(source.split(token).length,2,'Check grade correction order')
let grid18,changes18,toggle18
const engine=source.slice(0,end)
 .replace(start,' grid18=Y.slice();'+start)
 .replace(finish,`changes18=[]
  for(let k=0;k<Y.length;k++)if(grid18[k]!==Y[k])changes18.push([k,grid18[k],Y[k]])
  grid18=null
  toggle18=on=>{for(const [k,h0,h1]of changes18)Y[k]=on?h1:h0}
 `+finish)
try{eval(engine+'\n('+check18.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function check18(){
 const targets=new Set([1603,1566,2073,212])
 const frozen=new Set([1376,1904,1086,2070,2072,2075,2077,1635,2076,2330])
 const positions=changes18.map(([k,h0,h1])=>{
  assert.ok(Math.abs(h0-h1)<.191)
  return [relief.X[k%relief.n],relief.Z[Math.floor(k/relief.n)]]
 })
 assert.equal(changes18.length,11)
 const markers=[
  [-1178.923,3612.88],[-1610.512,3672.623],[-1483.785,3659.249],[-1222.505,3599.007],
  [-1230.155,3631.784],[-1617.503,3640.545],[-2112.236,1894.042],[-1175.833,3627.239],
  [-1481.781,3623.258],[-1276.79,3603.509],[-1611.072,3673.79]
 ]
 const value=(x,z)=>{
  const h=altitude(x,z)
  assert.ok(Number.isFinite(h))
  return h
 }
 const controls=markers.slice(),protectedRoads=new Set()
 // Verify both actual water sections and a four-metre strip along each bank.
 let waterSamples=0
 for(const {a,w} of waterGeometry().rivers){
  const p=alongRail(a)
  for(let i=0;i<=Math.ceil(p.len*2);i++){
   const [x,z,dx,dz]=railAt(p,Math.min(p.len,i*.5))
   if(x< -1660||x> -1120||z<3550||z>3720)continue
   for(let j=-12;j<=12;j++){
    const d=(w*.5+4)*j/12
    controls.push([x-dz*d,z+dx*d])
    waterSamples++
   }
  }
 }
 assert.ok(waterSamples>24000,'missing Dongcheon water section')
 // Intersecting corridors are checked every 25 cm, across the whole
 // painted width. Include paths, bridges and both ends of every strip.
 for(const r of paintedRoads52){
  if(targets.has(r.id))continue
  for(let i=2;i<r.a.length;i+=2){
   const x=r.a[i-2],z=r.a[i-1],dx=r.a[i]-x,dz=r.a[i+1]-z,L=Math.hypot(dx,dz)
   if(!L)continue
   if(!frozen.has(r.id)&&!positions.some(([u,v])=>{
    const t=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(L*L)))
    return Math.hypot(x+dx*t-u,z+dz*t-v)<60+r.w/2
   }))continue
   protectedRoads.add(r.id)
   const m=Math.ceil(L*4),n=2*Math.ceil(r.w*2)
   for(let j=0;j<=m;j++){
    const u=x+j*dx/m,v=z+j*dz/m
    if(!positions.some(([a,b])=>Math.hypot(u-a,v-b)<50+r.w/2)){
     if(!frozen.has(r.id))continue
     controls.push([u,v],[u-dz*r.w/(2*L),v+dx*r.w/(2*L)],[u+dz*r.w/(2*L),v-dx*r.w/(2*L)])
     continue
    }
    for(let k=0;k<=n;k++){
     const d=r.w*(k/n-.5)
     controls.push([u-dz*d/L,v+dx*d/L])
    }
   }
  }
 }
 for(const id of frozen)assert(protectedRoads.has(id),'missing control road R'+id)
 const buildings=[]
 for(const [id,b] of D.buildings.entries()){
  if(retiredParts.has(id)||roadReviewHolds.has(id))continue
  if(!positions.some(([x,z])=>Math.hypot(x-b[2],z-b[3])<120))continue
  const p=b[8],wall=[]
  for(let j=0,k=b[13]*2-2;j<2*b[13];k=j,j+=2){
   const dx=p[j]-p[k],dz=p[j+1]-p[k+1],L=Math.ceil(Math.hypot(dx,dz)*5)
   for(let t=0;t<L;t++)wall.push([p[k]+dx*t/L,p[k+1]+dz*t/L])
  }
  buildings.push([id,b[2],b[3],wall])
 }
 function read(active){
  toggle18(active)
  const roads={},lots={}
  for(const r of paintedRoads52)if(targets.has(r.id)){
   const path=alongRail(r.a),all=[[],[],[]]
   let grade=0,edge=0,jerk=0,cross=0
   for(let i=0;i<=Math.floor(path.len*4);i++){
    const [x,z,u,v]=railAt(path,i*.25)
    for(let j=0;j<3;j++){
     const d=r.w*(j-1)/2,y=all[j]
     y[i]=value(x-v*d,z+u*d)
     if(i>=20)edge=Math.max(edge,Math.abs(y[i]-y[i-20])/5)
    }
    const y=all[1]
    if(i>=20)grade=Math.max(grade,Math.abs(y[i]-y[i-20])/5)
    if(i>=16)jerk=Math.max(jerk,Math.abs(y[i]-2*y[i-8]+y[i-16]))
    cross=Math.max(cross,Math.abs(all[0][i]-all[2][i])/r.w)
   }
   roads[r.id]={grade,edge,jerk,cross,ends:[all[1][0],value(...r.a.slice(-2))]}
  }
  for(const [id,x,z,wall] of buildings){
   const h=value(x,z),samples=wall.map(([a,b])=>value(a,b))
   lots[id]={h,samples,relief:samples.reduce((v,y)=>Math.max(v,Math.abs(h-y)),0)}
  }
  return {roads,lots,control:controls.map(([x,z])=>value(x,z))}
 }
 const before=read(false),after=read(true)
 for(const id of targets){
  const p=before.roads[id],q=after.roads[id]
  assert.ok(q.grade<p.grade&&q.grade<.145,'5 m grade R'+id)
  assert.ok(q.edge<p.edge&&q.edge<.15,'edge grade R'+id)
  assert.ok(q.jerk<=p.jerk+.0001&&q.cross<=p.cross+.0001,'crossfall or crest R'+id)
  assert.deepEqual(q.ends,p.ends,'junction R'+id)
  console.log('R'+id,'5 m centre and edge maxima (%)',...[p.grade,q.grade,p.edge,q.edge].map(t=>(100*t).toFixed(2)))
 }
 for(let i=0;i<controls.length;i++)assert.equal(after.control[i],before.control[i],'protected road or marker '+controls[i])
 let change=0
 for(const [id,p] of Object.entries(before.lots)){
  const q=after.lots[id]
  assert.equal(q.h,p.h,'building centre B'+id)
  assert.ok(q.relief<=p.relief+.0001,'wall relief B'+id)
  for(let j=0;j<p.samples.length;j++)change=Math.max(change,Math.abs(q.samples[j]-p.samples[j]))
 }
 assert.ok(change<.05)
 console.log('Protected roads',protectedRoads.size,'water samples',waterSamples,'fixed samples',controls.length,'buildings',buildings.length,'wall change max (m)',change)
 console.log('PASS junctions, bridges, bank, road profiles and surrounding lots')
}
