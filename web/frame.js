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

// [NG-01] 2-level Sector BVH (320m macro-sectors over 80m cells) for trivial-accept/reject frustum culling
function partitionCity(src,length){
 // 80 m cells grouped into 320 m (4x4) macro-sectors so sector children stay contiguous in VBO memory.
 const keys=new Float64Array(length/27),groups=new Map(),divisor=80*3
 const tEnd=cityTiers.terrainEnd,bEnd=cityTiers.bldEnd,pEnd=cityTiers.propEnd
 const hasTiers=bEnd>tEnd&&pEnd>=bEnd
 for(let i=0;i<length;i+=27){
  const tier=!hasTiers?0:i<tEnd?3:i<bEnd?0:i<pEnd?2:1
  const gx=floor((src[i]+src[i+9]+src[i+18])/divisor)+4096
  const gz=floor((src[i+2]+src[i+11]+src[i+20])/divisor)+4096
  const sx=gx>>2,sz=gz>>2,lx=gx&3,lz=gz&3
  const cell=(((sx*2048+sz)*16)+lx*4+lz)
  const id=tier*1073741824+cell
  keys[i/27]=id
  let q=groups.get(id)
  if(!q){q={id,tier,secKey:tier*4194304+sx*2048+sz,count:0,l:Infinity,r:-Infinity,b:Infinity,t:-Infinity,f:Infinity,d:-Infinity};groups.set(id,q)}
  q.count+=3
  for(let j=i;j<i+27;j+=9){
   let x=src[j],y=src[j+1],z=src[j+2]
   if(x<q.l)q.l=x;if(x>q.r)q.r=x;if(y<q.b)q.b=y;if(y>q.t)q.t=y;if(z<q.f)q.f=z;if(z>q.d)q.d=z
  }
 }
 let list=[...groups.values()].sort((a,b)=>a.id-b.id),pos=0
 for(let q of list){
  q.start=pos;q.next=9*pos;pos+=q.count
  q.x=(q.r+q.l)*.5;q.y=(q.b+q.t)*.5;q.z=(q.f+q.d)*.5
  q.w=(q.r-q.l)*.5;q.h=(q.t-q.b)*.5;q.depth=(q.d-q.f)*.5
  q.rad=hypot(q.w,q.depth)
 }
 // Build contiguous 320m macro-sector BVH nodes above 80m cells
 const sectors=[]
 for(let i=0;i<list.length;){
  const sk=list[i].secKey,tier=list[i].tier,first=i
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,f=Infinity,d=-Infinity,cnt=0
  const start=list[i].start
  while(i<list.length&&list[i].secKey===sk){
   const g=list[i]
   if(g.l<l)l=g.l;if(g.r>r)r=g.r;if(g.b<b)b=g.b;if(g.t>t)t=g.t;if(g.f<f)f=g.f;if(g.d>d)d=g.d
   cnt+=g.count;i++
  }
  const w=(r-l)*.5,h=(t-b)*.5,depth=(d-f)*.5
  sectors.push({tier,first,end:i,start,count:cnt,x:(r+l)*.5,y:(t+b)*.5,z:(d+f)*.5,w,h,depth,rad:hypot(w,depth)})
 }
 let packed=new Float32Array(length)
 for(let i=0;i<length;i+=27){
  const q=groups.get(keys[i/27])
  let p=q.next
  for(let j=0;j<27;j++)packed[p++]=src[i+j]
  q.next=p
 }
 return {list,sectors,packed}
}
const _fPlanes=new Float32Array(42)
function extractFrustumPlanes(m){
 let o=0
 for(let axis=0;axis<3;axis++)for(let side=-1;side<=1;side+=2){
  const a=m[3]+side*m[axis],b=m[7]+side*m[axis+4],c=m[11]+side*m[axis+8]
  _fPlanes[o++]=a;_fPlanes[o++]=b;_fPlanes[o++]=c;_fPlanes[o++]=m[15]+side*m[axis+12]
  _fPlanes[o++]=abs(a);_fPlanes[o++]=abs(b);_fPlanes[o++]=abs(c)
 }
 return _fPlanes
}
function visibleBatches(list,m,walls=false){
 const fp=extractFrustumPlanes(m)
 const ranges=[]
 outer:for(let i=0;i<list.length;i++){
  const g=list[i]
  if(walls&&!eye&&-g.dz*si-g.dx*co<-.19)continue
  const gx=g.x,gy=g.y,gz=g.z,gw=g.w,gh=g.h,gd=g.depth
  for(let j=0;j<42;j+=7){
   if(gx*fp[j]+gy*fp[j+1]+gz*fp[j+2]+fp[j+3]+gw*fp[j+4]+gh*fp[j+5]+gd*fp[j+6]<-.0001)continue outer
  }
  let last=ranges[ranges.length-1]
  if(last&&last[0]+last[1]===g.start)last[1]+=g.count
  else ranges.push([g.start,g.count])
 }
 return ranges
}
// [OPT-01] + [NG-01] 2-level Sector BVH culling + 4-band front-to-back Hi-Z ordering + shadow sub-texel prop culling
function visibleCityBatches(part,m,shadowPass=false,shadowSpan=0){
 const fp=extractFrustumPlanes(m)
 const list=part.list,sectors=part.sectors
 const b0Bands=[[],[],[],[]],b1=[],b2=[],b3=[]
 const pushMerged=(out,start,count)=>{
  const last=out[out.length-1]
  if(last&&last[0]+last[1]===start)last[1]+=count
  else out.push([start,count])
 }
 const skipProps=shadowPass&&shadowSpan>=1100
 for(let sIdx=0;sIdx<sectors.length;sIdx++){
  const s=sectors[sIdx],tr=s.tier
  if(shadowPass&&(tr===3||(skipProps&&tr===2)))continue
  // Classify sector against all 6 planes: -1 = outside, 1 = fully inside (trivial accept), 0 = intersecting
  let inside=1
  const sx0=s.x,sy0=s.y,sz0=s.z,sw=s.w,sh=s.h,sd=s.depth
  for(let j=0;j<42;j+=7){
   const d=sx0*fp[j]+sy0*fp[j+1]+sz0*fp[j+2]+fp[j+3]
   const r=sw*fp[j+4]+sh*fp[j+5]+sd*fp[j+6]
   if(d+r<-.0001){inside=-1;break}
   if(d-r<0)inside=0
  }
  if(inside<0)continue
  if(inside>0){
   if(tr===0&&!shadowPass){
    const dist=hypot(sx0-centerX,sz0-centerZ)-s.rad
    const band=dist<=0?0:dist<280?0:dist<560?1:dist<840?2:3
    pushMerged(b0Bands[band],s.start,s.count)
   }else if(tr===0)pushMerged(b0Bands[0],s.start,s.count)
   else if(tr===1)pushMerged(b1,s.start,s.count)
   else if(tr===2)pushMerged(b2,s.start,s.count)
   else pushMerged(b3,s.start,s.count)
   continue
  }
  // Intersecting sector: test individual 80m cells
  cellLoop:for(let i=s.first;i<s.end;i++){
   const g=list[i],gx=g.x,gy=g.y,gz=g.z,gw=g.w,gh=g.h,gd=g.depth
   for(let j=0;j<42;j+=7){
    if(gx*fp[j]+gy*fp[j+1]+gz*fp[j+2]+fp[j+3]+gw*fp[j+4]+gh*fp[j+5]+gd*fp[j+6]<-.0001)continue cellLoop
   }
   if(tr===0&&!shadowPass){
    const dist=hypot(gx-centerX,gz-centerZ)-g.rad
    const band=dist<=0?0:dist<280?0:dist<560?1:dist<840?2:3
    pushMerged(b0Bands[band],g.start,g.count)
   }else if(tr===0)pushMerged(b0Bands[0],g.start,g.count)
   else if(tr===1)pushMerged(b1,g.start,g.count)
   else if(tr===2)pushMerged(b2,g.start,g.count)
   else pushMerged(b3,g.start,g.count)
  }
 }
 let b0
 if(shadowPass)b0=b0Bands[0]
 else{
  b0=[]
  for(let k=0;k<4;k++){
   const arr=b0Bands[k]
   for(let i=0;i<arr.length;i++)pushMerged(b0,arr[i][0],arr[i][1])
  }
 }
 return {b0,b1,b2,b3}
}
let stillFrame='',stillRevision=0,boardsRevision=0,stillMesh=new Float32Array(),stillPool=null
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
  if(addBoards()){stillPool=buf;stillMesh=buf.subarray(0,ptr);boardsRevision++}
  stillRevision++;buf=old;ptr=offset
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
