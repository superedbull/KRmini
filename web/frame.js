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
// [NG-06] Maintain visibleRoutes list so moving() iterates only on-screen routes instead of all 1,200+ vehicles
const visibleRoutes=[]
function routesInView(){
 if(routeFrame===stillFrame&&routeFrame!=='')return
 routeFrame=stillFrame
 visibleRoutes.length=0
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
  if(r.onScreen)visibleRoutes.push(r)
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
// [NG-04] GTA 6 / RAGE-style Software Hierarchical Occlusion Culler (128x64 linear-W depth + 32x16 / 8x4 Hi-Z pyramid)
const HIZ_W=128,HIZ_H=64,hiz0=new Float32Array(HIZ_W*HIZ_H),hiz1=new Float32Array(32*16),hiz2=new Float32Array(8*4)
let eyeHiZReady=false,occluderList=null
function buildOccluders(){
 occluderList=[]
 for(let i=0;i<D.buildings.length;i++){
  if(retiredParts.has(i))continue
  const b=D.buildings[i]
  if(b[17]||b[13]!==4||b[4]<10||b[11]<6||b[0]==='roof'||b[0]==='greenhouse')continue
  const a=b[8],cx=b[2],cz=b[3],top=roofs[i]-1.4,bot=roofs[i]-b[4]
  if(top-bot<8)continue
  // Shrink footprint 8% toward center for 100% conservative inner solid core (zero false occlusion)
  const pts=new Float32Array(8)
  for(let k=0;k<4;k++){pts[k*2]=cx+(a[k*2]-cx)*.92;pts[k*2+1]=cz+(a[k*2+1]-cz)*.92}
  occluderList.push({x:cx,z:cz,bot,top,pts})
 }
}
// Until projected cells are conservative for pitched views and open shells,
// keep sector and cell frustum culling, but do not reject by screen-space depth.
const enableEyeHiZ=false
function buildEyeHiZ(m){
 eyeHiZReady=false
 if(!eye||!enableEyeHiZ)return
 if(!occluderList)buildOccluders()
 hiz0.fill(1e9)
 const m0=m[0],m1=m[1],m3=m[3],m4=m[4],m5=m[5],m7=m[7],m8=m[8],m9=m[9],m11=m[11],m12=m[12],m13=m[13],m15=m[15]
 const rows=gridAround(occluderList,eye.x,eye.z,240,240)
 let drawn=0
 for(let r=0;r<rows.length;r++){
  const o=rows[r],dx=o.x-eye.x,dz=o.z-eye.z
  if(dx*dx+dz*dz>240*240)continue
  const pts=o.pts,bot=o.bot,top=o.top
  for(let e=0;e<4;e++){
   const j=(e+1)&3
   let x0=pts[e*2],z0=pts[e*2+1],x1=pts[j*2],z1=pts[j*2+1]
   // Evaluate eye-space W at mid-height
   let w0=m3*x0+m7*bot+m11*z0+m15,w1=m3*x1+m7*bot+m11*z1+m15
   if(w0<2&&w1<2)continue
   if(w0<2){const t=(2-w0)/(w1-w0);x0+=t*(x1-x0);z0+=t*(z1-z0);w0=2}
   else if(w1<2){const t=(2-w1)/(w0-w1);x1+=t*(x0-x1);z1+=t*(z0-z1);w1=2}
   const iw0=1/w0,iw1=1/w1
   const wTop0=m3*x0+m7*top+m11*z0+m15,wTop1=m3*x1+m7*top+m11*z1+m15
   if(wTop0<2||wTop1<2)continue
   let sx0=((m0*x0+m8*z0+m12)*iw0*.5+.5)*HIZ_W
   let sx1=((m0*x1+m8*z1+m12)*iw1*.5+.5)*HIZ_W
   let yt0=((m1*x0+m5*top+m9*z0+m13)/wTop0*.5+.5)*HIZ_H
   let yb0=((m1*x0+m5*bot+m9*z0+m13)*iw0*.5+.5)*HIZ_H
   let yt1=((m1*x1+m5*top+m9*z1+m13)/wTop1*.5+.5)*HIZ_H
   let yb1=((m1*x1+m5*bot+m9*z1+m13)*iw1*.5+.5)*HIZ_H
   if(sx0>sx1){
    let tmp=sx0;sx0=sx1;sx1=tmp
    tmp=yt0;yt0=yt1;yt1=tmp
    tmp=yb0;yb0=yb1;yb1=tmp
   }
   const ix0=max(0,ceil(sx0)),ix1=min(HIZ_W-1,floor(sx1))
   if(ix1<ix0)continue
   const invSpan=1/max(1e-4,sx1-sx0)
   const zCons=max(w0,w1,wTop0,wTop1)+1.2
   for(let ix=ix0;ix<=ix1;ix++){
    const f=(ix-sx0)*invSpan
    const yLo=max(0,ceil(yb0+(yb1-yb0)*f))
    const yHi=min(HIZ_H-1,floor(yt0+(yt1-yt0)*f))
    for(let iy=yLo;iy<=yHi;iy++){
     const idx=iy*HIZ_W+ix
     if(zCons<hiz0[idx])hiz0[idx]=zCons
    }
   }
   drawn++
  }
 }
 if(!drawn)return
 // Downsample 128x64 -> 32x16 -> 8x4 (conservative MAX depth!)
 for(let y=0;y<16;y++){
  const y4=y<<2
  for(let x=0;x<32;x++){
   const x4=x<<2
   let mx=0
   for(let dy=0;dy<4;dy++){
    const row=(y4+dy)*HIZ_W+x4
    const a=hiz0[row],b=hiz0[row+1],c=hiz0[row+2],d=hiz0[row+3]
    const m1=a>b?a:b,m2=c>d?c:d,m3=m1>m2?m1:m2
    if(m3>mx)mx=m3
   }
   hiz1[y*32+x]=mx
  }
 }
 for(let y=0;y<4;y++){
  const y4=y<<2
  for(let x=0;x<8;x++){
   const x4=x<<2
   let mx=0
   for(let dy=0;dy<4;dy++){
    const row=(y4+dy)*32+x4
    const a=hiz1[row],b=hiz1[row+1],c=hiz1[row+2],d=hiz1[row+3]
    const m1=a>b?a:b,m2=c>d?c:d,m3=m1>m2?m1:m2
    if(m3>mx)mx=m3
   }
   hiz2[y*8+x]=mx
  }
 }
 eyeHiZReady=true
}
function isOccludedHiZ(cx,cy,cz,hw,hh,hd,m){
 if(!eyeHiZReady)return false
 const m0=m[0],m1=m[1],m3=m[3],m4=m[4],m5=m[5],m7=m[7],m8=m[8],m9=m[9],m11=m[11],m12=m[12],m13=m[13],m15=m[15]
 let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9,minW=1e9
 for(let sx=-1;sx<=1;sx+=2)for(let sy=-1;sy<=1;sy+=2)for(let sz=-1;sz<=1;sz+=2){
  const px=cx+sx*hw,py=cy+sy*hh,pz=cz+sz*hd
  const w=m3*px+m7*py+m11*pz+m15
  if(w<=1.0)return false
  const iw=1/w
  const x=((m0*px+m4*py+m8*pz+m12)*iw*.5+.5)*HIZ_W
  const y=((m1*px+m5*py+m9*pz+m13)*iw*.5+.5)*HIZ_H
  if(x<minX)minX=x;if(x>maxX)maxX=x
  if(y<minY)minY=y;if(y>maxY)maxY=y
  if(w<minW)minW=w
 }
 const x0=max(0,floor(minX)),x1=min(HIZ_W-1,ceil(maxX))
 const y0=max(0,floor(minY)),y1=min(HIZ_H-1,ceil(maxY))
 if(x1<x0||y1<y0)return false
 const spanX=x1-x0,spanY=y1-y0
 if(spanX<=4&&spanY<=4){
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(hiz0[y*HIZ_W+x]>=minW)return false
  return true
 }
 if(spanX<=18&&spanY<=18){
  const lx0=x0>>2,lx1=x1>>2,ly0=y0>>2,ly1=y1>>2
  for(let y=ly0;y<=ly1;y++)for(let x=lx0;x<=lx1;x++)if(hiz1[y*32+x]>=minW)return false
  return true
 }
 const lx0=x0>>4,lx1=x1>>4,ly0=y0>>4,ly1=y1>>4
 for(let y=ly0;y<=ly1;y++)for(let x=lx0;x<=lx1;x++)if(hiz2[y*8+x]>=minW)return false
 return true
}
// [OPT-01] + [NG-01] + [NG-04] 2-level Sector BVH + Software Hi-Z Occlusion Culling in eye mode
function visibleCityBatches(part,m,shadowPass=false,shadowSpan=0){
 const fp=extractFrustumPlanes(m)
 const list=part.list,sectors=part.sectors
 const b0Bands=[[],[],[],[]],b1=[],b2=[],b3=[]
 const useHiZ=!shadowPass&&eyeHiZReady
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
  if(useHiZ&&tr!==3&&isOccludedHiZ(sx0,sy0,sz0,sw,sh,sd,m))continue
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
const frameStats={hits:0,last:0,shown:0,win:[],el:null,enabled:new URLSearchParams(location.search).has('fps')}
function showPerformance(now,renderMs=0,hit=false){
 const f=frameStats
 if(!f.enabled)return
 if(!f.el){f.el=document.createElement('output');f.el.id='perfReadout';f.el.setAttribute('aria-label','렌더링 속도');document.body.append(f.el)}
 const dt=f.last?now-f.last:0
 f.last=now
 const eng=gl?'WebGL2':'CPU   '
 // Ignore idle/paused gaps (>250ms) so paused frames never poison FPS or P95.
 if(dt>0&&dt<=250){
  f.win.push({t:now,dt,r:renderMs,h:hit?1:0})
  while(f.win.length>1&&now-f.win[0].t>500)f.win.shift()
 }else{
  f.win.length=0
  f.el.textContent='--- fps · P95  --.-ms · 렌더 '+renderMs.toFixed(1).padStart(4)+'ms · '+eng+' · 캐시   0%'
  f.shown=now
  return
 }
 if(now-f.shown>=200&&f.win.length>=2){
  let sumDt=0,sumR=0,sumH=0
  const dts=[]
  for(const s of f.win){sumDt+=s.dt;sumR+=s.r;sumH+=s.h;dts.push(s.dt)}
  dts.sort((a,b)=>a-b)
  const n=dts.length,fps=round(1000*n/sumDt),p95=dts[floor((n-1)*.95)],cache=round(100*sumH/n)
  f.el.textContent=String(fps).padStart(3)+' fps · P95 '+p95.toFixed(1).padStart(5)+'ms · 렌더 '+(sumR/n).toFixed(1).padStart(4)+'ms · '+eng+' · 캐시 '+String(cache).padStart(3)+'%'
  f.shown=now
 }
}
window.addEventListener('keydown',e=>{
 if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)){
  frameStats.enabled=!frameStats.enabled;frameStats.last=frameStats.shown=0;frameStats.win.length=0
  if(frameStats.el)frameStats.el.hidden=!frameStats.enabled
  dirty=true
 }
})
