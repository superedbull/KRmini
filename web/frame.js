// Indices are built after the map, park and shop passes populate the arrays.
// Return conservative candidates; each caller still does the exact screen test.
const sceneGrids=new WeakMap()
function gridAround(data,x,z,rx,rz){
 if(rx>3200&&rz>3200)return data
 let grid=sceneGrids.get(data)
 if(!grid||grid.size!==data.length){
  const bins=new Map()
  for(let row of data){
   const p=row.e||row.p||row,X=p.x??p[0],Z=p.z??p[data===facadeTrees||data===D.buildings?2:1]
   const key=floor((data===D.buildings?p[2]:X)/128)*2048+floor((data===D.buildings?p[3]:Z)/128)
   let cell=bins.get(key)
   if(!cell){cell=[];bins.set(key,cell)}
   cell.push(row)
  }
  grid={size:data.length,bins};sceneGrids.set(data,grid)
 }
 const l=floor((x-rx)/128),r=floor((x+rx)/128),t=floor((z-rz)/128),b=floor((z+rz)/128)
 if(grid.l===l&&grid.r===r&&grid.t===t&&grid.b===b)return grid.cache
 const cache=[]
 for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
  const rows=grid.bins.get(i*2048+j)
  if(rows)for(let row of rows)cache.push(row)
 }
 Object.assign(grid,{l,r,t,b,cache})
 return cache
}
function cameraRows(data,margin,eyeRange,high=55){
 if(eye)return gridAround(data,centerX,centerZ,eyeRange,eyeRange)
 const dx=width*.5-sx,dy=heightPx*.5-sy
 const a=dx/scale,b=(dy/scale+high*.5*cp)/sp
 const u=(width*.5+90)/scale,v=((heightPx*.5+90)/scale+(high*.5+55)*cp)/sp
 return gridAround(data,centerX+co*a-si*b,centerZ+si*a+co*b,
  abs(co)*u+abs(si)*v+margin,abs(si)*u+abs(co)*v+margin)
}
// A route is a conservative bounding box for every car moving along it.
// Off-screen agents keep their clock, spacing, stops and queue positions.
function routesInView(){
 if(routeFrame===stillFrame&&routeFrame!=='')return
 routeFrame=stillFrame
 for(let r of routes){
  if(!r.bounds){
   let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
   for(let e of r.a){
    const x=e.x+e.l*e.dx,z=e.z+e.l*e.dz
    left=min(left,e.x,x);right=max(right,e.x,x)
    top=min(top,e.z,z);bottom=max(bottom,e.z,z)
   }
   r.bounds=[(left+right)/2,(top+bottom)/2,(right-left)/2+25,(bottom-top)/2+25]
  }
  const [x,z,h,v]=r.bounds,X=x-centerX,Z=z-centerZ
  if(eye)r.onScreen=abs(X)<=h+820&&abs(Z)<=v+820
  else{
   const u=sx+(X*co+Z*si)*scale,w=sy+(Z*co-X*si)*sp*scale
   const a=(abs(co)*h+abs(si)*v)*scale+90
   const b=((abs(si)*h+abs(co)*v)*sp+90*cp)*scale+90
   r.onScreen=u>=-a&&u<=width+a&&w>=-b&&w<=heightPx+b
  }
 }
}
let routeFrame=''

