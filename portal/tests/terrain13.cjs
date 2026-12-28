#!/usr/bin/env node
'use strict'
// Run: node tests/terrain13.cjs [dist/maps/iksan.js] [--report]
// Draw the real city buffers in isolated Node processes. This verifies JS
// geometry for both backends, not shader output, frame rate or physical GPS.
const fs=require('node:fs'),pathQA=require('node:path'),cryptoQA=require('node:crypto')
const {execFileSync}=require('node:child_process')
const assertQA=require('node:assert/strict')
const file=process.argv.slice(2).find(s=>!s.startsWith('--'))||pathQA.join(__dirname,'../dist/maps/iksan.js')
const backend=process.argv.includes('--cpu')?'cpu':process.argv.includes('--gpu')?'gpu':null
if(!backend){
 const run=mode=>JSON.parse(execFileSync(process.execPath,[__filename,file,'--'+mode],{encoding:'utf8'}))
 const gpu=run('gpu'),cpu=run('cpu')
 assertQA.deepStrictEqual(cpu.measured,gpu.measured,'GPU/CPU mesh, grades, protection or contacts diverged')
 const m=gpu.measured
 console.log(JSON.stringify({terrain:m.mesh,wing:m.wing,pavement:m.pavement,marks:m.marks,
  gpu:gpu.cost,cpu:cpu.cost,roads:m.roads,buildings:m.buildings,walls:m.walls,protected:m.protected,structures:m.structures},null,2))
 const issues=[]
 const expect=(ok,message)=>{if(!ok)issues.push(message)}
 for(const t of [m.mesh,m.wing]){
  expect(t.count>0&&t.err<.002&&t.insideRamp===0,'Terrain and altitude() mismatch or triangle in an open ramp')
 }
 expect(m.pavement.count>0&&m.pavement.peak<.002&&m.pavement.seam<.002,'Palbong pavement or join mismatch')
 expect(!gpu.cost.reallocated&&!cpu.cost.reallocated,'Scene buffer resized at startup')
 for(const s of Object.values(m.marks))expect(Math.abs(s.error)<.5,'DXF summit mark drifted more than 0.5 m')
 expect(m.walls.count>0&&m.walls.samples>m.walls.count&&m.walls.edgeSites>0,'No generic wall samples')
 expect(m.walls.air===0&&m.walls.buried===0,'Wall base above ground or roof edge below terrain')
 expect(m.buildings.roofError<.002,'Roof centre does not follow altitude()')
 // Visual regression budgets, not civil engineering limits. Compare tails,
 // not exact triangle counts or individual point heights in changing terrain.
 // 12th release: 43/2612 road maxima over 15%, 13 abrupt bends over 25 cm,
 // 78/993 apartments over 1 m, 157/34164 other footprints over 2 m.
 expect(m.roads.grade5.p99<.20&&m.roads.grade5.peak<.36,'Severe longitudinal grades')
 expect(m.roads.grade1.p99<.21&&m.roads.step2.p99<.26&&m.roads.cross.p99<.10,'Short road rise, bend or crossfall')
 expect(m.buildings.apartments.p99<2.4&&m.buildings.other.p99<1.5,'Perimeter-to-centre deltas regressed')
 const p=m.protected
 expect(p.dongcheonAxis<.2&&p.dongcheonWall<1.4&&p.streamCrossings<.1,'Dongcheon wall, bend or crossing')
 expect(p.pondInterior<.25&&p.channel<.25&&p.deckStep<.15,'Wetland or stream bed')
 const s=m.structures
 expect(s.cover>.1&&s.rampSlope<.22,'Buried section daylighting or ramp discontinuity')
 expect(s.under>3&&s.inhwa>4,'Rail opening lost clearance')
 expect(s.deckCount>0&&s.deckCentre>0&&s.deckAbove>0&&s.deckGrade<.27,'Bridge grade or clearance changed')
 if(issues.length){
  if(process.argv.includes('--report'))console.warn('REVIEW',issues)
  else assertQA.fail(issues.join('\n'))
 }else console.log('PASS Iksan terrain, surface roads, structures and wall contact')
 process.exit(0)
}
let captureWallQA
const engine=fs.readFileSync(file,'utf8')
const noop=()=>{}
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8Array(64)})},{get:(o,k)=>o[k]||noop})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},getContext:k=>k==='2d'?ctx:k==='webgl2'&&backend!=='cpu'?{}:null,remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,addEventListener:noop,insertAdjacentHTML:noop}}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element(),addEventListener:noop}
const displayQA=process.argv.find(v=>v.startsWith('--relief='))?.split('=')[1]
const location={hash:'',search:displayQA?'?relief='+displayQA:''},Option=function(){},Path2D=function(){},innerWidth=390,innerHeight=740,devicePixelRatio=2.625
const requestAnimationFrame=noop,matchMedia=()=>({matches:true}),navigator={},window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
const markerQA='join(bottom,face,special?pearl:wall,.99)',endQA=engine.lastIndexOf('})();')
assertQA.equal(engine.split(markerQA).length,2,'Recheck generic wall writer')
assertQA.ok(endQA>0,'Iksan engine wrapper missing')
// A read-only observer at the final ordinary join, after local foundations.
const instrumentedQA=engine.slice(0,endQA).replace(markerQA,'(captureWallQA(i,bottom,face),'+markerQA+')')
try{eval(instrumentedQA+'\n('+terrainQA.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1000));process.exitCode=1}

