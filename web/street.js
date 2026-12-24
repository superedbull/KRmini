const asphalt=paint('606c74'),yellow=paint('ffbf4b'),busTeal=paint('079a93'),busOrange=paint('ff6819'),leafWhite=paint('f3eccb f3eccb f7ebbc f4f7ff'),warm=paint('feefb2'),nightBlue=paint('203948')
const cars=[white,white,paint('883735'),slate,steel,paint('304256'),cream,grey,black,grey,steel,white,paint('7c776f'),white]
const tire=paint('24292a'),alloy=paint('b6bcbf'),autoGlass=paint('324555'),headlamp=paint('dce6eb'),tailLamp=paint('a63b34'),sunroof=paint('2a3940')
const routes=ST.routes.map(([name,walk,w,one,coords],id)=>{
 if(name==='하나로'&&w===13)w=26.4
 if(name==='부송1로'&&coords.length>16)w=12.8
 if(name==='무왕로25길')w=7.2
 if(!walk&&name==='약촌로'&&w===6.4)w=12.8
 if(!walk&&w===6.4)w=5.68
 const guide=CLEAR.traffic[id]
 if(guide)coords=guide[0]
 let a=[],s=0
 for(let j=2;j<coords.length;j+=2){
  let x=coords[j-2],z=coords[j-1],dx=coords[j]-x,dz=coords[j+1]-z,l=hypot(dx,dz)
  if(l<.01)continue
  let bound=guide?guide[1][j/2-1]:Infinity
  a.push({x,z,l,s,dx:dx/l,dz:dz/l,bound});s+=l
 }
 for(let j=0;j<a.length;j++){
  let t=a[j]
  t.start=max(0,min(t.bound,a[j-1]?.bound??Infinity))
  t.end=max(0,min(t.bound,a[j+1]?.bound??Infinity))
 }
 // Keep the whole vehicle outside any gap too tight for its body.
 const pad=walk?.32:2.48
 const closed=a.filter(v=>v.bound<0).map(v=>[v.s-pad,v.s+v.l+pad])
 let bx0=Infinity,bz0=Infinity,bx1=-Infinity,bz1=-Infinity
 for(let j=0;j<coords.length;j+=2){bx0=min(bx0,coords[j]);bx1=max(bx1,coords[j]);bz0=min(bz0,coords[j+1]);bz1=max(bz1,coords[j+1])}
 return {a,len:s,closed,name:name||(walk?'산책로':'이면도로'),walk,w,one,id,bx0:bx0-12,bz0:bz0-12,bx1:bx1+12,bz1:bz1+12,cars:[]}
})
const mainRoad=routes.find(r=>r.name==='무왕로'&&r.w>18)
function along(route,s,lateral=0,vehicle=false,hint){
 s=clamp(s,0,route.len)
 const segs=route.a
 let a
 if(hint!==undefined&&hint>=0&&hint<segs.length&&s>=segs[hint].s&&s<=segs[hint].s+segs[hint].l)a=segs[hint]
 else{
  let lo=0,hi=segs.length-1
  while(lo<hi){const mid=(lo+hi)>>1;if(s>segs[mid].s+segs[mid].l)lo=mid+1;else hi=mid}
  a=segs[lo]
 }
 if(vehicle&&isFinite(a.bound)){
  let cap=max(0,min(a.bound,a.start+(s-a.s)*.24,a.end+(a.s+a.l-s)*.24))
  lateral=clamp(lateral,-cap,cap)
 }
 return [a.x+a.dx*(s-a.s)-a.dz*lateral,a.z+a.dz*(s-a.s)+a.dx*lateral,Math.atan2(a.dz,a.dx),vehicle&&route.closed.some(([l,r])=>s>=l&&s<=r)]
}
function nearestAlong(route,x,z){
 let best=1e10,t=0
 for(let p of route.a){
  let d=clamp((x-p.x)*p.dx+(z-p.z)*p.dz,0,p.l),r=hypot(x-p.x-p.dx*d,z-p.z-p.dz*d)
  if(r<best){best=r;t=p.s+d}
 }
 return [t,best]
}
const traffic=[],carHits=[],lights=[]
let motion=true,simTime=0,rate=1,focusCar=null
function trafficSetup(){
 for(let path of routes){
  const walk=path.walk
  let count=min(path===mainRoad?82:walk?4:18,max(1,floor(path.len/(walk?92:path===mainRoad?41:100))))
  for(let j=0;j<count;j++){
   let sign=path.one||j%2===1?1:-1,lane=path===mainRoad?(j>>1)%3:0
   let bus=path===mainRoad&&j%15===0
   let start=(j+.12+rand()*.48)*path.len/count
   if(bus)lane=2
   let shift=walk?.36:bus?7.9:path.one?0:path===mainRoad?1.62+lane*3.3:path.w>9?path.w*.26:1.35
   const item={path,bus,walk,sign,start,shift:sign*shift,speed:walk?1.08+rand()*.38:bus?9:path===mainRoad?13.7-lane*1.4:path.w>9?10.1:6.7,col:bus?busOrange:cars[floor(rand()*cars.length)],id:traffic.length}
   traffic.push(item);path.cars.push(item)
  }
 }
 const lead=traffic.find(t=>t.bus)
 lead.start=nearestAlong(mainRoad,-1139,394)[0]
}
function placeCar(t){
 let d=t.path.len,u=t.start+simTime*t.speed*t.sign
 let s=(u%d+d)%d
 let [x,z,a,blocked]=along(t.path,s,t.shift,true);t.blocked=blocked;if(t.sign<0)a+=PI
 t.x=x;t.z=z;t.a=a;t.s=s;t.y=altitude(x,z)+.10
}
function streets(){
 for(let [k,x,z,a,w] of ST.points){
  let y=altitude(x,z)
  if(k==='bus_stop'){
   box(x,y-.18,z,.14,3,.14,steel)
   box(x,y+2,z,.79,.91,.22,busTeal,a)
   box(x,y+2.46,z,.54,.24,.25,white,a)
  }else if(k==='traffic_signals'||k==='crossing'){continue
  }else if(k==='lamp'){
   box(x,y-.15,z,.16,6.9,.16,steel)
   let X=x+w*sin(a)*.85,Z=z-w*cos(a)*.85
   box(X,y+6.6,Z,.14,.16,1.94,slate,a)
   glow=1;box(X+w*sin(a)*.73,y+6.44,Z-w*cos(a)*.73,.5,.18,.9,warm,a);glow=0
  }else{
   let r=(k==='tree'?2.8:1.63)+rand()*.73,m=leaves[floor(rand()*8)]
   box(x,y-.3,z,.35,3.8,.35,wood)
   let s=hashUnit(floor(x*781+z*261))
   crown(x,y+2.17+r*.88,z,r,m,s*8,6)
   facadeTrees.push([x,y+2.17-r*.95,z,r,m,s])
  }
 }
 setupSignals();trafficSetup()
}
function carMesh(t){
 let {x,z,a,y,bus,col,walk}=t
 if(walk){
  person(x,z,a,simTime*t.speed*4+t.id,col,1,false,1-(t.actual??t.speed)/t.speed);return
 }
 let l=bus?10.3:4.45,w=bus?2.43:1.83
 function part(u,v,h,L,H,W,m){box(x+u*cos(a)-v*sin(a),y+h,z+u*sin(a)+v*cos(a),L,H,W,m,a)}
 if(!bus && (eye?hypot(x-eye.x,z-eye.z)<115:scale>=5.3)){
  let seed=hashUnit(t.id??floor(x*831+z*17)),suv=seed<.37
  let h=suv?.99:.865,top=suv?1.65:1.432,ca=cos(a),sa=sin(a)
  const point=(u,v,t)=>[x+u*ca-v*sa,y+t,z+u*sa+v*ca]
  const deck=(rear,front,width,rise)=>[[rear+.15,-width],[front-.18,-width],[front,-width+.17],[front,width-.17],[front-.18,width],[rear+.15,width],[rear,width-.13],[rear,-width+.13]].map(([u,v])=>point(u,v,rise))
  let base=deck(-2.17,2.17,.86,.21),belt=deck(-2.205,2.2,.91,.62),hood=deck(-2.16,2.1,.88,h)
  join(base,belt,col,.84); join(belt,hood,col);hull(hood,col)
  let back=suv?-1.94:-1.69,front=1.38
  let glass=deck(back,front,.841,h-.006),lid=deck(back+(suv?.205:.68),.57,.714,top)
  join(glass,lid,autoGlass)
  let cap=deck(back+(suv?.205:.68),.57,.714,top+.082)
  join(lid,cap,col);hull(cap,col)
  if(seed>.67||seed<.17)part(-.245,0,top+.082,1.11,.018,1.16,sunroof)
  for(let b of [-1,1]){
   quad(point(-.27,b*.849,h),point(-.27,b*.724,top),point(-.153,b*.724,top),point(-.153,b*.849,h),tire)
   part(.86,b*.912,h+.081,.205,.136,.19,col)
   part(2.164,b*.524,h-.178,.102,.134,.384,headlamp)
   part(-2.164,b*.556,h-.212,.09,.15,.47,tailLamp)
   for(let side of [-1,1]){
    let wx=side*1.382
    const wheel=(r,d)=>Array.from({length:10},(_,j)=>point(wx+r*cos(j*TAU/10),b*d,.326+r*sin(j*TAU/10)))
    let rim=wheel(.326,.935)
    join(wheel(.326,.725),rim,tire)
    hull(rim,tire);hull(wheel(.195,.939),alloy)
   }
   part(b*2.201,0,.397,.038,.132,.51,leafWhite)
  }
  part(2.194,0,.626,.024,.173,.74,tire)
  return
 }
 if(!eye&&scale<.85){
  box(x,y+.22,z,l,bus?2.55:1.3,w,col,a)
  return
 }
 if(!eye&&scale<2.1){
  part(0,0,.20,l,bus?1.28:.66,w,col)
  part(bus?0:-.23,0,bus?1.46:.84,bus?l-.07:2.56,bus?1.26:.63,w-.13,nightBlue)
  return
 }
 part(0,0,.20,l,bus?1.28:.66,w,col)
 part(bus?0:-.23,0,bus?1.46:.84,bus?l-.07:2.56,bus?1.26:.63,w-.13,nightBlue)
 part(bus?0:-.30,0,bus?2.72:1.46,bus?l:2.14,bus?.22:.12,w-.09,bus?white:col)
 if(bus){
  for(let b of [-1,1]){
   part(0,b*1.221,1.25,10.23,.137,.038,white)
   part(0,b*1.223,.24,10.23,.102,.044,slate)
   for(let u of [-3.27,3.21])for(let [r,d,m] of [[.484,1.243,tire],[.288,1.253,alloy],[.141,1.263,slate]]){
    hull(Array.from({length:14},(_,k)=>[x+(u+r*cos(k*TAU/14))*cos(a)-b*d*sin(a),y+.49+r*sin(k*TAU/14),z+(u+r*cos(k*TAU/14))*sin(a)+b*d*cos(a)]),m)
   }
  }
  for(let u of [-.92,4.25]){
   part(u,1.225,.3,1.22,2.396,.05,tire)
   for(let j of [-1,1])part(u+j*.284,1.258,.72,.485,1.8,.039,autoGlass)
  }
  part(-5.164,0,1.28,.1,.14,2.38,white)
  part(-5.167,0,.314,.11,.167,2.49,inkStone)
  for(let j=0;j<5;j++)part(-5.181,0,.692+j*.078,.075,.033,1.72,mdFrame)
  part(-5.187,0,.44,.094,.208,.67,yellow)
  for(let s of [-1,1]){
   part(-5.184,s*.993,.641,.097,.502,.236,mdFrame)
   glow=.65;part(-5.252,s*.993,.93,.034,.174,.216,red);glow=0
  }
  part(5.127,0,2.18,.061,.461,2.13,tire)
  glow=.95;part(5.163,0,2.31,.02,.132,1.23,yellow);glow=0
  part(.21,0,2.94,3.4,.2,1.24,grey);for(let j=-4;j<=4;j+=1.4)part(j,0,1.48,.09,1.24,w-.06,col)}
 for(let sign of [-1,1]){
  part(l*.31,sign*w*.43,.015,.65,.48,.25,black);part(-l*.31,sign*w*.43,.015,.65,.48,.25,black)
  glow=1;part(l*.5,sign*w*.34,.47,.11,.21,.4,warm);glow=.54;part(-l*.5,sign*w*.34,.5,.105,.22,.35,red);glow=0
 }
}
let movingRev=0
function moving(){
 ptr=0;carHits.length=0;movingRev++
 const [vx0,vz0,vx1,vz1]=viewBounds(110)
 const skipWalk=!eye&&scale<.59
 for(let r of routes){
  if(r.bx1<vx0||r.bx0>vx1||r.bz1<vz0||r.bz0>vz1)continue
  if(skipWalk&&r.walk)continue
  for(let t of r.cars){
   placeCar(t)
   if(t.blocked)continue
   let [x,y]=project(t.x,t.y+1,t.z)
   if(x< -180||x>width+180||y< -180||y>heightPx+180)continue
   if(eye&&hypot(eye.x-t.x,eye.z-t.z)>800)continue
   carMesh(t)
   if(!eye&&!t.walk&&scale>.85)carHits.push([x,y,t])
  }
 }
 scenery()
 if(eye||scale>=.85)lampAnimation()
}
function trackAt(x,y){
 let best=12,nearest
 for(let [u,v,t] of carHits){let r=hypot(x-u,y-v);if(r<best){nearest=t;best=r}}
 if(nearest){enterMode('ride',nearest);return true}
 return false
}
