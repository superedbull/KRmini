#!/usr/bin/env node
// node tests/roads38.cjs dist/maps/iksan.js 2 [--cpu]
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
nodes.relief22={...element(),dataset:{defaultFactor:process.argv.slice(3).find(x=>!x.startsWith("--"))||'2'}}
function verify(){
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 assert(survey38)
 const widths=new Map([
  [1686,[5.68,3.85,8]],[1484,[5.68,5.2,20]],[1504,[5.68,5.3,17]],
  [2207,[5.68,2.9,19]],[2203,[5.68,3.8,4]],[1488,[4.02,3,2]],[1507,[5.68,5.1,0]]
 ])
 assert.deepEqual(Object.keys(lanes38).map(Number),[...widths.keys()].sort((a,b)=>a-b))
 // Keep the two runs of the archive distinct. The reference has the
 // split paint at the campus gate, just as the displayed map does.
 function load(suffix){
  const sheet=fs.readFileSync(__dirname+'/../dist/audit/pavement'+suffix+'.csv','utf8').trim()
  const result=new Map()
  for(const line of sheet.split(/\r?\n/).slice(1)){
   const row=line.split(',')
   assert.equal(row.length,8)
   const [id,name,i,w,area,ratio,centre]=row,key=id+'-'+i
   assert(!result.has(key))
   result.set(key,{id:+id,i:+i,w:+w,area:+area,centre:+centre})
  }
  return result
 }
 const before=load('37-recheck'),after=load('38')
 assert.equal(before.size,1415)
 assert.equal(after.size,1345)
 for(const k of after.keys())assert(before.has(k),'New overlap '+k)
 const removed=[...before].filter(([k])=>!after.has(k)).map(([,v])=>v)
 assert.equal(removed.length,70)
 assert.equal(removed.filter(v=>v.centre).length,5)
 assert(removed.every(v=>widths.has(v.id)))
 const shown=sinPaint74||paintedRoads52
 const roads=new Map(shown.map(r=>[r.id,r]))
 const touched=new Map()
 for(const [id,[was,now,n]]of widths){
  const r=roads.get(id),old=previous37.get(id)
  assert.equal(shown.filter(q=>q.id===id).length,1)
  assert(!r.trail&&!r.profile&&r.a.length>=4&&r.a.length%2===0&&r.a.every(Number.isFinite))
  assert.deepEqual(old.a,D.roads[id][2])
  assert.deepEqual(r.a,lanes38[id][3])
  assert.equal(r.w,now)
  assert.equal(old.w,was)
  assert.notDeepEqual(r.a,old.a)
  assert.equal(removed.filter(v=>v.id===id).length,n)
  touched.set(id,{r,old})
 }
 // Segment-to-polygon distance in metres, not a vertex-only or grid test.
 function gap(x,z,a){
  let d=Infinity
  for(let k=2;k<a.length;k+=2){
   const X=x-a[k-2],Z=z-a[k-1],dx=a[k]-a[k-2],dz=a[k+1]-a[k-1]
   const t=clamp((X*dx+Z*dz)/(dx*dx+dz*dz||1),0,1)
   d=Math.min(d,Math.hypot(X-t*dx,Z-t*dz))
  }
  return d
 }
 function clearance(b,r){
  const h=b[8].slice(0,2*b[13]),a=r.a
  h.push(h[0],h[1])
  let d=Infinity,inside=false
  for(let j=2;j<h.length;j+=2){
   const x=h[j-2],z=h[j-1],dx=h[j]-x,dz=h[j+1]-z
   if((z>a[1])!==(h[j+1]>a[1])&&a[0]<x+dx*(a[1]-z)/dz)inside=!inside
   d=Math.min(d,gap(x,z,a))
   for(let k=2;k<a.length;k+=2){
    const u=a[k-2]-x,v=a[k-1]-z,X=a[k]-a[k-2],Z=a[k+1]-a[k-1]
    const det=dx*Z-dz*X
    if(det===0)continue
    const t=(u*Z-v*X)/det,s=(u*dz-v*dx)/det
    if(t>=0&&t<=1&&s>=0&&s<=1)return -r.w/2
   }
  }
  if(inside)return -r.w/2
  for(let k=0;k<a.length;k+=2)d=Math.min(d,gap(a[k],a[k+1],h))
  return d-r.w/2
 }
 // Check each original shared vertex with every adjacent road. Two
 // moved branch ends meet the middle of a segment, within 1 mm.
 let junctions=0,crossings=0,worst=0
 for(const [id,{r,old}]of touched){
  const a=old.a
  for(let j=0;j<a.length;j+=2){
   const x=a[j],z=a[j+1]
   for(const q of shown){
    if(q.id===id)continue
    const b=touched.get(q.id)?.old.a||q.a
    for(let h=0;h<b.length;h+=2)if(b[h]===x&&b[h+1]===z){
     let d=gap(x,z,r.a)
     if(touched.has(q.id)){
      if(id>q.id)continue
      d=Infinity
      for(const [v,w] of [[r,q],[q,r]])for(let k=0;k<v.a.length;k+=2)
       if(hypot(v.a[k]-x,v.a[k+1]-z)<8)d=min(d,gap(v.a[k],v.a[k+1],w.a))
     }
     // A crossing may move along a continuous, unchanged street.
     // Require both axes to intersect within 5 m of its original node.
     if(d>=.001&&h>0&&h+2<b.length){
      assert(!touched.has(q.id))
      let shift=Infinity
      for(const t of [h-2,h])for(let k=2;k<r.a.length;k+=2){
       const ax=b[t],az=b[t+1],dx=b[t+2]-ax,dz=b[t+3]-az
       const X=r.a[k-2]-ax,Z=r.a[k-1]-az,dx2=r.a[k]-r.a[k-2],dz2=r.a[k+1]-r.a[k-1]
       const det=dx*dz2-dz*dx2
       if(!det)continue
       const u=(X*dz2-Z*dx2)/det,v=(X*dz-Z*dx)/det
       if(u>=0&&u<=1&&v>=0&&v<=1)shift=min(shift,hypot(ax+u*dx-x,az+u*dz-z))
      }
      assert(shift<5,'R'+id+' detached from R'+q.id)
      crossings++
      worst=max(worst,shift)
     }else if(id===2207&&q.id===2204){
      // The existing branch endpoint sits inside the new 2.9 m paving.
      assert(d<.76&&r.w/2-d>.69)
     }else assert(d<.001,'R'+id+' to R'+q.id+' separated by '+d)
     junctions++
    }
   }
  }
 }
 assert.equal(junctions,32)
 assert.equal(crossings,5)
 console.log({junctions,crossings,worst})
 const occupied=new Set([...occupiedLots.values()].flat().map(l=>l.v))
 const lots=new Map()
 for(const [i,b]of D.buildings.entries()){
  if(roadReviewHolds.has(i)||retiredParts.has(i)||heldOutlines.has(b))continue
  lots.set(i,extents(b[8].slice(0,b[13]*2)))
 }
 let minGap=Infinity
 for(const {id,i,w,area,centre}of removed){
  const b=D.buildings[i],{old,r}=touched.get(id)
  assert(lots.has(i)&&occupied.has(b[8]))
  assert.equal(w,old.w)
  const prior=clearance(b,old),now=clearance(b,r)
  assert(area>=1&&prior<0,'R'+id+' B'+i+' was clear')
  assert.equal(+(prior===-old.w/2),centre)
  assert(now>0,'R'+id+' B'+i+' still intersects by '+(-now))
  minGap=min(minGap,now)
 }
 // The CSV has a 1 m² reporting threshold. Also check for smaller
 // incursions independent of the CSV by testing every nearby outline.
 let candidates=0,remaining=0
 for(const [id,{r,old}]of touched){
  const w=r.w/2
  for(const [i,b]of lots){
   if(b.x>r.u+w||b.u<r.x-w||b.z>r.v+w||b.v<r.z-w)continue
   candidates++
   const d=clearance(D.buildings[i],r)
   if(d<0){
    remaining++
    const p=clearance(D.buildings[i],old)
    assert(p<0,'R'+id+' B'+i+' new penetration '+(-d))
   }
  }
 }
 assert.equal(remaining,0)
 assert.equal(lots.size,35067)
 for(const [code,x,z]of [['lane38',-3154,-548],['pyeong38',-3334,3211],['inbuk38',-3112,3234],['dongsan38',-2176,4516]]){
  location.hash='#'+code
  openingView()
  assert.equal(cam.x,x)
  assert.equal(cam.z,z)
  assert.equal(sunPos,790)
 }
 console.log({cpu,roads:touched.size,lots:lots.size,cleared:removed.length,minGap,candidates,remaining})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