// Spatial + tier batches for the large static mesh. Preserve triangle ordering inside a
// batch and use the *actual* bounds, including upper floors and long roads.
// Tiers: 0 = buildings (front-to-back first for Hi-Z), 1 = 3D trees, 2 = street props, 3 = terrain (drawn last).
function partitionCity(src,length){
 // 80 m cells, sized for a residential block. Tier sits above the 32-bit cell key.
 const keys=new Float64Array(length/27),groups=new Map(),divisor=80*3
 const tEnd=cityTiers.terrainEnd,bEnd=cityTiers.bldEnd,pEnd=cityTiers.propEnd
 const hasTiers=bEnd>tEnd&&pEnd>=bEnd
 for(let i=0;i<length;i+=27){
  const tier=!hasTiers?0:i<tEnd?3:i<bEnd?0:i<pEnd?2:1
  const cell=(floor((src[i]+src[i+9]+src[i+18])/divisor)+16384)*65536+floor((src[i+2]+src[i+11]+src[i+20])/divisor)+16384
  const id=tier*4294967296+cell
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
function visibleBatches(list,m,walls=false){
 const planes=[]
 for(let axis=0;axis<3;axis++)for(let side of [-1,1]){
  let a=m[3]+side*m[axis],b=m[7]+side*m[axis+4],c=m[11]+side*m[axis+8]
  planes.push([a,b,c,m[15]+side*m[axis+12],abs(a),abs(b),abs(c)])
 }
 const ranges=[]
 outer:for(let g of list){
  if(walls&&!eye&&-g.dz*si-g.dx*co<-.19)continue
  for(let j=0;j<6;j++){
   let p=planes[j]
   if(g.x*p[0]+g.y*p[1]+g.z*p[2]+p[3]+g.w*p[4]+g.h*p[5]+g.depth*p[6]<-.0001)continue outer
  }
  let last=ranges[ranges.length-1]
  if(last&&last[0]+last[1]===g.start)last[1]+=g.count
  else ranges.push([g.start,g.count])
 }
 return ranges
}
// [OPT-01] 4티어 분류 + 전방→후방 4대역 정렬로 Hi-Z/Early-Z 극대화(docs/ENGINE_OPTIMIZATION.md)
function visibleCityBatches(list,m,shadowPass=false){
 const planes=[]
 for(let axis=0;axis<3;axis++)for(let side of [-1,1]){
  let a=m[3]+side*m[axis],b=m[7]+side*m[axis+4],c=m[11]+side*m[axis+8]
  planes.push([a,b,c,m[15]+side*m[axis+12],abs(a),abs(b),abs(c)])
 }
 const buckets=[[],[],[],[]]
 outer:for(let g of list){
  const tr=g.tier||0
  if(shadowPass&&tr===3)continue
  for(let j=0;j<6;j++){
   let p=planes[j]
   if(g.x*p[0]+g.y*p[1]+g.z*p[2]+p[3]+g.w*p[4]+g.h*p[5]+g.depth*p[6]<-.0001)continue outer
  }
  let dist=0
  if(!shadowPass&&tr===0)dist=hypot(g.x-centerX,g.z-centerZ)-g.rad
  buckets[tr].push([g.start,g.count,dist])
 }
 // 4 coarse front-to-back distance bands preserve contiguous range merging while feeding Hi-Z.
 if(!shadowPass)buckets[0].sort((a,b)=>(min(3,floor(max(0,a[2])/280))-min(3,floor(max(0,b[2])/280)))||(a[0]-b[0]))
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
let nearStaticRevision=0,nearStaticMesh=new Float32Array(),nearStaticPool=null,nearKey=''
function viewStamp(){return [width,heightPx,dpr,centerX,centerZ,sx,sy,scale,yaw,pitch,eye?.y,focal,minutes,season,meshRevision,patchMap.revision].join('|')}
function prepareStill(stamp){
 if(stillFrame===stamp)return
 if(gl){
  // [OPT-08] 위치 기반 근접 3D 주차차량/나뭇가지를 시선각 의존 간판(stillMesh)과 분리 캐싱(docs/ENGINE_OPTIMIZATION.md)
  const modeId=eye?1:(scale>6?2:0)
  const key=modeId===0?'0':modeId===1?[1,round(eye.x*2),round(eye.z*2),round(eye.y),round(focal/20)].join():[2,round(centerX/16),round(centerZ/16),round(scale),width,heightPx].join()
  if(key!==nearKey){
   nearKey=key
   let old=buf,offset=ptr
   ptr=0;buf=nearStaticPool||new Float32Array(270000)
   if(modeId){parkedLayer(true);foliageLayer(true)}
   else foliageAtlas()
   nearStaticPool=buf;nearStaticMesh=buf.subarray(0,ptr);nearStaticRevision++;buf=old;ptr=offset
  }else foliageAtlas()
  let old=buf,offset=ptr
  ptr=0;buf=stillPool||new Float32Array(27000)
  addBoards()
  stillPool=buf;stillMesh=buf.subarray(0,ptr);stillRevision++;buf=old;ptr=offset
  stillFrame=stamp
  return
 }
 let old=buf,offset=ptr
 ptr=0;buf=stillPool||new Float32Array(270000)
 parkedLayer();foliageLayer();addBoards()
 stillPool=buf;stillMesh=buf.subarray(0,ptr);stillRevision++;buf=old;ptr=offset
 stillFrame=stamp
}
const frameStats={hits:0,start:0,count:0,since:0,ms:[],el:null,enabled:new URLSearchParams(location.search).has('fps')}
function showPerformance(t){
 const f=frameStats
 if(!f.enabled)return
 if(!f.el){f.el=document.createElement('output');f.el.id='perfReadout';f.el.setAttribute('aria-label','렌더링 속도');document.body.append(f.el)}
 if(!f.start||t-f.since>1600){f.hits=0;f.start=f.since=t;f.count=0;f.ms.length=0;return}
 f.ms.push(t-f.since);f.since=t;f.count++
 if(t-f.start>=1100){
  f.ms.sort((a,b)=>a-b)
  f.el.textContent=round(1000*f.count/(t-f.start))+' fps  ·  P95 '+f.ms[floor((f.ms.length-1)*.95)].toFixed(1)+' ms  ·  '+(gl?'WebGL2':'CPU')+(f.hits?' · 캐시 '+round(100*min(f.count,f.hits)/f.count)+'%':'')
  f.hits=0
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
