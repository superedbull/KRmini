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
let districtGround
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
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 let size=max(abs(c)*w+abs(s)*h,abs(s)*w+abs(c)*h)
 drawStreetMap(g,x,z,size,false,min(px,py))
 Object.assign(p,{canvas,x,z,w,h,co:c,si:s,W,H,dirty:true})
 patchMap.revision++
}
function pavement(){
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
   const resolution=t=>min(limit,max(512,ceil(t/256)*256))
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
 for(let i=0;i<4;i++){
  let p=P.layers[i],w=near*ratio**i
  let x=centerX,z=centerZ
  if(p.canvas&&abs(x-p.x)<w*.113&&abs(z-p.z)<w*.113&&w>=p.w*.81&&w<=p.w*1.17)continue
  paintSheet(p,x,z,w,w,1,0,side,side)
 }
}
function drawStreetMap(g,x,z,size,overview,density=.84){
 g.fillStyle='#d2d2bc';g.fillRect(westEdge,-D.h,D.w-westEdge,southEdge+D.h)
 g.drawImage(groundImg,-D.w,-D.h,2*D.w,2*D.h)
 g.lineCap='round';g.lineJoin='round'
 const near=b=>b.u>=x-size*.5-25&&b.v>=z-size*.5-25&&b.x<=x+size*.5+25&&b.z<=z+size*.5+25
 function line(a,w,col,fill=false){
  g.beginPath();g.moveTo(a[0],a[1])
  for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
  if(fill){g.closePath();g.fillStyle=col;g.fill();return}
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 // A variable-width street is the union of tapered spans and round joins.
 // All subpaths have the same winding, so a bend never cuts a triangular hole.
 function street(a,w,profile,extra,col){
  if(!profile){line(a,w+extra,col);return}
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
 for(let [a,w] of erased)if(near(extents(a)))line(a,w+2.1,'#c8c4b8')
 for(let [i,pts] of D.paths5.entries())if(near(extents(pts))){
  let p=CLEAR.foot[1][i]
  street(pts,3.48,p,.37,'#968f7d');street(pts,3.48,p,0,'#d6c6a7')
 }
 for(let b of fieldLots)if(near(b))line(b.a,1,'#8a928e',true)
 if(!overview&&density>1.05)for(let [u,v,r] of gridAround(TREES,x,z,size*.54,size*.54))if(abs(x-u)<size*.54&&abs(z-v)<size*.54){
  let grad=g.createRadialGradient(u,v,0,u,v,r*1.82)
  grad.addColorStop(0,'#132f1c72');grad.addColorStop(1,'#1c331800')
  g.fillStyle=grad;g.fillRect(u-r*2,v-r*2,r*4,r*4)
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
 for(let [i,a] of F.lanes.entries())if(near(extents(a))){
  let p=CLEAR.lanes[1][i]
  street(a,5.32,p,.58,'#e2daca');street(a,5.32,p,0,'#8d9393')
 }
 courtGround(g,near,line,density)
 churchPaving(g,x,z,size)
 landmarkGround(g,near,line,density)
 for(let [u,v,a] of gridAround(F.bays,x,z,size*.52,size*.52)){
  if(abs(x-u)>size*.51||abs(z-v)>size*.51)continue
  g.save();g.translate(u,v);g.rotate(a);g.fillStyle='#969991';g.fillRect(-1.3,-2.52,2.6,5.04);g.strokeStyle='#f9f8ea';g.lineWidth=.10;g.strokeRect(-1.285,-2.39,2.57,4.78);g.restore()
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
   g.setLineDash([.098,.47]);line(a,total,'#a6958148');g.setLineDash([])
   line(a,w+1.68,'#ebe0cc');line(a,w+1.4,'#cfbda8')
   g.setLineDash([.23,.14]);line(a,w+1.22,'#e1c478');g.setLineDash([])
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
  for(let j=2;j<a.length;j+=2){
   let u=a[j-2],v=a[j-1],dx=a[j]-u,dz=a[j+1]-v,l=hypot(dx,dz)
   if(l<.01)continue
   if(id===hanaroSouth&&hanaroActive)n=v<3230?4:round(nominal/3.3)
   let w0=w,w1=w
   if(profile){
    let h=j*1.5
    w0=profile[h-1];w1=profile[h+2];w=min(w0,w1)
    if(w<3.25){s+=l;continue}
   }
   g.save();g.translate(u,v);g.rotate(Math.atan2(dz,dx))
   if(name==='선화로53길'&&u< -2100&&v>=1800)line([0,0,min(l,83),0],w,'#aa5a50')
   if(name==='선화로53길'||(name==='무왕로20길'&&v>550&&w>5))line([0,0,l,0],.14,'#f7bd43')
   for(let side of [-1,1]){
    let edge=(w0*.5-.27)*side,other=(w1*.5-.27)*side
    line([0,edge,l,other],hair,w>=8||name==='무왕로20길'?'#ffce58':'#ede9db')
    if(w>=8&&density>2.4)line([0,(w0*.5+.21)*side,l,(w1*.5+.21)*side],.13,'#fffbf5')
   }
   if(nominal===7.2||nominal===6.6)line([0,0,l,0],max(.16,hair),'#ffc75a')
   if(!one&&nominal>=8){
    if(density<3.3)line([0,0,l,0],max(.365,hair),'#fbd063')
    else for(let t of [-.15,.15])line([0,t,l,t],hair,'#fbd063')
   }
   if(nominal>=8&&w>=n*2.35){
    g.setLineDash([3.1,5]);g.lineDashOffset=s
    for(let i=1;i<n;i++)if(one||abs(i/n-.5)>.01)line([0,w0*(i/n-.5),l,w1*(i/n-.5)],stripe,'#faf9ef')
    g.setLineDash([])
   }
   g.restore();s+=l
  }
 }
 for(let [k,u,v,a,w] of ST.points)if(k==='crossing'&&hypot(u-pilotSite.x,v-pilotSite.z)>33&&!crossings6.some(r=>hypot(r.x-u,r.z-v)<22)&&abs(u-x)<size*.68&&abs(v-z)<size*.68){
  g.save();g.translate(u,v);g.rotate(a)
  if(k==='traffic_signals'){g.fillStyle='#6c767b';g.fillRect(-w*.55,-w*.5,w*1.1,w)}
  g.fillStyle='#f2eee4'
  for(let side of k==='crossing'?[0]:[-1,1]){
   let along=side*(w*.5+3.8)
   for(let j=-w*.5+.5;j<w*.5;j+=1.11)g.fillRect(along-1.8,j-.295,3.6,.59)
   if(side)g.fillRect(along+side*3.1,side===1?-w*.5:0,.38,w*.48)
  }
  g.restore()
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
 if(!overview&&density>1.05)for(let b of gridAround(D.buildings,x,z,size*.5+80,size*.5+80)){
  if(abs(b[2]-x)>size*.5+78||abs(b[3]-z)>size*.5+78)continue
  if(oldFootprints.has(b))continue
  let a=b[8].slice(0,2*b[13]);a.push(a[0],a[1])
  line(a,.58,'#c4bdb0')
  line(a,8,'#25291f0c');line(a,4.5,'#25291f14');line(a,2.1,'#25292622')
 }
 for(let [u,v,a] of gridAround(F.parking,x,z,size*.54,size*.54))if(abs(x-u)<size*.53&&abs(z-v)<size*.53){
  g.save();g.translate(u+.13,v-.11);g.rotate(a);g.fillStyle='#1821286a';g.fillRect(-2.45,-1.05,4.95,2.26);g.restore()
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