function terrainQA(){
// Calls from the generic join(bottom,face) only. Special models, covered
// approaches, piloti and deliberate suspended skywalks are excluded.
// All samples use the original engine's triangulated altitude() query.
// A bintree edge is on a grid line or a diagonal through lattice nodes.
// Include *every* candidate intersection, even if a local split was omitted.
const xAxisQA=Array.from(relief.X).concat(Array.from(palWing84?.mesh13?.X||[]).slice(1))
let edgeSitesQA=0
function qaCell(axis,v){
 let lo=0,hi=axis.length-1
 while(lo<hi-1){const i=(lo+hi)>>1;if(axis[i]<=v)lo=i;else hi=i}
 return lo
}
function qaBreaks(p,q,visit){
 const cuts=[0,1],dx=q[0]-p[0],dz=q[2]-p[2]
 function lines(axis,u,v){
  const a=Math.min(u,v),b=Math.max(u,v)
  for(let i=qaCell(axis,a)+1;i<axis.length&&axis[i]<b;i++)cuts.push((axis[i]-u)/(v-u))
 }
 lines(xAxisQA,p[0],q[0]);lines(relief.Z,p[2],q[2]);cuts.sort((x,y)=>x-y)
 for(let k=1;k<cuts.length;k++){
  const l=cuts[k-1],r=cuts[k],mid=(l+r)/2
  if(r-l<1e-12)continue
  if(l>0){visit(l);edgeSitesQA++}
  const i=qaCell(xAxisQA,p[0]+dx*mid),j=qaCell(relief.Z,p[2]+dz*mid)
  const w=xAxisQA[i+1]-xAxisQA[i],h=relief.Z[j+1]-relief.Z[j]
  const u=(p[0]-xAxisQA[i])/w,v=(p[2]-relief.Z[j])/h
  const s=(u-v)/(dz/h-dx/w),t=(1-u-v)/(dz/h+dx/w)
  if(s>l&&s<r){visit(s);edgeSitesQA++}
  if(t>l&&t<r){visit(t);edgeSitesQA++}
 }
}
const wallRowsQA=[]
let sampleCountQA=0
captureWallQA=(id,a,b)=>{
 const row=D.buildings[id]
 let air=-Infinity,roof=Infinity,tag=null,under=null
 for(let i=0;i<a.length;i++){
  const p=a[i],q=a[(i+1)%a.length],n=Math.ceil(Math.hypot(q[0]-p[0],q[2]-p[2])/.25)
  function visit(t){
   const x=mix(p[0],q[0],t),y=mix(p[1],q[1],t),z=mix(p[2],q[2],t)
   const h=altitude(x,z),gap=y-h,head=roofs[id]-h
   if(gap>air){air=gap;tag=[x,z]}
   if(head<roof){roof=head;under=[x,z]}
   if(!Number.isFinite(gap+head))throw Error('nonfinite contact at B'+id)
   sampleCountQA++
  }
  for(let j=0;j<n;j++)visit(j/n)
  qaBreaks(p,q,visit)
 }
 wallRowsQA.push([id,row[0],row[1],row[14],air,...tag,roof,...under])

}
const qa={input:file,sourceSHA:cryptoQA.createHash('sha256').update(engine).digest('hex'),backend,
 full:true,grid:{n:relief.n,m:relief.m,low:relief.low,high:relief.high,
 pads:relief.pads,roads:relief.roads,provided:relief.provided,topographicSites:relief.topographicSites??0,bankSamples:relief.bankSamples},
 buildings:[],roads:[],structures:{},protected:{},summits:{}}
function okQA(condition,message){if(!condition)throw Error(message)}
okQA(!!gl===(backend==='gpu'),'backend mismatch')
function fmtQA(n){okQA(Number.isFinite(n),'nonfinite value '+n);return Math.round(n*1e5)/1e5}
function hQA(x,z){const y=altitude(x,z);okQA(Number.isFinite(y),'nonfinite altitude '+[x,z]);return y}
const strideQA=typeof buildCity14==='function'&&!gl?19:27
const thirdQA=strideQA===19?14:18
const memoryQA=buf.length/strideQA
let loQA=0,hiQA=0
const drawQA=relief.draw
relief.draw=()=>{loQA=ptr;drawQA();hiQA=ptr}
const palDrawQA=palSurface84,palRoadsQA=palStreets84
let wingLoQA=0,wingHiQA=0,roadsLoQA=0,roadsHiQA=0
palSurface84=()=>{wingLoQA=ptr;palDrawQA();wingHiQA=ptr}
palStreets84=()=>{roadsLoQA=ptr;palRoadsQA();roadsHiQA=ptr}
const nowQA=Date.now()
resize()
if(typeof buildCity14==='function')buildCity14();else city()
okQA(hiQA>loQA&&!(ptr%strideQA)&&!((hiQA-loQA)%strideQA),'invalid geometry range')
qa.cost={drawMs:Date.now()-nowQA,sceneTriangles:ptr/strideQA,initialCapacity:memoryQA,finalCapacity:buf.length/strideQA,
 reallocated:memoryQA!==buf.length/strideQA,usedMiB:fmtQA(ptr*4/1048576),allocatedMiB:fmtQA(buf.byteLength/1048576)}
// Cross-check the actual float32 positions at two independent points on every
// emitted triangle, including triangles clipped around both portal ramps.
function meshQA(loQA,hiQA,key){
 const count=(hiQA-loQA)/strideQA,bytes=new Float32Array(9*count)
 let area=0,steep=0,cliff=0,slivers=0,err=0,maxSlope=0,worst=null,peak=null,insideRamp=0
 let j=0
 for(let i=loQA;i<hiQA;i+=strideQA){
  let l=i+9,r=i+thirdQA
  if(buf[l]>buf[r]||buf[l]===buf[r]&&(buf[l+2]>buf[r+2]||buf[l+2]===buf[r+2]&&buf[l+1]>buf[r+1])){const q=l;l=r;r=q}
  const x=buf[i],y=buf[i+1],z=buf[i+2],u=buf[l],v=buf[l+1],w=buf[l+2],a=buf[r],b=buf[r+1],c=buf[r+2]
  bytes[j++]=x;bytes[j++]=y;bytes[j++]=z;bytes[j++]=u;bytes[j++]=v;bytes[j++]=w;bytes[j++]=a;bytes[j++]=b;bytes[j++]=c
  const A=(x+u+a)/3,B=(y+v+b)/3,C=(z+w+c)/3
  const e=Math.max(Math.abs(hQA(A,C)-B),Math.abs(hQA(.17*x+.31*u+.52*a,.17*z+.31*w+.52*c)-(.17*y+.31*v+.52*b)))
  if(e>err){err=e;worst=[A,B,C].map(fmtQA)}
  const det=Math.abs((u-x)*(c-z)-(w-z)*(a-x))
  okQA(Number.isFinite(det+e),'nonfinite terrain triangle '+i)
  if(det<.001){slivers++;continue}
  if(onRamp(A,C))insideRamp++
  const slope=Math.hypot((v-y)*(c-z)-(w-z)*(b-y),(u-x)*(b-y)-(v-y)*(a-x))/det
  area+=det*.5
  if(slope>.3)steep+=det*.5
  if(slope>.6)cliff+=det*.5
  if(slope>maxSlope){maxSlope=slope;peak=[A,B,C].map(fmtQA)}
 }
 qa[key]={count,uncut:key==="mesh"?relief.triangles:count,samples:2*count,err,worst,maxSlope:fmtQA(maxSlope),peak,
  area:fmtQA(area),above30PctM2:fmtQA(steep),above60PctM2:fmtQA(cliff),slivers,insideRamp,
  sha:cryptoQA.createHash('sha256').update(bytes).digest('hex')}
}
meshQA(loQA,hiQA,'mesh')
if(palWing84){
 meshQA(wingLoQA,wingHiQA,'wing')
 let peak=0,worst,count=0,innerErr=0
 for(let i=roadsLoQA;i<roadsHiQA;i+=strideQA){
  if(Math.abs(buf[i+7]-.988)>.00001)continue
  const x=(buf[i]+buf[i+9]+buf[i+thirdQA])/3,y=(buf[i+1]+buf[i+10]+buf[i+thirdQA+1])/3,z=(buf[i+2]+buf[i+11]+buf[i+thirdQA+2])/3
  const e=Math.abs(y-.047-hQA(x,z));count++
  if(x>D.w&&x<=palWing84.east&&z>=palWing84.north&&z<=palWing84.south)innerErr=Math.max(innerErr,e)
  if(e>peak){peak=e;worst=[x,y,z].map(fmtQA)}
 }
 let seam=0
 for(let z=palWing84.north;z<=palWing84.south;z+=.5)seam=Math.max(seam,Math.abs(hQA(D.w,z)-hQA(D.w+1e-6,z)))
 qa.pavement={count,peak,worst,innerErr,seam}
}
function peaksQA(){
 for(const [name,x,z,mark] of [['배산',-3714.058247,205.162533,87.182],['수도산',-1136.078944,3243.052836,52.33]]){
  let h=-Infinity,loc
  for(let i=-50;i<=50;i++)for(let j=-50;j<=50;j++)if(i*i+j*j<=2500){
   const y=hQA(x+i,z+j)
   if(y>h){h=y;loc=[i,j]}
  }
  qa.summits[name]={x,z,mark,h:fmtQA(hQA(x,z)),error:fmtQA(hQA(x,z)-mark),peak50:fmtQA(h),offset:loc}
 }
}
peaksQA()
// Building field order [id, apartment, x, z, centre height, min delta, max
// delta, max |delta|, perimeter span, worst x, worst z, roof-base error].
// Compare the outside ring only. The span is an indicator, not a hard
// foundation failure. Some models have explicit stepped or cut bases.
function buildingsQA(){
 for(const [i,b] of D.buildings.entries()){
  if(retiredParts.has(i)||roadReviewHolds.has(i))continue
  const [kind,,x,z,height,,,,p,,,,,n]=b,y=hQA(x,z)
  let low=Infinity,high=-Infinity,absmax=-1,u,v
  okQA(n>2&&p.length>=2*n,'invalid footprint B'+i)
  for(let j=0;j<2*n;j+=2){
   const d=hQA(p[j],p[j+1])-y
   if(d<low)low=d
   if(d>high)high=d
   if(Math.abs(d)>absmax){absmax=Math.abs(d);u=p[j];v=p[j+1]}
  }
  // The open sanctuary gate has a model ridge independent of its lot record.
  const roofBase=i===34908&&typeof gate14!=='undefined'&&gate14?hQA(...gate14.at(0,0))+8.532:height+y
  qa.buildings.push([i,kind==='apartments'?1:0,...[x,z,y,low,high,absmax,high-low,u,v,roofs[i]-roofBase].map(fmtQA)])
 }
}
buildingsQA()
// Stationing is independent of polyline vertices: <=1 m spacing, 5 m grade,
// second difference over +-2 m, crossfall from the two pavement edges.
// Fields [id,length,peak5,peak1,step2,cross,x5,z5,x1,z1,x2,z2,xC,zC,samples,kind].
// 'deck' is the ground trace below a bridge, never the inspected road grade.
function stationsQA(a,fn){
 const path=alongRail(a),n=Math.ceil(path.len)
 if(!n)return
 for(let i=0;i<=n;i++)fn(...railAt(path,path.len*i/n),i,n,path.len/n)
}
function roadsQA(){
 for(const r of paintedRoads52){
  if(r.trail||/^(stream|construction|proposed|track|path|steps|footway|pedestrian|cycleway)$/.test(r.k))continue
  const kind=D.roads[r.id]?.[5]||railDeck78.ids.has(r.id)?'deck':r.profile?'profile':'road'
  const hist=[],peak=[-1,-1,-1,-1],xy=[0,0,0,0,0,0,0,0]
  let length=0,samples=0
  function update(k,value,x,z){if(value>peak[k]){peak[k]=value;xy[2*k]=x;xy[2*k+1]=z}}
  stationsQA(r.a,(x,z,u,v,i,n,ds)=>{
   length=n*ds
   if(!inIksan(x,z)||onRamp(x,z)){hist.push(null);return}
   const h=hQA(x,z)
   hist.push([x,z,h]);samples++
   const hw=r.w/2
   if(hw>.01)update(3,Math.abs(hQA(x-v*hw,z+u*hw)-hQA(x+v*hw,z-u*hw))/(2*hw),x,z)
   if(hist[i-1])update(1,Math.abs(h-hist[i-1][2])/ds,x,z)
   const lag=5
   if(hist[i-lag]&&hist[i-1]&&hist[i-2]&&hist[i-3]&&hist[i-4])
    update(0,Math.abs(h-hist[i-lag][2])/(lag*ds),x,z)
   if(hist[i-4]&&hist[i-3]&&hist[i-2]&&hist[i-1]){
    const [xx,zz,hh]=hist[i-2]
    update(2,Math.abs(h+hist[i-4][2]-2*hh),xx,zz)
   }
  })
  if(samples)qa.roads.push([r.id,...[length,...peak,...xy].map(fmtQA),samples,kind])
 }
}
roadsQA()
function pinQA(name,x,z,design){
 const row=[x,z,hQA(x,z)]
 if(design!==undefined)row.push(design)
 ;(qa.protected[name]??=[]).push(row.map(fmtQA))
}
function structuresQA(){
 const q=qa.structures
 q.ramps=rampCuts.map(c=>[c.x,c.z,c.u,c.v].map(fmtQA))
 q.underpass=[]
 for(let k=0;k<4;k++){
  const delta=passageS[k+1]-passageS[k],n=Math.ceil(delta/3.2)
  let grade=0,loc=null,cover=Infinity,at=null
  for(let i=0;i<n;i++){
   const p=crossAt(passageS[k]+delta*i/n),r=crossAt(passageS[k]+delta*(i+1)/n)
   const rise=Math.abs(p.y-r.y)*n/delta
   if(rise>grade){grade=rise;loc=[p.x,p.z].map(fmtQA)}
   if(k===0||k===3)continue
   // Ceiling strip extents +-10.18 m, 5.32 m above the paved centre.
   for(const d of [-10.18,-5,0,5,10.18])for(const t of [0,.5,1]){
    const a=p.p(d,5.32),b=r.p(d,5.32)
    const x=mix(a[0],b[0],t),z=mix(a[2],b[2],t),gap=hQA(x,z)-mix(a[1],b[1],t)
    if(gap<cover){cover=gap;at=[x,z].map(fmtQA)}
   }
  }
  q.underpass.push({grade:fmtQA(grade),loc,cover:at?fmtQA(cover):null,at})
 }
 q.bridges=[]
 for(const {id,rows,half,firstOpen,lastOpen} of railDeck78.decks){
  let peak=0,along=null,clear=Infinity,at=null,minTop=Infinity
  for(const [j,r] of rows.entries()){
   if(j){
    const prev=rows[j-1],grade=Math.abs(r.top-prev.top)/Math.hypot(r.x-prev.x,r.z-prev.z)
    if(grade>peak){peak=grade;along=[r.x,r.z].map(fmtQA)}
   }
   minTop=Math.min(minTop,r.top-hQA(r.x,r.z))
   if(!(r.s>=firstOpen&&r.s<=lastOpen||r.span&&r.s>=r.span.left&&r.s<=r.span.right))continue
   for(const d of [-half,0,half]){
    const [x,y,z]=r.pt(d),gap=y-hQA(x,z)
    if(gap<clear){clear=gap;at=[x,z].map(fmtQA)}
   }
  }
  q.bridges.push({id,from:[rows[0].x,rows[0].z].map(fmtQA),to:[rows.at(-1).x,rows.at(-1).z].map(fmtQA),
   grade:fmtQA(peak),along,edgeAboveGround:at?fmtQA(clear):null,at,minCentre:fmtQA(minTop)})
 }
 q.railUnder=[]
 for(const [u,v] of railUnder78.holes){
  const row={from:railUnder78.xy(u,0).map(fmtQA),to:railUnder78.xy(v,0).map(fmtQA),minHead:Infinity}
  const n=Math.ceil((v-u)/2.2)
  for(let j=0;j<n;j++){
   const aa=mix(u,v,j/n),bb=mix(u,v,(j+1)/n)
   // Exact ceiling triangles as built by makeRailUnder78.
   const at=(a,d)=>hQA(...railUnder78.xy(a,d))+3.18
   const A=at(aa,-4.08),B=at(bb,-4.08),C=at(bb,4.08),E=at(aa,4.08)
   for(const t of [0,.5,1])for(const d of [-3,0,3]){
    const f=.5+d/8.16,ceiling=f<=t?A*(1-t)+B*(t-f)+C*f:A*(1-f)+C*t+E*(f-t)
    row.minHead=Math.min(row.minHead,ceiling-hQA(...railUnder78.xy(mix(aa,bb,t),d)))
   }
  }
  row.minHead=fmtQA(row.minHead);q.railUnder.push(row)
 }
 q.inhwa=[]
 for(const [k,from,to] of [[0,-3256,-3107],[2,-3327,-3102]]){
  let low=Infinity,loc=null
  const n=Math.ceil((to-from)/4.25)
  function face(x,d){
   const a=inHwa78.section(k,x),b=inHwa78.section(k+1,x),z=(a+b)/2+d*((b-a)*.5+3.16)
   return [x,railHeight(x,z)-1.43,z]
  }
  for(let i=0;i<n;i++){
   const l=mix(from,to,i/n),r=mix(from,to,(i+1)/n)
   const A=face(l,-1),B=face(r,-1),C=face(r,1),E=face(l,1)
   for(const [a,b] of [[A,C],[A,E],[B,C],[A,B],[C,E]]){
    const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2
    const clear=(a[1]+b[1])/2-hQA(x,z)
    if(clear<low){low=clear;loc=[x,z].map(fmtQA)}
   }
  }
  q.inhwa.push({from:face(from,0).map(fmtQA),to:face(to,0).map(fmtQA),minHead:fmtQA(low),loc})
 }
 for(let s=380;s<=482;s++){
  const distances=[0]
  if(s<=434)distances.push(4.92+3.96*smooth(clamp((s-411)/16,0,1)))
  if(s>=416)distances.push(3.62,5.82)
  for(const d of distances){
   const [x,,z]=dongcheon(s,d)
   pinQA(d===0?'dongcheonAxis':'dongcheonWall',x,z,bankGrade(s)+.012*d)
  }
 }
 for(const [x,z] of [[-1612,3655],[-1847.5,3912.7]])pinQA('streamCrossings',x,z,8.2+.26*clamp((3913-z)/275,0,1))
 stationsQA(wetlandDeck,(x,z)=>pinQA('wetlandDeck',x,z))
 const normal23=h=>6.77+(h-6.77)/reliefFactor22
 // 35604030 #262E is on the dry hill inside the former flat rectangle.
 // Keep all of the pond samples and check the hill separately.
 for(let z=3650;z<=3900;z+=5)for(let x=-1030;x<=-760;x+=5){
  if(!submerged(x,z)&&x>=-993&&x<=-923&&z>=3800&&z<3820)
   okQA(Math.abs(normal23(hQA(x,z))-6.77)<.01,'R3373 north approach')
  else if(x< -993||x> -923||z<3820||submerged(x,z))pinQA('pondInterior',x,z,6.77)
  else okQA(hQA(x,z)>6.50&&normal23(hQA(x,z))<14.5,'Wetland ridge outside its surveyed range')
 }
 const summit=hQA(-963.078,3874.493)
 okQA(!submerged(-963.078,3874.493)&&Math.abs(normal23(summit)-14.41)<.06,'Yucheon ridge 35604030 #262E')
 for(const [x,z] of [[-969.724,3843.779],[-943.443,3880.578],[-958.795,3895.232],
                     [-969.724,3891.104],[-981.201,3864.243],[-978.477,3857.584]])
  okQA(Math.abs(normal23(hQA(x,z))-10)<.8,'Yucheon 10m contour #3F0 and #33A')
 for(let z=3820;z<=3900;z++)for(let x=-1015;x<=-910;x++)
  if(submerged(x,z))pinQA('pondInterior',x,z,6.77)
 for(let x=-1399;x<=-565;x+=2)pinQA('channel',x,3633-(x+1399)*.106,6.88+.00041*(x+1399))
 stationsQA(waterfront,(x,z)=>pinQA('stream',x,z))
 if(palWing84)q.palbong={from:D.w,to:palWing84.east,north:palWing84.north,south:palWing84.south}
}
structuresQA()
const summarize=(rows,column,cut)=>{
 const a=rows.map(r=>r[column]).filter(v=>v>=0).sort((u,v)=>u-v)
 okQA(a.length>0,'empty terrain sample set')
 return {n:a.length,above:a.filter(v=>v>cut).length,p99:a[Math.floor(.99*a.length)],peak:a.at(-1)}
}
const surface=qa.roads.filter(r=>r[15]==='road'),lots=qa.buildings
const walls={count:wallRowsQA.length,samples:sampleCountQA,edgeSites:edgeSitesQA,
 air:0,buried:0,maxGap:-Infinity,minHead:Infinity,violations:[]}
for(const [id,,,,gap,x,z,head,u,v] of wallRowsQA){
 if(gap>.001){walls.air++;walls.violations.push([id,gap,x,z])}
 if(head<0){walls.buried++;walls.violations.push([id,head,u,v])}
 walls.maxGap=Math.max(walls.maxGap,gap)
 walls.minHead=Math.min(walls.minHead,head)
}
const pins={}
for(const [key,rows] of Object.entries(qa.protected)){
 if(rows[0].length===4)pins[key]=Math.max(...rows.map(r=>Math.abs(r[2]-r[3])))
 if(key==='wetlandDeck')pins.deckStep=Math.max(...rows.slice(1).map((r,i)=>Math.abs(r[2]-rows[i][2])))
}
const s=qa.structures
const measured={sourceSHA:qa.sourceSHA,mesh:qa.mesh,wing:qa.wing,pavement:qa.pavement,marks:qa.summits,
 roads:{grade5:summarize(surface,2,.15),grade1:summarize(surface,3,.25),step2:summarize(surface,4,.25),cross:summarize(surface,5,.15)},
 buildings:{apartments:summarize(lots.filter(b=>b[1]),7,1),other:summarize(lots.filter(b=>!b[1]),7,2),
  roofError:lots.reduce((e,r)=>Math.max(e,Math.abs(r[11])),0)},
 walls,protected:pins,structures:{
  cover:Math.min(...s.underpass.filter(r=>r.cover!=null).map(r=>r.cover)),
  rampSlope:Math.max(...s.underpass.map(r=>r.grade)),
  under:Math.min(...s.railUnder.map(r=>r.minHead)),inhwa:Math.min(...s.inhwa.map(r=>r.minHead)),
  deckCount:s.bridges.length,deckCentre:Math.min(...s.bridges.map(r=>r.minCentre)),
  deckAbove:Math.min(...s.bridges.filter(r=>r.at).map(r=>r.edgeAboveGround)),
  deckGrade:Math.max(...s.bridges.map(r=>r.grade))
 }}
if(displayQA){
 const points=[[-2054.985,3618.530],[-2003.196,3656.464],[-1927.609,3331.048],[-1909.866,3450.313],
              [-1305.44,3100.09],[2734,-231],[3010,-468]]
 measured.display={factor:reliefFactor22,heights:points.map(([x,z])=>hQA(x,z))}
}
console.log(JSON.stringify({measured,cost:qa.cost}))
}
