const patchMap={count:0,layers:[],revision:0}
const pitchX=98.04,pitchZ=1444.63,pitchA=-.0598
function extents(a){
 let x=Infinity,z=x,u=-x,v=-x
 for(let j=0;j<a.length;j+=2){x=min(a[j],x);u=max(a[j],u);z=min(a[j+1],z);v=max(a[j+1],v)}
 return {x,z,u,v,a}
}
// Data indices refer to the surveyed, unadjusted map. Keep those lines for
// removing old raster paint, and use the corrected geometry at every zoom.
const erased=[]
for(let i in CLEAR.points)if(CLEAR.points[i])ST.points[i].splice(1,2,...CLEAR.points[i])
ST.points=ST.points.filter((v,i)=>CLEAR.points[i]!==null)
for(let [dataset,arr,w] of [[CLEAR.lanes,F.lanes,5.32],[CLEAR.foot,D.paths5,3.48],[CLEAR.parks,F.parks,3.1]]){
 for(let i in dataset[0]){
  const park=arr===F.parks,original=park?arr[i][1]:arr[i]
  const linePts=park?original.concat(original.slice(0,2)):original
  erased.push({...extents(linePts),w})
  if(park)arr[i][1]=dataset[0][i]
  else arr[i]=dataset[0][i]
 }
}
function clearParking(){
 for(let i in CLEAR.trees)if(CLEAR.trees[i])TREES[i].splice(0,2,...CLEAR.trees[i])
 for(let i=TREES.length-1;i>=0;i--)if(CLEAR.trees?.[i]===null)TREES.splice(i,1)
 let c=new Set(CLEAR.cars),b=new Set(CLEAR.bays)
 F.parking=F.parking.filter((t,i)=>!c.has(i))
 F.bays=F.bays.filter((t,i)=>!b.has(i))
}
const fineRoads=D.roads.map(([k,name,a,n,one],id)=>{
 let w=widthOf(k,name,a,n,one)
 if(CLEAR.roads[id]||CLEAR.widths[id])erased.push({...extents(a),w})
 a=CLEAR.roads[id]||a
 if(!n&&w>=7)n=round(w/3.3)
 return {...extents(a),id,profile:CLEAR.widths[id],k,w,name,n,one,trail:/path|footway|pedestrian|steps|cycleway/.test(k)}
}).filter(t=>t.k!=='stream').sort((a,b)=>a.w-b.w)
const fieldLots=D.areas.filter(t=>t[0]==='parking').map(t=>extents(t[2]))
const gardenWalks=F.parks.map(t=>extents(t[1]))
let districtGround,streetGrids=null,treeShadowSprite=null
function getTreeShadow(){
 if(treeShadowSprite)return treeShadowSprite
 const c=canvasOf(64),g=c.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,29)
 grad.addColorStop(0,'#132f1c72');grad.addColorStop(1,'#1c331800')
 g.fillStyle=grad;g.fillRect(0,0,64,64)
 return treeShadowSprite=c
}
function ensureStreetGrids(){
 if(streetGrids)return streetGrids
 const paths5=D.paths5.map((pts,i)=>({...extents(pts),i}))
 const lanes=F.lanes.map((a,i)=>({...extents(a),i}))
 const trees=makeGrid(160),bays=makeGrid(160),parking=makeGrid(160),buildings=makeGrid(160),crossings=makeGrid(200)
 for(let t of TREES)trees.add(t[0],t[1],t)
 for(let b of F.bays)bays.add(b[0],b[1],b)
 for(let p of F.parking)parking.add(p[0],p[1],p)
 for(let b of D.buildings)buildings.add(b[2],b[3],b)
 for(let pt of ST.points)if(pt[0]==='crossing'&&!crossings6.some(r=>hypot(r.x-pt[1],r.z-pt[2])<22))crossings.add(pt[1],pt[2],pt)
 return streetGrids={paths5,lanes,trees,bays,parking,buildings,crossings}
}
function buildStreetMap(){
 const N=4096,c=canvasOf(N),g=c.getContext('2d')
 g.setTransform(N/(D.w*2),0,0,N/(D.h*2),N/2,N/2)
 drawStreetMap(g,0,0,max(D.w,D.h)*2+100,true)
 districtGround=c
}
// Orthographic ground coverage is a rectangle in the camera's horizontal axes.
// Invert the projection over the actual viewport, including panel/target offsets.
// Terrain can slope either way. Bound it with the vertices of every overlapping
// DEM cell, tightening the bounds twice before allocating the road texture.
const terrainRange=grid.reduce((r,v)=>[min(r[0],.1*v),max(r[1],.1*v)],[Infinity,-Infinity])
function groundFrame(){
 let u0=(-sx-2)/scale,u1=(width-sx+2)/scale
 let [low,high]=terrainRange
 let x,z,w=u1-u0,h
 for(let step=0;step<3;step++){
  let v0=((-sy-2)/scale+low*cp)/sp,v1=((heightPx-sy+2)/scale+high*cp)/sp
  h=v1-v0
  x=centerX+co*(u0+u1)*.5-si*(v0+v1)*.5
  z=centerZ+si*(u0+u1)*.5+co*(v0+v1)*.5
  if(step===2)break
  let rx=(abs(co)*w+abs(si)*h)*.5,rz=(abs(si)*w+abs(co)*h)*.5
  let l=clamp(floor((x-rx-D.start[0])/D.step[0]),0,D.n-1),r=clamp(ceil((x+rx-D.start[0])/D.step[0]),0,D.n-1)
  let t=clamp(floor((z-rz-D.start[1])/D.step[1]),0,D.m-1),b=clamp(ceil((z+rz-D.start[1])/D.step[1]),0,D.m-1)
  low=Infinity;high=-Infinity
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
   let y=grid[j*D.n+i]*.1
   low=min(low,y);high=max(high,y)
  }
 }
 return {x,z,w,h}
}
function containsFrame(p,f){
 let dx=f.x-p.x,dz=f.z-p.z,c=abs(co*p.co+si*p.si),s=abs(si*p.co-co*p.si)
 return 2*abs(dx*p.co+dz*p.si)+f.w*c+f.h*s<p.w*.987&&
        2*abs(dz*p.co-dx*p.si)+f.h*c+f.w*s<p.h*.987
}
function paintSheet(p,x,z,w,h,c,s,W,H){
 let canvas=p.canvas||canvasOf(W,H)
 if(canvas.width!==W)canvas.width=W
 if(canvas.height!==H)canvas.height=H
 let g=canvas.getContext('2d',{alpha:false,willReadFrequently:!gl})
 g.setTransform(1,0,0,1,0,0)
 g.fillStyle='#c8c4b8';g.fillRect(0,0,W,H)
 let px=W/w,py=H/h
 g.setTransform(c*px,-s*py,s*px,c*py,W/2-px*(c*x+s*z),H/2-py*(c*z-s*x))
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
 let size=max(abs(c)*w+abs(s)*h,abs(s)*w+abs(c)*h)
 drawStreetMap(g,x,z,size,false,min(px,py))
 Object.assign(p,{canvas,x,z,w,h,co:c,si:s,W,H,dirty:true})
 patchMap.revision++;frameHeavy=true
}
let eyePaveAt=-1e9
function pavement(){
 const pixelScale=scale*dpr
 const count=eye?4:pixelScale<.61?0:1
 let P=patchMap
 const busy=isInteracting()
 if(P.count!==count){
  if(busy&&count===1&&P.count===0)return // defer creating local sheet until zoom settles
  for(let p of P.layers)if(p.canvas)p.canvas.width=p.canvas.height=1
  P.count=count;P.layers=Array.from({length:count},()=>({}));P.revision++
 }
 if(!count)return // Even the full district texture is oversampled here.
 if(!eye){
  let p=P.layers[0]
  if(p.x!==undefined&&p.vw===width&&p.vh===heightPx&&p.x0===centerX&&p.z0===centerZ&&p.yaw===yaw&&p.pitch===pitch&&p.k===pixelScale&&p.sx===sx&&p.sy===sy)return
  let f=groundFrame()
  const covered=p.canvas&&containsFrame(p,f)
  if(busy){
   // Never freeze the main thread redrawing a 2D canvas mid-zoom or mid-drag.
   // Keep showing the existing road sheet while covered; fall back to ground if panned/zoomed past it.
   if(covered){
    if(p.fallback){p.fallback=false;P.revision++}
   }else if(!p.fallback){p.fallback=true;P.revision++}
   return
  }
  if(p.fallback){p.fallback=false;P.revision++}
  if(!covered||pixelScale>p.density*1.32||pixelScale<p.density*.58||p.vw!==width||p.vh!==heightPx||p.tier!==perfTier){
   // Axis-aligned square sheet with generous margin covers full 360-degree
   // rotations (including cam.lift offset) without redrawing while spinning.
   const limit=gl?perfMode().pave:min(2048,perfMode().pave)
   const resolution=t=>min(limit,max(512,ceil(t/256)*256))
   const side=hypot(f.w,f.h)*1.32
   const W=resolution(side*pixelScale*(gl?.95:.9))
   paintSheet(p,f.x,f.z,side,side,1,0,W,W)
   p.density=pixelScale;p.tier=perfTier
  }
  Object.assign(p,{vw:width,vh:heightPx,x0:centerX,z0:centerZ,yaw,pitch,k:pixelScale,sx,sy})
  return
 }
 // In perspective the horizon can be kilometres away. Overlapping levels
 // keep pavement at the camera detailed without a single abrupt LOD boundary.
 const altitudeHere=max(1.45,eye.y-altitude(eye.x,eye.z))
 const side=gl?perfMode().eyePave:768
 const near=clamp(altitudeHere*3.25/max(1,eye.zoom||1),4.6,1950)
 const far=min(6400,max(near,min(near*110,max(near*8,focal*dpr*.63))))
 const ratio=(far/near)**(1/3)
 const now=typeof performance!=='undefined'?performance.now():0
 if(busy&&P.layers[0]?.canvas&&now-eyePaveAt<300)return
 let painted=0
 const drift=busy?.35:.22
 for(let i=0;i<4;i++){
  let p=P.layers[i],w=near*ratio**i,lead=.215*cp*w
  let x=centerX+lead*si,z=centerZ-lead*co
  if(p.canvas&&p.tier===perfTier&&abs(x-p.x)<w*drift&&abs(z-p.z)<w*drift&&w>=p.w*.72&&w<=p.w*1.28)continue
  if(painted&&p.canvas){dirty=true;break}
  paintSheet(p,x,z,w,w,1,0,side,side);p.tier=perfTier;painted++;eyePaveAt=now
 }
}
function clipSeg(x0,z0,x1,z1,cx0,cz0,cx1,cz1){
 let t0=0,t1=1,dx=x1-x0,dz=z1-z0
 const clip=(p,q)=>{
  if(p===0)return q>=0
  const r=q/p
  if(p<0){if(r>t1)return false;if(r>t0)t0=r}
  else{if(r<t0)return false;if(r<t1)t1=r}
  return true
 }
 if(!clip(-dx,x0-cx0)||!clip(dx,cx1-x0)||!clip(-dz,z0-cz0)||!clip(dz,cz1-z0))return null
 return [x0+t0*dx,z0+t0*dz,x0+t1*dx,z0+t1*dz,t0,t1]
}
function drawStreetMap(g,x,z,size,overview,density=.84){
 if(!overview&&density<=.95&&districtGround){
  g.drawImage(districtGround,-D.w,-D.h,2*D.w,2*D.h)
  g.setTransform(1,0,0,1,0,0);return
 }
 g.drawImage(groundImg,-D.w,-D.h,2*D.w,2*D.h)
 g.lineCap='round';g.lineJoin='round'
 const half=size*.5,pad=34,cx0=x-half-pad,cz0=z-half-pad,cx1=x+half+pad,cz1=z+half+pad
 const near=b=>b.u>=x-half-25&&b.v>=z-half-25&&b.x<=x+half+25&&b.z<=z+half+25
 function line(a,w,col,fill=false){
  g.beginPath();g.moveTo(a[0],a[1])
  for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
  if(fill){g.closePath();g.fillStyle=col;g.fill();return}
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function worldLine(a,w,col){
  if(overview){line(a,w,col);return}
  let any=false,lx=NaN,lz=NaN
  g.beginPath()
  for(let j=2;j<a.length;j+=2){
   const x0=a[j-2],z0=a[j-1],x1=a[j],z1=a[j+1]
   if(max(x0,x1)<cx0||min(x0,x1)>cx1||max(z0,z1)<cz0||min(z0,z1)>cz1)continue
   const c=clipSeg(x0,z0,x1,z1,cx0,cz0,cx1,cz1)
   if(!c)continue
   if(c[0]!==lx||c[1]!==lz)g.moveTo(c[0],c[1])
   g.lineTo(c[2],c[3]);lx=c[2];lz=c[3];any=true
  }
  if(any){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 }
 // A variable-width street is the union of tapered spans and round joins.
 // All subpaths have the same winding, so a bend never cuts a triangular hole.
 function street(a,w,profile,extra,col){
  if(!profile){worldLine(a,w+extra,col);return}
  let any=false
  g.beginPath()
  for(let j=3;j<profile.length;j+=3){
   let u=profile[j-3],v=profile[j-2],X=profile[j],Z=profile[j+1]
   if(!overview&&(max(u,X)<cx0||min(u,X)>cx1||max(v,Z)<cz0||min(v,Z)>cz1))continue
   let r=profile[j-1],R=profile[j+2]
   if(min(r,R)<.02)continue
   r=(r+extra)/2;R=(R+extra)/2
   let l=hypot(X-u,Z-v)
   if(l<.001)continue
   let dx=(v-Z)/l,dz=(X-u)/l
   g.moveTo(u-dx*r,v-dz*r);g.lineTo(X-dx*R,Z-dz*R)
   g.lineTo(X+dx*R,Z+dz*R);g.lineTo(u+dx*r,v+dz*r);g.closePath()
   if(j===3||profile[j-4]<.02){g.moveTo(u+r,v);g.arc(u,v,r,0,TAU)}
   g.moveTo(X+R,Z);g.arc(X,Z,R,0,TAU);any=true
  }
  if(any){g.fillStyle=col;g.fill()}
 }
 const sg=ensureStreetGrids()
 for(let e of erased)if(near(e))worldLine(e.a,e.w+2.1,'#c8c4b8')
 for(let e of sg.paths5)if(near(e)){
  let p=CLEAR.foot[1][e.i]
  street(e.a,3.48,p,.37,'#968f7d');street(e.a,3.48,p,0,'#d6c6a7')
 }
 let anyLot=false
 g.beginPath()
 for(let b of fieldLots)if(near(b)){
  const a=b.a;g.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);g.closePath();anyLot=true
 }
 if(anyLot){g.fillStyle='#8a928e';g.fill()}
 if(!overview&&density>1.05){
  const sh=getTreeShadow()
  sg.trees.query(x-half-25,z-half-25,x+half+25,z+half+25,t=>{
   let [u,v,r]=t
   if(abs(x-u)<size*.54&&abs(z-v)<size*.54)g.drawImage(sh,u-r*2,v-r*2,r*4,r*4)
  })
 }
 for(let e of sg.lanes)if(near(e)){
  let p=CLEAR.lanes[1][e.i]
  street(e.a,5.32,p,.58,'#e2daca');street(e.a,5.32,p,0,'#8d9393')
 }
 churchPaving(g,x,z,size)
 const bayList=[]
 sg.bays.query(x-half-10,z-half-10,x+half+10,z+half+10,b=>{
  if(abs(x-b[0])<=size*.51&&abs(z-b[1])<=size*.51)bayList.push(b)
 })
 if(bayList.length){
  const addQuad=(u,v,c,s,hx,hy)=>{
   const cx=c*hx,sx2=s*hx,sy=s*hy,cy=c*hy
   g.moveTo(u-cx+sy,v-sx2-cy);g.lineTo(u+cx+sy,v+sx2-cy)
   g.lineTo(u+cx-sy,v+sx2+cy);g.lineTo(u-cx-sy,v-sx2+cy);g.closePath()
  }
  g.beginPath()
  for(let b of bayList){const c=cos(b[2]),s=sin(b[2]);addQuad(b[0],b[1],c,s,1.3,2.52)}
  g.fillStyle='#969991';g.fill()
  g.beginPath()
  for(let b of bayList){const c=cos(b[2]),s=sin(b[2]);addQuad(b[0],b[1],c,s,1.285,2.39)}
  g.strokeStyle='#f9f8ea';g.lineWidth=.10;g.stroke()
 }
 for(let [i,b] of gardenWalks.entries())if(near(b)){
  let a=b.a.concat(b.a.slice(0,2)),p=CLEAR.parks[1][i];street(a,3.1,p,.26,'#968971');street(a,3.1,p,0,'#d4b189')
 }
 const segments=fineRoads.filter(near)
 // Preserve the coverage of subpixel road paint at district scale.
 const hair=clamp(.75/density,.13,.54),stripe=max(hair,.145)
 for(let b of segments){
  let {a,w,trail,profile}=b
  if(trail){street(a,w,profile,.32,'#af9e86');street(a,w,profile,0,'#ead8bb');continue}
  const margin=w>=8?2.44:w>=5?1.26:.6
  worldLine(a,w+2*margin+1.3,'#c4bfb1');worldLine(a,w+2*margin,'#ddd2bd')
  if(w>=8){worldLine(a,w+1.72,'#cbb991');worldLine(a,w+1.34,'#ded5c7')}
  if(!overview&&density>3.1&&!profile&&w>=5.5){
   const total=w+margin*1.95
   g.setLineDash([.098,.47]);worldLine(a,total,'#a6958148');g.setLineDash([])
   worldLine(a,w+1.68,'#ebe0cc');worldLine(a,w+1.4,'#cfbda8')
   g.setLineDash([.23,.14]);worldLine(a,w+1.22,'#e1c478');g.setLineDash([])
  }
  street(a,w,profile,.6,'#ebe5d6');street(a,w,profile,.27,'#525b60')
 }
 for(let b of segments)if(!b.trail)street(b.a,b.w,b.profile,0,b.w<6?'#979994':b.w<8?'#868b89':'#626c72')
 g.lineCap='butt'
 for(let {w,n,a,one,trail,name,profile} of segments){
  if(trail||w<5.8&&name!=='무왕로20길')continue
  n=n||max(2,round(w/3.32))
  let s=0,nominal=w
  if(profile)a=profile.filter((v,j)=>j%3!==2)
  for(let j=2;j<a.length;j+=2){
   let u=a[j-2],v=a[j-1],dx=a[j]-u,dz=a[j+1]-v,l=hypot(dx,dz)
   if(l<.01)continue
   let w0=w,w1=w
   if(profile){
    let h=j*1.5
    w0=profile[h-1];w1=profile[h+2];w=min(w0,w1)
    if(w<3.25){s+=l;continue}
   }
   let t0=0,t1=1
   if(!overview){
    if(max(u,a[j])<cx0||min(u,a[j])>cx1||max(v,a[j+1])<cz0||min(v,a[j+1])>cz1){s+=l;continue}
    const c=clipSeg(u,v,a[j],a[j+1],cx0,cz0,cx1,cz1)
    if(!c){s+=l;continue}
    t0=c[4];t1=c[5]
   }
   const segL=(t1-t0)*l,cu=u+t0*dx,cv=v+t0*dz,cw0=mix(w0,w1,t0),cw1=mix(w0,w1,t1)
   g.save();g.translate(cu,cv);g.rotate(Math.atan2(dz,dx))
   if(name==='선화로53길'&&cu< -2100&&cv>=1800)line([0,0,min(segL,max(0,83-t0*l)),0],w,'#aa5a50')
   if(name==='선화로53길'||(name==='무왕로20길'&&cv>550&&w>5))line([0,0,segL,0],.14,'#f7bd43')
   for(let side of [-1,1]){
    let edge=(cw0*.5-.27)*side,other=(cw1*.5-.27)*side
    line([0,edge,segL,other],hair,w>=8||name==='무왕로20길'?'#ffce58':'#ede9db')
    if(w>=8&&density>2.4)line([0,(cw0*.5+.21)*side,segL,(cw1*.5+.21)*side],.13,'#fffbf5')
   }
   if(nominal===7.2||nominal===6.6)line([0,0,segL,0],max(.16,hair),'#ffc75a')
   if(!one&&nominal>=8){
    if(density<3.3)line([0,0,segL,0],max(.365,hair),'#fbd063')
    else for(let t of [-.15,.15])line([0,t,segL,t],hair,'#fbd063')
   }
   if(nominal>=8&&w>=n*2.35){
    g.setLineDash([3.1,5]);g.lineDashOffset=s+t0*l
    for(let i=1;i<n;i++)if(one||abs(i/n-.5)>.01)line([0,cw0*(i/n-.5),segL,cw1*(i/n-.5)],stripe,'#faf9ef')
    g.setLineDash([])
   }
   g.restore();s+=l
  }
 }
 let anyCross=false
 g.beginPath()
 sg.crossings.query(x-size*.68,z-size*.68,x+size*.68,z+size*.68,pt=>{
  let [k,u,v,a,w]=pt
  if(abs(u-x)>=size*.68||abs(v-z)>=size*.68)return
  const c=cos(a),s=sin(a),cx=c*1.8,sx2=s*1.8,hy=.295,sy=s*hy,cy=c*hy
  for(let j=-w*.5+.5;j<w*.5;j+=1.11){
   const bx=u-s*j,bz=v+c*j
   g.moveTo(bx-cx+sy,bz-sx2-cy);g.lineTo(bx+cx+sy,bz+sx2-cy)
   g.lineTo(bx+cx-sy,bz+sx2+cy);g.lineTo(bx-cx-sy,bz-sx2+cy);g.closePath()
  }
  anyCross=true
 })
 if(anyCross){g.fillStyle='#f2eee4';g.fill()}
 paintJunctions(g,x,z,size)
 paintSeonhwa(g,x,z,size)
 if(hypot(x+511,z-684)<size+40){
  g.save();g.translate(-511.04,684.2);g.rotate(1.54)
  g.fillStyle='#f6edd8';g.fillRect(-1.76,-2.74,3.52,5.48)
  g.fillStyle='#efbf4a'
  for(let j=-2;j<=2;j++){let y=j*1.05;g.beginPath();g.moveTo(-1.76,y-.55);g.lineTo(-1.76,y+.03);g.lineTo(1.76,y+.55);g.lineTo(1.76,y-.03);g.fill()}
  g.restore()
 }
 if(!overview&&density>1.05){
  let anyBld=false
  g.beginPath()
  sg.buildings.query(x-half-78,z-half-78,x+half+78,z+half+78,b=>{
   if(abs(b[2]-x)>half+78||abs(b[3]-z)>half+78)return
   const a=b[8],n2=2*b[13]
   g.moveTo(a[0],a[1])
   for(let j=2;j<n2;j+=2)g.lineTo(a[j],a[j+1])
   g.closePath();anyBld=true
  })
  if(anyBld){
   g.lineWidth=.58;g.strokeStyle='#c4bdb0';g.stroke()
   g.lineWidth=8;g.strokeStyle='#25291f0c';g.stroke()
   g.lineWidth=4.5;g.strokeStyle='#25291f14';g.stroke()
   g.lineWidth=2.1;g.strokeStyle='#25292622';g.stroke()
  }
 }
 let anyPark=false
 g.beginPath()
 sg.parking.query(x-size*.53,z-size*.53,x+size*.53,z+size*.53,pt=>{
  let [u,v,a]=pt
  if(abs(x-u)<size*.53&&abs(z-v)<size*.53){
   const c=cos(a),s=sin(a),ox=u+.13,oz=v-.11
   const x0=-2.45,x1=2.5,y0=-1.05,y1=1.21
   g.moveTo(ox+c*x0-s*y0,oz+s*x0+c*y0)
   g.lineTo(ox+c*x1-s*y0,oz+s*x1+c*y0)
   g.lineTo(ox+c*x1-s*y1,oz+s*x1+c*y1)
   g.lineTo(ox+c*x0-s*y1,oz+s*x0+c*y1);g.closePath()
   anyPark=true
  }
 })
 if(anyPark){g.fillStyle='#1821286a';g.fill()}
 if(hypot(x-pitchX,z-pitchZ)<size+82)drawPitch(g)
 g.setTransform(1,0,0,1,0,0)
}
function drawPitch(g){
 g.save();g.translate(pitchX,pitchZ);g.rotate(pitchA)
 g.fillStyle='#b57259';g.fillRect(-38,-57,76,114)
 for(let i=0;i<18;i++){g.fillStyle=i%2?'#538b5c':'#5f9965';g.fillRect(-35.8,-54+6*i,71.6,6.05)}
 g.strokeStyle='#fff9d9';g.lineWidth=.18;g.strokeRect(-33,-51,66,102)
 function disc(x,y,r){g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}
 disc(0,0,9.15);disc(0,0,.23)
 g.beginPath();g.moveTo(-33,0);g.lineTo(33,0);g.stroke()
 for(let side of [-1,1]){
  g.save();g.scale(1,side);g.strokeRect(-20.16,34.5,40.32,16.5);g.strokeRect(-9.16,45.5,18.32,5.5)
  disc(0,40,.22);g.beginPath();g.arc(0,40,9.15,3.79,5.64);g.stroke();g.restore()
 }
 g.restore()
}
