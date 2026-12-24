// Spatial + LOD-tiered batches for the large static mesh. Preserve triangle ordering inside a
// batch and use the *actual* bounds, including upper floors and long roads.
// Tiers: 0 = buildings (drawn front-to-back first for Hi-Z), 1 = 3D trees, 2 = street props, 3 = terrain (drawn last).
function partitionCity(src,length){
 const keys=new Int32Array(length/27),groups=new Map()
 const tEnd=cityTiers.terrainEnd,bEnd=cityTiers.bldEnd,pEnd=cityTiers.propEnd
 const hasTiers=bEnd>tEnd&&pEnd>=bEnd
 for(let i=0;i<length;i+=27){
  const tier=!hasTiers?0:i<tEnd?3:i<bEnd?0:i<pEnd?2:1
  const cell=(floor((src[i]+src[i+9]+src[i+18])/480)+256)*512+floor((src[i+2]+src[i+11]+src[i+20])/480)+256
  const id=tier*262144+cell
  keys[i/27]=id
  let q=groups.get(id)
  if(!q){q={id,tier,count:0,l:Infinity,r:-Infinity,b:Infinity,t:-Infinity,f:Infinity,d:-Infinity};groups.set(id,q)}
  q.count+=3
  for(let j=i;j<i+27;j+=9){
   let x=src[j],y=src[j+1],z=src[j+2]
   q.l=min(q.l,x);q.r=max(q.r,x);q.b=min(q.b,y);q.t=max(q.t,y);q.f=min(q.f,z);q.d=max(q.d,z)
  }
 }
 let list=[...groups.values()].sort((a,b)=>a.id-b.id),pos=0
 for(let q of list){
  q.start=pos;q.next=9*pos;pos+=q.count
  q.x=(q.r+q.l)*.5;q.y=(q.b+q.t)*.5;q.z=(q.f+q.d)*.5
  q.w=(q.r-q.l)*.5;q.h=(q.t-q.b)*.5;q.depth=(q.d-q.f)*.5
  q.rad=hypot(q.w,q.depth)
 }
 let packed=new Float32Array(length)
 for(let i=0;i<length;i+=27){
  const q=groups.get(keys[i/27])
  let p=q.next
  for(let j=0;j<27;j++)packed[p++]=src[i+j]
  q.next=p
 }
 return {list,packed}
}
function visibleBatches(list,m,opts){
 const planes=[]
 for(let axis=0;axis<3;axis++)for(let side of [-1,1]){
  let a=m[3]+side*m[axis],b=m[7]+side*m[axis+4],c=m[11]+side*m[axis+8]
  planes.push([a,b,c,m[15]+side*m[axis+12],abs(a),abs(b),abs(c)])
 }
 const shadowPass=opts?.shadow,fast=opts?.fast,sc=opts?.scale??1,isEye=!!opts?.eye
 const maxFar=isEye?(fast?1350:1850):Infinity
 const treeFar=isEye?(fast?850:1300):Infinity
 const propFar=isEye?(fast?340:500):Infinity
 const showTrees=shadowPass?(opts.span<900):(isEye||perfTier===2||sc>=(fast?.46:.34))
 const showProps=shadowPass?false:(isEye||sc>=(fast?1.15:perfTier===2?.45:.85))
 const showTerrain=!shadowPass
 const buckets=[[],[],[],[]]
 outer:for(let g of list){
  const tr=g.tier
  if(tr===3&&!showTerrain)continue
  if(tr===2&&!showProps)continue
  if(tr===1&&!showTrees)continue
  let dist=0
  if(isEye||opts?.sort){
   const dx=g.x-centerX,dz=g.z-centerZ
   dist=hypot(dx,dz)-g.rad
   if(isEye){
    if(dist>maxFar)continue
    if(tr===1&&dist>treeFar)continue
    if(tr===2&&dist>propFar)continue
   }
  }
  for(let j=0;j<6;j++){
   let p=planes[j]
   if(g.x*p[0]+g.y*p[1]+g.z*p[2]+p[3]+g.w*p[4]+g.h*p[5]+g.depth*p[6]<-.0001)continue outer
  }
  buckets[tr].push([g.start,g.count,dist])
 }
 if(!opts){
  const ranges=[]
  for(let tr of [0,1,2,3])for(let b of buckets[tr]){
   let last=ranges[ranges.length-1]
   if(last&&last[0]+last[1]===b[0])last[1]+=b[1]
   else ranges.push([b[0],b[1]])
  }
  return ranges
 }
 // Sort into 4 coarse distance bands while preserving VBO order inside each band,
 // keeping contiguous drawArrays merging intact AND getting Hi-Z front-to-back benefits.
 if(opts.sort)buckets[0].sort((a,b)=>(min(3,floor(max(0,a[2])/360))-min(3,floor(max(0,b[2])/360)))||(a[0]-b[0]))
 const merge=arr=>{
  const out=[]
  for(let b of arr){
   let last=out[out.length-1]
   if(last&&last[0]+last[1]===b[0])last[1]+=b[1]
   else out.push([b[0],b[1]])
  }
  return out
 }
 return {b0:merge(buckets[0]),b1:merge(buckets[1]),b2:merge(buckets[2]),b3:merge(buckets[3])}
}
let stillFrame='',stillRevision=0,stillMesh=new Float32Array(),stillPool=null
function viewStamp(){return [width,heightPx,dpr,centerX,centerZ,sx,sy,scale,yaw,pitch,eye?.y,focal,minutes,season,meshRevision,patchMap.revision].join('|')}
function prepareStill(stamp){
 if(stillFrame===stamp)return
 let old=buf,offset=ptr
 ptr=0;buf=stillPool||new Float32Array(270000)
 parkedLayer();foliageLayer();addBoards()
 stillPool=buf;stillMesh=buf.subarray(0,ptr);stillRevision++;buf=old;ptr=offset
 stillFrame=stamp
}
// Spatial hash grid helper for O(visible) queries across parking, trees, boards and facades.
function makeGrid(cell){
 const cells=new Map()
 return {
  cell,
  add(x,z,item){
   const k=floor(x/cell)*65536+(floor(z/cell)+32768)
   let b=cells.get(k);if(!b){b=[];cells.set(k,b)}
   b.push(item)
  },
  query(x0,z0,x1,z1,fn){
   const cx0=floor(x0/cell),cx1=floor(x1/cell),cz0=floor(z0/cell),cz1=floor(z1/cell)
   for(let cx=cx0;cx<=cx1;cx++){
    const base=cx*65536
    for(let cz=cz0;cz<=cz1;cz++){
     const b=cells.get(base+(cz+32768))
     if(b)for(let i=0;i<b.length;i++)fn(b[i])
    }
   }
  }
 }
}
function viewBounds(pad=120){
 if(eye){
  const r=min(1200,max(420,(eye.agl||0)*2.5+280))+pad
  return [centerX-r,centerZ-r,centerX+r,centerZ+r]
 }
 const hx=(width*.5/scale+pad),hz=(heightPx*.5/(scale*max(.28,sp))+pad+80)
 const rx=abs(co)*hx+abs(si)*hz,rz=abs(si)*hx+abs(co)*hz
 return [centerX-rx,centerZ-rz,centerX+rx,centerZ+rz]
}
const PERF_MODES=[
 {id:'fast',label:'고속',dprMax:1.0,maxSide:1600,maxPx:1050000,shadow:1024,pave:1024,eyePave:512,detailCap:45000,fastShade:1},
 {id:'balanced',label:'균형',dprMax:1.5,maxSide:2560,maxPx:2600000,shadow:2048,pave:2048,eyePave:1024,detailCap:140000,fastShade:0},
 {id:'high',label:'원본화질',dprMax:2.0,maxSide:3840,maxPx:4800000,shadow:4096,pave:3072,eyePave:1024,detailCap:220000,fastShade:0},
]
let interactUntil=0,settleTimer=0,frameHeavy=false
function markInteracting(ms=150){
 if(typeof performance==='undefined')return
 interactUntil=performance.now()+ms
 if(typeof setTimeout==='undefined')return
 clearTimeout(settleTimer)
 settleTimer=setTimeout(()=>{interactUntil=0;dirty=true},ms+20)
}
const isInteracting=()=>typeof performance!=='undefined'&&performance.now()<interactUntil
let perfTier=(()=>{
 const q=new URLSearchParams(location.search).get('q')
 const saved=q||(typeof window!=='undefined'&&window.localStorage?window.localStorage.getItem('krmini_q'):'')
 const i=PERF_MODES.findIndex(m=>m.id===saved)
 return i>=0?i:2
})()
const perfMode=()=>PERF_MODES[perfTier]
const frameStats={start:0,count:0,since:0,ms:[],el:null,enabled:new URLSearchParams(location.search).get('fps')!=='0'}
function showPerformance(t){
 const f=frameStats
 if(!f.enabled)return
 if(!f.el){f.el=document.createElement('output');f.el.id='perfReadout';f.el.setAttribute('aria-label','렌더링 속도');document.body.append(f.el)}
 if(!f.start||t-f.since>1600){f.start=f.since=t;f.count=0;f.ms.length=0;return}
 f.ms.push(t-f.since);f.since=t;f.count++
 if(t-f.start>=320){
  const sorted=f.ms.slice().sort((a,b)=>a-b)
  const avg=(t-f.start)/f.count
  f.el.textContent=round(1000/avg)+' fps · '+avg.toFixed(1)+' ms (P95 '+sorted[floor((sorted.length-1)*.95)].toFixed(1)+' ms) · '+perfMode().label+' · '+(gl?'WebGL2':'CPU')
  f.start=t;f.count=0;f.ms.length=0
 }
}
window.addEventListener('keydown',e=>{
 if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)){
  frameStats.enabled=!frameStats.enabled;frameStats.start=0
  if(frameStats.el)frameStats.el.hidden=!frameStats.enabled
  dirty=true
 }
})
