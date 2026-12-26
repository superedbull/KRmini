const patchMap={count:0,layers:[],revision:0,paintedThisFrame:false,staging:false}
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
  erased.push([park?original.concat(original.slice(0,2)):original,w])
  if(park)arr[i][1]=dataset[0][i]
  else arr[i]=dataset[0][i]
 }
}
function clearParking(){
 for(let i in CLEAR.trees)if(CLEAR.trees[i])TREES[i].splice(0,2,...CLEAR.trees[i])
 for(let i=TREES.length-1;i>=0;i--)if(CLEAR.trees?.[i]===null)TREES.splice(i,1)
 TREES.splice(0,TREES.length,...TREES.filter(([x,z])=>!(x>-67&&x< -23&&z>1023&&z<1104)))
 let c=new Set(CLEAR.cars),b=new Set(CLEAR.bays)
 F.parking=F.parking.filter((t,i)=>!c.has(i))
 F.bays=F.bays.filter((t,i)=>!b.has(i))
}
// Near Hanaro 3-gil, the visible cross-section is two lanes each way.
// Orthophoto scale gives a 16–18 m envelope. Blend back into the existing
// width outside this observation, retaining the original centreline.
const hanaroSouth=3299
const hanaroActive=typeof riverArea!=='undefined'&&riverArea
if(hanaroActive){
 const [,name,a]=D.roads[hanaroSouth]
 if(name!=='하나로'||a[4]!==-557.66||a[5]!==3161.67)throw Error('하나로3길 기준점 확인')
 const profile=[]
 for(let j=0;j<a.length;j+=2){
  profile.push(a[j],a[j+1],j<=4?17:26.4)
  if(j===4)for(const [z,w] of [[3210,17],[3230,26.4]])profile.push(a[j]+(a[j+2]-a[j])*(z-a[j+1])/(a[j+3]-a[j+1]),z,w)
 }
 CLEAR.widths[hanaroSouth]=profile
}
const fineRoads=D.roads.map(([k,name,a,n,one],id)=>{
 let w=widthOf(k,name,a,n,one)
 if(CLEAR.roads[id]||CLEAR.widths[id]&&id!==hanaroSouth)erased.push([a,w])
 a=CLEAR.roads[id]||a
 if(!n&&w>=7)n=round(w/3.3)
 return {...extents(a),id,profile:CLEAR.widths[id],k,w,name,n,one,trail:/path|footway|pedestrian|steps|cycleway/.test(k)}
}).filter(t=>!['stream','construction','proposed'].includes(t.k)).sort((a,b)=>a.w-b.w)
const fieldLots=D.areas.filter(t=>t[0]==='parking').map(t=>extents(t[2]))
const gardenWalks=F.parks.map(t=>extents(t[1]))
// [OPT-06] 노면 경계 사전 계산·그림자 스프라이트·Liang-Barsky 선분 클리핑·경로 일괄 처리(docs/ENGINE_OPTIMIZATION.md)
const erasedExtents=erased.map(([a,w])=>({...extents(a),w}))
const paths5Extents=D.paths5.map((a,i)=>({...extents(a),i}))
const lanesExtents=F.lanes.map((a,i)=>({...extents(a),i}))
let districtGround,treeShadowSprite
function getTreeShadowSprite(){
 if(treeShadowSprite)return treeShadowSprite
 const c=canvasOf(64),g=c.getContext('2d')
 const grad=g.createRadialGradient(32,32,0,32,32,32*.91)
 grad.addColorStop(0,'#132f1c72');grad.addColorStop(1,'#1c331800')
 g.fillStyle=grad;g.fillRect(0,0,64,64)
 return treeShadowSprite=c
}
function clipSeg(x0,z0,x1,z1,minX,maxX,minZ,maxZ){
 let dx=x1-x0,dz=z1-z0,t0=0,t1=1
 const clip=(p,q)=>{
  if(p===0)return q>=0
  const r=q/p
  if(p<0){if(r>t1)return false;if(r>t0)t0=r}
  else{if(r<t0)return false;if(r<t1)t1=r}
  return true
 }
 if(!clip(-dx,x0-minX)||!clip(dx,maxX-x0)||!clip(-dz,z0-minZ)||!clip(dz,maxZ-z0))return null
 return [x0+t0*dx,z0+t0*dz,x0+t1*dx,z0+t1*dz,t0,t1]
}
function addRotRect(g,cx,cy,c,s,x0,y0,x1,y1){
 g.moveTo(cx+c*x0-s*y0,cy+s*x0+c*y0)
 g.lineTo(cx+c*x1-s*y0,cy+s*x1+c*y0)
 g.lineTo(cx+c*x1-s*y1,cy+s*x1+c*y1)
 g.lineTo(cx+c*x0-s*y1,cy+s*x0+c*y1)
 g.closePath()
}
function buildStreetMap(){
 const N=4096,c=canvasOf(N),g=c.getContext('2d')
 const sx=N/(D.w-westEdge),sz=N/(southEdge+D.h)
 g.setTransform(sx,0,0,sz,-westEdge*sx,D.h*sz)
 drawStreetMap(g,(D.w+westEdge)/2,(southEdge-D.h)/2,max(D.w-westEdge,D.h+southEdge)+100,true)
 districtGround=c
}
// Orthographic ground coverage is a rectangle in the camera's horizontal axes.
// Invert the projection over the actual viewport, including panel/target offsets.
// Terrain can slope either way. Bound it with the vertices of every overlapping
// DEM cell, tightening the bounds twice before allocating the road texture.
const terrainRange=[relief.low,relief.high]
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
  ;[low,high]=relief.range(x-rx,z-rz,x+rx,z+rz)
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
 patchMap.revision++
 patchMap.paintedThisFrame=true
}
function pavement(){
 patchMap.paintedThisFrame=false
 const pixelScale=scale*dpr
 const count=eye?4:pixelScale<.61?0:1
 let P=patchMap
 if(P.count!==count){
  for(let p of P.layers)if(p.canvas)p.canvas.width=p.canvas.height=1
  P.count=count;P.layers=Array.from({length:count},()=>({}));P.revision++
 }
 if(!count)return // Even the full district texture is oversampled here.
 if(!eye){
  let p=P.layers[0]
  if(p.x!==undefined&&p.vw===width&&p.vh===heightPx&&p.x0===centerX&&p.z0===centerZ&&p.yaw===yaw&&p.pitch===pitch&&p.k===pixelScale&&p.sx===sx&&p.sy===sy)return
  let f=groundFrame()
  if(!p.canvas||!containsFrame(p,f)||pixelScale>p.density*1.19||pixelScale<p.density*.70||p.vw!==width||p.vh!==heightPx){
   // Sample both axes independently. Keep the entire visible footprint inside
   // the texture, with a guard band to pan and rotate without a redraw.
   const limit=gl?4096:3072
   const stepRes=gl?512:256
   const resolution=t=>min(limit,max(512,ceil(t/stepRes)*stepRes))
   // A fixed world square encloses the camera footprint at every azimuth.
   // Anchor at the pivot rather than the view centre, which orbits with yaw.
   const halfX=max(sx,width-sx)/scale+3
   const halfZ=(max(abs(sy-terrainRange[0]*cp*scale),abs(heightPx-sy+terrainRange[1]*cp*scale))/scale+3)/sp
   const side=2.085*hypot(halfX,halfZ)
   if(gl&&side*pixelScale<=limit*1.18){
    const n=resolution(side*pixelScale*1.39)
    paintSheet(p,centerX,centerZ,side,side,1,0,n,n)
   }else{
    // Very oblique or very high-DPI views benefit from anisotropic coverage.
    let w=f.w*1.32,h=f.h*1.23
    let W=resolution(w*pixelScale*(gl?1.46:1.21))
    let H=resolution(h*pixelScale*max(.48,sp)*(gl?1.46:1.21))
    paintSheet(p,f.x,f.z,w,h,co,si,W,H)
   }
   p.density=pixelScale
  }
  Object.assign(p,{vw:width,vh:heightPx,x0:centerX,z0:centerZ,yaw,pitch,k:pixelScale,sx,sy})
  return
 }
 // In perspective the horizon can be kilometres away. Overlapping levels
 // keep pavement at the camera detailed without a single abrupt LOD boundary.
 const altitudeHere=max(1.45,eye.y-altitude(eye.x,eye.z))
 const side=gl?2048:1280
 const near=clamp(altitudeHere*3.25/max(1,eye.zoom||1),4.6,1950)
 const far=min(6400,max(near,min(near*110,max(near*8,focal*dpr*.63))))
 const ratio=(far/near)**(1/3)
 let painted=false
 for(let i=0;i<4;i++){
  let p=P.layers[i],w=near*ratio**i
  let x=centerX,z=centerZ
  if(p.canvas&&abs(x-p.x)<w*.17&&abs(z-p.z)<w*.17&&w>=p.w*.78&&w<=p.w*1.22)continue
  // [OPT-07] WebGL2 지상 최초 진입 시에도 프레임당 1레이어만 그려 진입 멈춤 제거(docs/ENGINE_OPTIMIZATION.md)
  if(painted&&(gl||p.canvas)){dirty=true;break}
  paintSheet(p,x,z,w,w,1,0,side,side)
  painted=true
 }
}
function drawStreetMap(g,x,z,size,overview,density=.84){
 // [OPT-06] 저밀도 구간 districtGround 직접 블릿으로 2D 도로 재드로우 생략(docs/ENGINE_OPTIMIZATION.md)
 if(!overview&&density<=.92&&districtGround){
  g.drawImage(districtGround,westEdge,-D.h,D.w-westEdge,southEdge+D.h)
  g.setTransform(1,0,0,1,0,0)
  return
 }
 g.fillStyle='#d2d2bc';g.fillRect(westEdge,-D.h,D.w-westEdge,southEdge+D.h)
 g.drawImage(groundImg,-D.w,-D.h,2*D.w,2*D.h)
 g.lineCap='round';g.lineJoin='round'
 const half=size*.5
 const near=b=>b.u>=x-half-25&&b.v>=z-half-25&&b.x<=x+half+25&&b.z<=z+half+25
 // School and landmark painters also call line() after translate/rotate.
 // Only opt in to world bounds for untransformed street coordinates.
 function line(a,w,col,fill=false,world=false){
  if(fill){
   g.beginPath();g.moveTo(a[0],a[1])
   for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
   g.closePath();g.fillStyle=col;g.fill();return
  }
  if(!world||overview||a.length<=4){
   g.beginPath();g.moveTo(a[0],a[1])
   for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
   g.lineWidth=w;g.strokeStyle=col;g.stroke();return
  }
  const pad=half+w+25,x0=x-pad,x1=x+pad,z0=z-pad,z1=z+pad
  let has=false,lx=NaN,lz=NaN
  g.beginPath()
  for(let j=2;j<a.length;j+=2){
   const u=a[j-2],v=a[j-1],X=a[j],Z=a[j+1]
   if(max(u,X)<x0||min(u,X)>x1||max(v,Z)<z0||min(v,Z)>z1)continue
   const cl=clipSeg(u,v,X,Z,x0,x1,z0,z1)
   if(!cl)continue
   if(!has||cl[0]!==lx||cl[1]!==lz)g.moveTo(cl[0],cl[1])
   g.lineTo(cl[2],cl[3]);lx=cl[2];lz=cl[3];has=true
  }
  if(has){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 }
 function dashedLine(a,w,col,dash){
  const pad=half+w+25,x0=x-pad,x1=x+pad,z0=z-pad,z1=z+pad
  g.setLineDash(dash);g.lineWidth=w;g.strokeStyle=col
  let s=0
  for(let j=2;j<a.length;j+=2){
   const u=a[j-2],v=a[j-1],X=a[j],Z=a[j+1],l=hypot(X-u,Z-v)
   if(max(u,X)>=x0&&min(u,X)<=x1&&max(v,Z)>=z0&&min(v,Z)<=z1){
    const cl=clipSeg(u,v,X,Z,x0,x1,z0,z1)
    if(cl){
     g.lineDashOffset=s+cl[4]*l // Advance by the omitted prefix of the path.
     g.beginPath();g.moveTo(cl[0],cl[1]);g.lineTo(cl[2],cl[3]);g.stroke()
    }
   }
   s+=l
  }
  g.lineDashOffset=0;g.setLineDash([])
 }
 // A variable-width street is the union of tapered spans and round joins.
 // All subpaths have the same winding, so a bend never cuts a triangular hole.
 function street(a,w,profile,extra,col){
  if(!profile){line(a,w+extra,col,false,true);return}
  g.beginPath()
  for(let j=3;j<profile.length;j+=3){
   let u=profile[j-3],v=profile[j-2],X=profile[j],Z=profile[j+1]
   let r=profile[j-1],R=profile[j+2]
   if(min(r,R)<.02)continue
   r=(r+extra)/2;R=(R+extra)/2
   let l=hypot(X-u,Z-v)
   if(l<.001)continue
   let dx=(v-Z)/l,dz=(X-u)/l
   g.moveTo(u-dx*r,v-dz*r);g.lineTo(X-dx*R,Z-dz*R)
   g.lineTo(X+dx*R,Z+dz*R);g.lineTo(u+dx*r,v+dz*r);g.closePath()
   if(j===3||profile[j-4]<.02){g.moveTo(u+r,v);g.arc(u,v,r,0,TAU)}
   g.moveTo(X+R,Z);g.arc(X,Z,R,0,TAU)
  }
  g.fillStyle=col;g.fill()
 }
 if(western){
  for(const area of western.greens)if(near(extents(area)))line(area,0,'#97b289',true)
  for(const area of western.waters)if(near(extents(area)))line(area,0,'#7db5bb',true)
 }
 if(typeof SOUTH!=='undefined')for(const area of SOUTH.greens)if(near(extents(area)))line(area,0,'#9cb58a',true)
 if(waterfront&&near({x:-1892,u:-1370,z:3611,v:3940})){
  line(waterfront,33,'#88aa79')
  line(waterfront,24,'#79997b');line(waterfront,21,'#709897')
  line(waterfront,18.5,'#58848b');line(waterfront,14.2,'#527e86')
 }
 if(typeof riverGround!=="undefined")riverGround(g,near,line,density,overview)
 if(infillWest)baesanGround(g,near,line,density)
 estateGround(near,line)
 schoolGround(g,near,line,density)
 for(let b of erasedExtents)if(near(b))line(b.a,b.w+2.1,'#c8c4b8')
 for(let b of paths5Extents)if(near(b)){
  let p=CLEAR.foot[1][b.i]
  street(b.a,3.48,p,.37,'#968f7d');street(b.a,3.48,p,0,'#d6c6a7')
 }
 {
  let hasLot=false;g.beginPath()
  for(let b of fieldLots)if(near(b)){
   let a=b.a;g.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);g.closePath();hasLot=true
  }
  if(hasLot){g.fillStyle='#8a928e';g.fill()}
 }
 if(!overview&&density>1.05){
  const spr=getTreeShadowSprite(),lim=size*.54
  for(let [u,v,r] of gridAround(TREES,x,z,lim,lim))if(abs(x-u)<lim&&abs(z-v)<lim){
   g.drawImage(spr,u-r*2,v-r*2,r*4,r*4)
  }
 }
 if(near({x:389,u:480,z:640,v:788})){
  line([...atOn(-51,16),...atOn(-51,43),...atOn(68,43),...atOn(68,16)],1,'#777e82',true)
  line([...atOn(-49,40.59),...atOn(68,40.59)],.24,'#eee7db')
  for(let u of [-47,24,59])line([...atOn(u,20),...atOn(u,40)],.14,'#f8f2cc')
 }
 if(near({x:-531,u:-490,z:-309,v:-264}))line([-531,-303,-510,-306,-504,-268,-525,-265],1,'#848784',true)
 if(near({x:-2187,u:-2080,z:1749,v:1895})){
  for(let [u,v,a] of countyBays){g.save();g.translate(u,v);g.rotate(a);g.fillStyle='#868c86';g.fillRect(-1.44,-2.8,2.88,5.6);g.restore()}
  line([-2112.2,1811,-2110,1815.5,-2105.1,1823.5,-2104,1826],2.45,'#c2b9a2')
 }
 for(let b of lanesExtents)if(near(b)){
  let p=CLEAR.lanes[1][b.i]
  street(b.a,5.32,p,.58,'#e2daca');street(b.a,5.32,p,0,'#8d9393')
 }
 courtGround(g,near,line,density)
 churchPaving(g,x,z,size)
 landmarkGround(g,near,line,density)
 {
  const bays=gridAround(F.bays,x,z,size*.52,size*.52),lim=size*.51
  let vis=[]
  for(let b of bays)if(abs(x-b[0])<=lim&&abs(z-b[1])<=lim)vis.push(b)
  if(vis.length){
   g.beginPath()
   for(let [u,v,a] of vis)addRotRect(g,u,v,cos(a),sin(a),-1.3,-2.52,1.3,2.52)
   g.fillStyle='#969991';g.fill()
   g.beginPath()
   for(let [u,v,a] of vis)addRotRect(g,u,v,cos(a),sin(a),-1.285,-2.39,1.285,2.39)
   g.strokeStyle='#f9f8ea';g.lineWidth=.10;g.stroke()
  }
 }
 for(let [i,b] of gardenWalks.entries())if(near(b)){
  let a=b.a.concat(b.a.slice(0,2)),p=CLEAR.parks[1][i];street(a,3.1,p,.26,'#968971');street(a,3.1,p,0,'#d4b189')
 }

 const segments=fineRoads.filter(near)
 // Preserve the coverage of subpixel road paint at district scale.
 const hair=clamp(.75/density,.13,.54),stripe=max(hair,.145)
 for(let b of segments){
  if(b.id===503)continue // The pilot draws each crossing at its surveyed node.
  let {a,w,trail,profile}=b
  if(trail&&typeof marshWalks!=='undefined'&&marshWalks.has(a))continue // riverGround paints verified deck and banks in order
  if(trail){street(a,w,profile,.32,'#af9e86');street(a,w,profile,0,'#ead8bb');continue}
  const margin=w>=8?2.44:w>=5?1.26:.6
  const curb=b.id===hanaroSouth?profile:null
  street(a,w,curb,2*margin+1.3,'#c4bfb1');street(a,w,curb,2*margin,'#ddd2bd')
  if(w>=8){street(a,w,curb,1.72,'#cbb991');street(a,w,curb,1.34,'#ded5c7')}
  if(!overview&&density>3.1&&!profile&&w>=5.5){
   const total=w+margin*1.95
   dashedLine(a,total,'#a6958148',[.098,.47])
   line(a,w+1.68,'#ebe0cc');line(a,w+1.4,'#cfbda8')
   dashedLine(a,w+1.22,'#e1c478',[.23,.14])
  }
  street(a,w,profile,.6,'#ebe5d6');street(a,w,profile,.27,'#525b60')
 }
 for(let b of segments)if(!b.trail)street(b.a,b.w,b.profile,0,b.w<6?'#979994':b.w<8?'#868b89':'#626c72')
 g.lineCap='butt'
 for(let {id,w,n,a,one,trail,name,profile} of segments){
  if(trail||w<5.8&&name!=='무왕로20길')continue
  n=n||max(2,round(w/3.32))
  let s=0,nominal=w
  if(profile)a=profile.filter((v,j)=>j%3!==2)
  const segPad=half+nominal+16,sx0=x-segPad,sx1=x+segPad,sz0=z-segPad,sz1=z+segPad
  for(let j=2;j<a.length;j+=2){
   let u=a[j-2],v=a[j-1],X=a[j],Z=a[j+1],dx=X-u,dz=Z-v,l=hypot(dx,dz)
   if(l<.01)continue
   if(!overview&&(max(u,X)<sx0||min(u,X)>sx1||max(v,Z)<sz0||min(v,Z)>sz1)){s+=l;continue}
   if(id===hanaroSouth&&hanaroActive)n=v<3230?4:round(nominal/3.3)
   let w0=w,w1=w,u0=u,v0=v,lDraw=l,sDraw=s
   if(profile){
    let h=j*1.5
    w0=profile[h-1];w1=profile[h+2];w=min(w0,w1)
    if(w<3.25){s+=l;continue}
   }else if(!overview&&l>80){
    const cl=clipSeg(u,v,X,Z,sx0,sx1,sz0,sz1)
    if(!cl){s+=l;continue}
    u0=cl[0];v0=cl[1];lDraw=(cl[5]-cl[4])*l;sDraw=s+cl[4]*l
   }
   g.save();g.translate(u0,v0);g.rotate(Math.atan2(dz,dx))
   if(name==='선화로53길'&&u< -2100&&v>=1800){
    const red=min(lDraw,83-(sDraw-s)) // First 83 m from the original segment start.
    if(red>0)line([0,0,red,0],w,'#aa5a50')
   }
   if(name==='선화로53길'||(name==='무왕로20길'&&v>550&&w>5))line([0,0,lDraw,0],.14,'#f7bd43')
   for(let side of [-1,1]){
    let edge=(w0*.5-.27)*side,other=(w1*.5-.27)*side
    line([0,edge,lDraw,other],hair,w>=8||name==='무왕로20길'?'#ffce58':'#ede9db')
    if(w>=8&&density>2.4)line([0,(w0*.5+.21)*side,lDraw,(w1*.5+.21)*side],.13,'#fffbf5')
   }
   if(nominal===7.2||nominal===6.6)line([0,0,lDraw,0],max(.16,hair),'#ffc75a')
   if(!one&&nominal>=8){
    if(density<3.3)line([0,0,lDraw,0],max(.365,hair),'#fbd063')
    else for(let t of [-.15,.15])line([0,t,lDraw,t],hair,'#fbd063')
   }
   if(nominal>=8&&w>=n*2.35){
    g.setLineDash([3.1,5]);g.lineDashOffset=sDraw
    for(let i=1;i<n;i++)if(one||abs(i/n-.5)>.01)line([0,w0*(i/n-.5),lDraw,w1*(i/n-.5)],stripe,'#faf9ef')
    g.setLineDash([])
   }
   g.restore();s+=l
  }
 }
 {
  let hasCross=false;g.beginPath()
  for(let [k,u,v,a,w] of ST.points)if(k==='crossing'&&hypot(u-pilotSite.x,v-pilotSite.z)>33&&!crossings6.some(r=>hypot(r.x-u,r.z-v)<22)&&abs(u-x)<size*.68&&abs(v-z)<size*.68){
   const c=cos(a),s=sin(a)
   for(let j=-w*.5+.5;j<w*.5;j+=1.11)addRotRect(g,u,v,c,s,-1.8,j-.295,1.8,j+.295)
   hasCross=true
  }
  if(hasCross){g.fillStyle='#f2eee4';g.fill()}
 }
 paintJunctions(g,x,z,size,density)
 if(hanaroActive&&near({x:-570,z:3165,u:-547,v:3181})){
  g.save();g.translate(-558.91,3172.6);g.rotate(.114)
  g.fillStyle='#626c72';g.fillRect(-8,-2.03,16,4.06)
  g.fillStyle='#f4cb52'
  for(let j=-7;j<=7;j++)g.fillRect(j*1.08-.27,-1.9,.54,3.8)
  g.fillStyle='#fdfcf3';g.fillRect(.15,3.9,8,.45)
  g.restore()
 }
 paintSeonhwa(g,x,z,size)
 if(typeof ym!=='undefined'&&ym)ymStreet(g,near,line)
 if(hypot(x+511,z-684)<size+40){
  g.save();g.translate(-511.04,684.2);g.rotate(1.54)
  g.fillStyle='#f6edd8';g.fillRect(-1.76,-2.74,3.52,5.48)
  g.fillStyle='#efbf4a'
  for(let j=-2;j<=2;j++){let y=j*1.05;g.beginPath();g.moveTo(-1.76,y-.55);g.lineTo(-1.76,y+.03);g.lineTo(1.76,y+.55);g.lineTo(1.76,y-.03);g.fill()}
  g.restore()
 }
 if(!overview&&density>1.05){
  let hasBld=false;g.beginPath()
  for(let b of gridAround(D.buildings,x,z,half+80,half+80)){
   if(abs(b[2]-x)>half+78||abs(b[3]-z)>half+78)continue
   if(oldFootprints.has(b))continue
   let a=b[8],n=2*b[13]
   g.moveTo(a[0],a[1]);for(let j=2;j<n;j+=2)g.lineTo(a[j],a[j+1]);g.closePath();hasBld=true
  }
  if(hasBld){
   g.lineWidth=.58;g.strokeStyle='#c4bdb0';g.stroke()
   g.lineWidth=8;g.strokeStyle='#25291f0c';g.stroke()
   g.lineWidth=4.5;g.strokeStyle='#25291f14';g.stroke()
   g.lineWidth=2.1;g.strokeStyle='#25292622';g.stroke()
  }
 }
 {
  let hasPark=false;g.beginPath()
  for(let [u,v,a] of gridAround(F.parking,x,z,size*.54,size*.54))if(abs(x-u)<size*.53&&abs(z-v)<size*.53){
   addRotRect(g,u+.13,v-.11,cos(a),sin(a),-2.45,-1.05,2.50,1.21);hasPark=true
  }
  if(hasPark){g.fillStyle='#1821286a';g.fill()}
 }
 if(waterfront&&near({x:-1884,u:-1637,z:3626,v:3899})){
  line(D.roads[1376][2].slice(10),max(.14,hair),'#e3b449')
  const local=(s,d)=>{const [X,,Z]=dongcheon(s,d);return [X,Z]}
  for(let i=-3;i<=3;i++)line([...local(377+i*.9,-2.72),...local(377+i*.9,2.72)],.44,'#f8f5e8')
  for(let s of [397,458]){
   for(let k=-4;k<=4;k++)line([...local(s-.99,k*.53-.45),...local(s+.99,k*.53+.45)],.46,k%2?'#faf6da':'#e5b653')
  }
 }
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
