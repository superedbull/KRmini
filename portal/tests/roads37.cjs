#!/usr/bin/env node
// node tests/roads37.cjs dist/maps/iksan.js 2 [--cpu]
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
 assert(survey37)
 const close=(x,y,eps=1e-5)=>assert(Math.abs(x-y)<eps,x+' != '+y)
 // Distances from the v36 and v37 outline exports. Each row is a removed
 // (road, footprint) pair; negative is penetration into the road's half-width.
 const removed=[
  [1383,22859,-.62929,3.26842],[1383,23206,-2.84,3.51988],
  [1383,23208,-2.84,4.49199],[1383,23209,-2.84,4.71801],
  [1383,23218,-2.37496,4.66426],[1441,22813,-.73675,.57878],
  [1441,22816,-1.11469,.19257],[1441,22822,-1.03187,.26597],
  [1441,22848,-.79346,.65463],[1441,22859,-.62929,3.38803],
  [1449,23181,-2.84,1.60176],[1449,23182,-2.84,.62409],
  [1449,23191,-2.62405,1.14773],[1449,23192,-2.84,.83527],
  [1564,20293,-.14924,.10617],[1575,20305,-.43669,.426],
  [1599,21430,-1.47436,1.02669],[1599,21431,-1.62650,.97060],
  [1599,21476,-1.13791,1.03538],[1798,23196,-1.72778,4.52908]
 ]
 const roads=new Map(paintedRoads52.map(r=>[r.id,r]))
 const widths=[[1383,5.68,5.68],[1441,5.68,5.68],[1449,5.68,3.3],
  [1564,4.02,3.9],[1575,4.02,3.2],[1599,4.02,4.50],[1798,5.68,5.68]]
 assert.equal(previous37.size,widths.length+Object.keys(lanes38).length)
 for(const [id,was,now] of widths){
  const r=roads.get(id),old=previous37.get(id)
  assert.equal(paintedRoads52.filter(q=>q.id===id).length,1)
  assert.deepEqual(old.a,D.roads[id][2])
  close(r.w,now);close(old.w,was)
  assert.equal(r.a.length%2,0)
  assert(r.a.every(Number.isFinite))
  assert.notDeepEqual(r.a,old.a)
 }
 // Junctions must use the same endpoint, even if their widths differ.
 const axis=id=>roads.get(id).a
 assert.deepEqual(axis(1449).slice(-2),axis(1798).slice(-6,-4))
 assert.deepEqual(axis(1798).slice(-2),axis(1383).slice(0,2))
 assert.deepEqual(axis(1383).slice(10,12),axis(1441).slice(0,2))
 assert.deepEqual(axis(1383).slice(14),previous37.get(1383).a.slice(4))
 assert.deepEqual(axis(1798).slice(0,-6),previous37.get(1798).a.slice(0,-4))
 assert.deepEqual(axis(1441).slice(-4),previous37.get(1441).a.slice(-4))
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
 const lots=new Set([...occupiedLots.values()].flat().map(l=>l.v))
 const distances=[]
 assert.equal(new Set(removed.map(([r,i])=>r+'-'+i)).size,20)
 for(const [id,i,old,now] of removed){
  const b=D.buildings[i],d=clearance(b,roads.get(id))
  assert(lots.has(b[8])&&!roadReviewHolds.has(i)&&!retiredParts.has(i))
  close(clearance(b,previous37.get(id)),old)
  close(d,now);assert(d>.1);distances.push(d)
 }
 const drift={}
 for(const [i,id,n] of [[183,1383,3],[184,1383,9],[447,1798,14]]){
  const p=routes[i],r=roads.get(id),raw=ST.routes[i][4]
  assert.equal(p.a.length,n);assert.equal(p.name,r.name)
  assert(!p.walk&&!p.closed.length&&p.w===r.w)
  close(p.a[0].z,raw[1]);close(along(p,p.len,0,true)[1],raw.at(-1))
  let worst=0
  for(const [j,s] of p.a.entries()){
   assert(s.l>.01)
   const corrected=i===183||i===184&&j<2||i===447&&j>=n-2
   if(!corrected){
    const offset=(i===184?j-1:j)*2
    close(s.x,raw[offset]);close(s.z,raw[offset+1])
   }
   const m=Math.max(2,Math.ceil(s.l/.5))
   for(let k=0;k<=m;k++){
    const t=s.s+s.l*k/m
    for(const shift of [0,-1.17,1.17]){
     const [x,z,yaw,blocked]=along(p,t,shift,true)
     assert(!blocked&&Number.isFinite(yaw+altitude(x,z)))
     const err=gap(x,z,r.a),tol=corrected?1e-6:.01
     if(!shift)worst=Math.max(worst,err)
     assert(err<=Math.abs(shift)+tol,'V'+i+' leg '+j+' off centre '+err)
    }
   }
  }
  drift[i]=+worst.toFixed(6)
 }
 for(const [x,z,h,u,v,id,margin] of [[-2939.05,1802.08,2.27,-2944.42,1806.13,1383,1.82613],
  [-2931.68,1779.95,2,-2934.4,1773.8,1798,3.44928]]){
  assert(!TREES.some(p=>p[0]===x&&p[1]===z))
  assert.equal(TREES.filter(p=>p[0]===u&&p[1]===v&&p[2]===h).length,1)
  assert(gap(x,z,axis(id))<roads.get(id).w/2)
  close(laneDistance34(u,v),margin)
  assert(!hitsLot(u,v,.5)&&!submerged(u,v))
 }
 // Only the five nested outlines disappear. Original keys must still address
 // the same buildings, and the owner's public link must work both ways.
 const hidden=[[4159,4158,2,390,392],[10050,10049,192,12,10],[19903,19902,214,46,45],
  [26540,26541,169,26,25],[26540,26541,170,2,1],[35878,35877,461,43,45]]
 for(const [i,owner,k,n,m] of hidden){
  const b=D.buildings[i],host=D.buildings[owner]
  assert.equal(b[14],host[14]);assert.equal(b[4],host[4])
  assert(heldOutlines.has(b)&&!lots.has(b[8])&&lots.has(host[8]))
  assert.equal(sourceRuns[k][n][0],i);assert.equal(sourceRuns[k][m][0],owner)
  assert(!frontageRuns[k].some(([j])=>j===i))
  const src='road-'+k+'-'+m,dst=mapRoadStep(src,sourceRuns,frontageRuns)
  assert.equal(mapRoadStep(dst,frontageRuns,sourceRuns),src)
  assert(changeTrip(dst))
 }
 for(const [code,x,z]of [['corner37',-2943,1824],['jungang37',-2941,1818],['seon37',-2981,1696]]){
  location.hash='#'+code
  openingView()
  assert.equal(cam.x,x)
  assert.equal(cam.z,z)
  assert.equal(sunPos,790)
 }
 console.log({cpu,roads:widths.length,cleared:distances.length,
   minimum:+Math.min(...distances).toFixed(5),drift,trees:2,hidden:new Set(hidden.map(([i])=>i)).size})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
