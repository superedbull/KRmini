const faint=paint('838b88'),skin=paint('dfa780'),nut=paint('9e6740'),dogHair=paint('f2d6a4'),trousers=paint('2d4054'),kitA=paint('e9402e'),kitB=paint('1566c8'),ballWhite=paint('fffbee'),walkers=[],parkPaths=[]
const peopleColors=[kitA,kitB,white,blue,cream,slate,steel,red,brick,busTeal,gold,nightBlue]
// [NG-06] Zero-allocation stroke3 using pre-allocated scratch ring vertices (eliminates pedestrian GC churn)
const _sA=Array.from({length:8},()=>[0,0,0]),_sB=Array.from({length:8},()=>[0,0,0])
const _sCos4=[1,0,-1,0],_sSin4=[0,1,0,-1],_sCos3=[1,-.5,-.5],_sSin3=[0,.8660254,-.8660254]
function stroke3(a,b,r,col,n=4){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dz),m=hypot(l,dy)
 if(m<.0001)return
 while(_sA.length<n){_sA.push([0,0,0]);_sB.push([0,0,0])}
 const u=l?dz/l:1,v=l?-dx/l:0,p=v*dy/m,q=l/m,s=-u*dy/m
 const ax=a[0],ay=a[1],az=a[2],bx=b[0],by=b[1],bz=b[2]
 for(let j=0;j<n;j++){
  let c,h
  if(n===4){c=_sCos4[j]*r;h=_sSin4[j]*r}
  else if(n===3){c=_sCos3[j]*r;h=_sSin3[j]*r}
  else{const ang=j*TAU/n;c=cos(ang)*r;h=sin(ang)*r}
  const ox=u*c+p*h,oy=q*h,oz=v*c+s*h
  const pa=_sA[j],pb=_sB[j]
  pa[0]=ax+ox;pa[1]=ay+oy;pa[2]=az+oz
  pb[0]=bx+ox;pb[1]=by+oy;pb[2]=bz+oz
 }
 for(let i=0;i<n;i++){const j=(i+1)%n;quad(_sA[i],_sB[i],_sB[j],_sA[j],col,1,1)}
 for(let i=2;i<n;i++){tri(_sA[0],_sA[i-1],_sA[i],col);tri(_sB[0],_sB[i-1],_sB[i],col)}
}
const _rA=[0,0,0],_rB=[0,0,0],_rC=[0,0,0],_rD=[0,0,0]
const movingPeople=[]
function person(x,z,a,phase,col,size=1,jog=false,rest=0){
 const y=altitude(x,z)+.044
 // [NG-07] GPU-instanced animated pedestrians (8 floats/person, 1 draw call for all walkers & football players!)
 if(gl){
  movingPeople.push(x,y,z,size,a,sin(phase)*(1-rest),col,jog?1:0)
  return
 }
 const ca=cos(a),sa=sin(a),beat=sin(phase)*(1-rest)
 let lift=abs(beat)*(jog?.074:.032)
 let lean=jog?.12:.032
 // [NG-04] + [NG-06] Unified screen-size pedestrian LOD + zero-alloc ribbon emitter
 const pxScale=eye?focal*dpr/max(1,hypot(x-centerX,z-centerZ)):scale*dpr
 if(gl&&pxScale*size<6.2){
  const rib=(u0,h0,v0,u1,h1,v1,w,m)=>{
   const X=co*w*size,Z=si*w*size
   const ax=x+size*(ca*u0-sa*v0),ay=y+h0*size,az=z+size*(sa*u0+ca*v0)
   const bx=x+size*(ca*u1-sa*v1),by=y+h1*size,bz=z+size*(sa*u1+ca*v1)
   _rA[0]=ax-X;_rA[1]=ay;_rA[2]=az-Z;_rB[0]=ax+X;_rB[1]=ay;_rB[2]=az+Z
   _rC[0]=bx+X;_rC[1]=by;_rC[2]=bz+Z;_rD[0]=bx-X;_rD[1]=by;_rD[2]=bz-Z
   quad(_rA,_rB,_rC,_rD,m)
  }
  const cph=cos(phase)
  for(let c=-1;c<=1;c+=2){
   const u=c*beat*(jog?.5:.32)
   rib(0,.91+lift,.11*c,u,.06+max(0,c*cph)*.14*(1-rest),.115*c,.082,trousers)
   rib(lean,1.4+lift,.2*c,lean-u*.82,.91+lift,.25*c,.066,skin)
  }
  rib(.01,.82+lift,0,lean,1.46+lift,0,.197,col)
  rib(lean,1.45+lift,0,lean+.045,1.7+lift,0,.127,skin)
  rib(lean,1.65+lift,0,lean,1.772+lift,0,.14,jog?white:black)
  return
 }
 function pt(u,h,v){return [x+size*(ca*u-sa*v),y+h*size,z+size*(sa*u+ca*v)]}
 function limb(u,h,v,t,l,d,r,m){stroke3(pt(u,h,v),pt(t,l,d),r*size,m)}
 for(let side of [-1,1]){
  let t=beat*side,bend=max(0,cos(phase)*side)*(1-rest),swing=(jog?.51:.32)*t
  let h=.12+bend*(jog?.38:.14),u=.05+swing*.44+bend*(jog?.26:.09)
  limb(0,.91+lift,side*.108,u,.513+lift,side*.115,.09,trousers)
  limb(u,.513+lift,side*.115,swing,h,side*.116,.075,jog?skin:trousers)
  limb(swing-.04,h-.026,side*.116,swing+.151,h-.045,side*.116,.07,jog?white:nightBlue)
  let elbow=lean-swing*.57-.05,e=1.103+lift
  limb(lean,1.397+lift,side*.197,elbow,e,side*.254,.077,col)
  limb(elbow,e,side*.254,elbow+(jog?.30:.085)-swing*.3,e-(jog?-.047:.245)+abs(t)*.05,side*.241,.062,skin)
 }
 let body=pt(lean*.4,.831+lift,0)
 box(...body,.28*size,.615*size,.39*size,col,a,.33*size,.462*size)
 let head=pt(lean+.045,1.60+lift,0)
 box(...head.map((v,j)=>j===1?v-.155*size:v),.25*size,.276*size,.244*size,skin,a)
 let cap=pt(lean+.007,1.655+lift,0)
 box(...cap,(jog?.368:.28)*size,.11*size,.267*size,jog?white:black,a)
}
function dogAt(x,z,a,phase,amount,hand){
 const y=altitude(x,z)+.055
 const pt=(u,h,v)=>[x+cos(a)*u-sin(a)*v,y+h,z+sin(a)*u+cos(a)*v]
 let s=sin(phase*1.9)*(1-amount),h=.60-amount*.31
 box(...pt(0,.30,0),.68,.32,.29,dogHair,a)
 for(let f of [-1,1])for(let j of [-1,1])stroke3(pt(.24*f,.38,j*.10),pt(.24*f+j*f*s*.146,.028,j*.11),.056,nut)
 stroke3(pt(.24,.47,0),pt(.38,h,0),.125,dogHair)
 box(...pt(.41,h-.07,0),.27,.25,.27,dogHair,a)
 box(...pt(.584,h-.033,0),.113,.085,.12,black,a)
 for(let i of [-1,1])box(...pt(.335,h-.007,i*.127),.125,.201,.07,nut,a)
 stroke3(pt(-.28,.55,0),pt(-.48,.81,.16*sin(phase*1.3)),.052,nut)
 stroke3(hand,pt(.25,.61,0),.018,red)
}
function fieldPt(x,z){return [pitchX+x*cos(pitchA)-z*sin(pitchA),pitchZ+x*sin(pitchA)+z*cos(pitchA)]}
// OPT-05 also covers paths registered by estateYardObjects before cityParks.
function walkingPath80(n,l,pts){
  let bx0=Infinity,bx1=-Infinity,bz0=Infinity,bz1=-Infinity
  for(let k=0;k<pts.length;k+=2){
   if(pts[k]<bx0)bx0=pts[k];if(pts[k]>bx1)bx1=pts[k]
   if(pts[k+1]<bz0)bz0=pts[k+1];if(pts[k+1]>bz1)bz1=pts[k+1]
  }
  return {n,l,pts,bx0:bx0-6,bx1:bx1+6,bz0:bz0-6,bz1:bz1+6,cx:(bx0+bx1)*.5,cz:(bz0+bz1)*.5,hw:(bx1-bx0)*.5+8,hd:(bz1-bz0)*.5+8,walkers:[]}
}
function cityParks(){
 // Estate paths keep their identity for camera following and dog walks.
 for(const path of parkPaths)if(!path.walkers){
  Object.assign(path,walkingPath80(path.n,path.l,path.pts))
  for(const w of walkers)if(w.path===path)path.walkers.push(w)
 }
 for(let [n,pts] of F.parks){
  // Keep a constant walking speed even when the path has extra bends.
  let arc=[0],N=pts.length,j=0
  for(let k=0;k<N;k+=2)arc.push(arc.at(-1)+hypot(pts[(k+2)%N]-pts[k],pts[(k+3)%N]-pts[k+1]))
  let l=max(4,round(arc.at(-1)/1.48)),walk=[]
  for(let h=0;h<l;h++){
   let d=arc.at(-1)*h/l
   while(j+2<arc.length&&arc[j+1]<d)j++
   let f=(d-arc[j])/max(.0001,arc[j+1]-arc[j])
   for(let i=0;i<2;i++)walk.push(mix(pts[2*j+i],pts[(2*j+2+i)%N],f))
  }
  pts=walk
  const path=walkingPath80(n,l,pts);parkPaths.push(path)
  let count=clamp(floor(l/24),5,64)
  for(let j=0;j<count;j++){
   const w={path,j,seed:rand()*9,phase:j/count*l,kind:j%5===0?'dog':j%3===1?'run':'walk',col:peopleColors[j%peopleColors.length],sign:j%3===1?-1:1}
   walkers.push(w);path.walkers.push(w)
  }
 }
 for(let side of [-1,1]){
  let top=[]
  for(let u of [-3.66,3.66]){
   let [x,z]=fieldPt(u,side*51),y=altitude(x,z)
   stroke3([x,y,z],[x,y+2.44,z],.089,white)
   top.push([x,y+2.44,z])
   let [a,b]=fieldPt(u,side*52.7)
   stroke3([x,y+2.44,z],[a,altitude(a,b)+.06,b],.046,white)
  }
  stroke3(...top,.091,white)
  for(let u=-3.65;u<3.66;u+=.38){
   let [x,z]=fieldPt(u,side*51),[a,b]=fieldPt(u,side*52.7)
   stroke3([x,altitude(x,z)+2.38,z],[a,altitude(a,b),b],.014,white,3)
  }
 }
}
function parkPosition(path,t,offset=0){
 let {l,pts}=path;t=(t%l+l)%l
 let i=floor(t),q=(i+1)%l,u=(i+l-1)%l,v=(i+2)%l
 let x=mix(pts[2*i],pts[2*q],t-i),z=mix(pts[2*i+1],pts[2*q+1],t-i)
 let a=Math.atan2(pts[2*v+1]-pts[2*u+1],pts[2*v]-pts[2*u])
 return [x-sin(a)*offset,z+cos(a)*offset,a]
}
function showObject(x,z,R=2){
 let d=hypot(x-centerX,z-centerZ)
 if(eye&&d>max(210,eye.agl*1.86)+R*4)return false
 let [u,v]=project(x,altitude(x,z)+1,z)
 let b=eye?clamp(focal*R/max(d,1),12,245):scale*R+6
 return u>=-b&&v>=-b&&u<width+b&&v<heightPx+b
}
function stroll(w){
 let t=simTime+w.seed,pet=w.kind==='dog',jog=w.kind==='run',period=pet?17:jog?33:26,stop=pet?4.2:jog?0:2.2
 let s=t%period,p=period-stop
 let duration=floor(t/period)*p+min(s,p),pause=jog?0:smooth(clamp(min(s-p,period-s)*2,0,1))
 let ride=duration*(jog?2.18:pet?.82:1.08)*(1+w.seed*.015)
 let path=w.path,dist=w.phase+ride*w.sign
 let [x,z,a]=parkPosition(path,dist,.54*w.sign+.12*sin(.8*t))
 if(!showObject(x,z,3))return
 if(w.sign<0)a+=PI
 let beat=ride*(jog?4.6:5.3)
 person(x,z,a+pause*.31,beat,w.col,.91+w.seed*.015,jog,pause)
 if(pet){
  let [u,v,c]=parkPosition(path,dist+1.05*w.sign,-.41*w.sign+sin(t*1.5)*.24)
  dogAt(u,v,c+(w.sign<0?PI:0)+pause*.83,beat+t*.3,pause,[x,yFor(x,z),z])
 }
}
function yFor(x,z){return altitude(x,z)+1.08}
const formation=[[0,-48],[-20,-29],[0,-31],[20,-29],[-16,-8],[4,-9],[21,1],[-21,12],[-3,17],[16,26],[2,32]]
const passes=[1,4,5,8,9,14,16,18,19,20,2,3,6,9,10,11,13,15,18,19,21,0]
const smallSides=[0,1,3,5,10,11,12,14,16,21],shortPasses=[0,1,5,10,14,11,12,16,21,3]
function football(field,small=false){
 const order=small?shortPasses:passes
 let angle=field?field[4]-PI/2:pitchA
 const mapPt=field?(u,v)=>{
  let x=u*field[3]/62,z=v*field[2]/109
  return [field[0]+x*cos(angle)-z*sin(angle),field[1]+x*sin(angle)+z*cos(angle)]
 }:fieldPt
 let t=simTime+(field?abs(field[0])%31:0),step=t/2.8,k=floor(step)%order.length,from=order[k],to=order[(k+1)%order.length],f=step%1
 let move=smooth(clamp((f-.44)/.56,0,1))
 function player(i){
  let [x,z]=formation[i%11],side=i<11?1:-1
  return [x*side+(i%11?4:2)*sin(i*6.36+t*.62),z*side+(i%11?5.5:1)*cos(i*3.28+t*.43)]
 }
 let a=player(from),b=player(to),bx=mix(a[0],b[0],move),bz=mix(a[1],b[1],move)
 for(let i=0;i<22;i++){
  if(small&&!smallSides.includes(i))continue
  let [u,v]=player(i),dist=hypot(u-bx,v-bz)
  let chase=i===from||i===to||i%11===0?0:clamp(.64-dist/54,.05,.53)
  u=mix(u,bx,chase);v=mix(v,bz,chase)
  let [x,z]=mapPt(u,v);if(!showObject(x,z))continue
  let face=dist<1?Math.atan2(b[1]-a[1],b[0]-a[0]):Math.atan2(bz-v,bx-u)
  person(x,z,face+angle,t*(chase>.2?10:6)+i*7,i%11===0?gold:i<11?kitA:kitB,small?.78:1,true,i%11===0?.55:0)
 }
 let [x,z]=mapPt(bx+.5,bz),y=altitude(x,z)+.19+sin(PI*move)*clamp(hypot(a[0]-b[0],a[1]-b[1])*.05,.36,2.2)
 let l=ring(x,y-.09,z,.106,.106,8,t),h=ring(x,y+.077,z,.123,.123,8,t)
 join(l,h,ballWhite);hull(h,black)
}
// [OPT-08] allAround=true로 회전 무관 360° 근접 주차차량 1회 수집(docs/ENGINE_OPTIMIZATION.md)
function parkedLayer(allAround=false){
 if(!eye&&scale<.52)return
 // [OPT-02] 원·중거리 주차 차량은 GPU 인스턴싱(carInstProg)에 위임(docs/ENGINE_OPTIMIZATION.md)
 if(gl&&!eye&&scale<=6)return
 const span=allAround?(eye?106:hypot(width,heightPx)/scale*.75+24):(gl&&eye?115:max(235,(eye?.agl||0)*1.86+18))
 const rows=allAround?gridAround(F.parking,centerX,centerZ,span,span):cameraRows(F.parking,14,span)
 for(let [x,z,a,c] of rows){
  const near=eye?hypot(x-eye.x,z-eye.z)<102:scale>6
  if(gl&&!near)continue
  if(!allAround&&!showObject(x,z,3.3))continue
  let y=altitude(x,z)+.018,m=cars[c%cars.length]
  if(near)carMesh({x,z,y,a,col:m},true)
  else{
   box(x,y+.06,z,4.37,.8,1.86,m,a)
   box(x,y+.86,z,2.95,.61,1.77,nightBlue,a,1.98,1.62,m)
  }
 }
}
function scenery(){
 if(!eye&&scale<1.1)return
 errands()
 // [OPT-05] 공원 산책로 경계상자(bbox) 컬링으로 화면 밖 보행자 연산 생략(docs/ENGINE_OPTIMIZATION.md)
 const eyeLim=eye?max(210,eye.agl*1.86)+14:0
 for(let path of parkPaths){
  if(eye){
   const dx=max(0,path.bx0-centerX,centerX-path.bx1),dz=max(0,path.bz0-centerZ,centerZ-path.bz1)
   if(dx*dx+dz*dz>eyeLim*eyeLim)continue
  }else{
   const X=path.cx-centerX,Z=path.cz-centerZ
   const u=sx+(X*co+Z*si)*scale,w=sy+(Z*co-X*si)*sp*scale
   const a=(abs(co)*path.hw+abs(si)*path.hd)*scale+30
   const b=((abs(si)*path.hw+abs(co)*path.hd)*sp+45*cp)*scale+30
   if(u<-a||u>width+a||w<-b||w>heightPx+b)continue
  }
  for(let w of path.walkers)stroll(w)
 }
 if(minutes>=490&&minutes<1090)for(const {field,source} of campusViews){
  if(source==='youngman'){
   if(hypot(centerX-field[0],centerZ-field[1])<min(230,eye?160:width/scale+45))football(field,true)
   continue
  }
  if(source!=='sky-layout'||!field||field[2]<62||field[3]<33)continue
  if(hypot(centerX-field[0],centerZ-field[1])<min(315,eye?220:width/scale+48))football(field)
 }
 if(hypot(centerX-pitchX,centerZ-pitchZ)<(eye?max(260,eye.agl*2):width/scale+260))football()
}
