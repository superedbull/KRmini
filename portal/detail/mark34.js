// A single player car. +X points forward, positive yaw turns right.
// Reuse the car's triangles and normals so the graphics move with the
// doors and roof through turns, inclines and the software renderer.
function superBadge34(M,kind,doors=false){
 const [symbol,letters]=rockPaths34
 const o=[0,.49,0]
 function print(paths,point){
  for(const [u,v,a,b,c,d] of paths)M.tri(point(u,v),point(a,b),point(c,d),o,white)
 }
 if(doors)for(const side of [-1,1]){
  const pt=(x,y)=>[x,y,side*.989]
  M.quad(pt(-.852,.275),pt(.774,.275),pt(.872,.648),pt(-.743,.648),o,nightBlue)
  const point=(u,v)=>[.014+side*(u-303)*.00233,.46-(v-70)*.00233,side*.995]
  print(symbol,point);print(letters,point)
 }
 if(doors)return
 function badge(x,y,w,slope,front){
  const panel=(u,v,l=0)=>[x+u,y+u*slope+l,v]
  const p=w*.574
  M.quad(panel(-p,-p),panel(p,-p),panel(p,p),panel(-p,p),o,nightBlue)
  const dir=front?-1:1
  print(symbol,(u,v)=>panel(-dir*(v-70)*w/148,dir*(u-74)*w/148,.004))
 }
 badge(-.315,1.165,.531,0,false)
 badge(2.05,.527,.131,-.49,true)
}
const rides34=['sedan','suv','mini','sport','rock']
const titles34=['세단','SUV','경차','스포츠카','슈퍼카']
function boardCar34(key){
 const kind=rides34.indexOf(key)
 if(kind<0&&key!=='drive'&&key!=='crowd')return false
 let best=null,score=-1
 if(kind===4||key==='drive'||key==='crowd'){
  best=rockCar34
 }else for(const t of traffic){
  if(t.bus||t.walk||t.rock34||carKind34(t.id,t.x,t.z)!==kind)continue
  placeCar(t)
  if(t.blocked)continue
  const remaining=t.sign===1?t.path.len-t.s:t.s
  const rank=remaining*(t.path===mainRoad?6:t.path.name&&t.path.name!=='이면도로'?1:.7)
  if(rank>score){best=t;score=rank}
 }
 if(!best)return false
 placeCar(best)
 enterMode('ride',best)
 if(best.rock34)setManual34(best,key==='drive',true)
 else{rideDist=7.32;eye.e=.268;eye.zoom=1.2;tick(0)}
 if(key==='crowd')watchCrowd34(best,true)
 return true
}
let prevRate34=null,wheel34=0,km34=0,lastSafe34=null,driveGrid34=null
function drivePanel34(manual){
 document.body.classList.toggle('manualRide34',!!manual)
 $('cockpit34').hidden=false
 $('pads34').hidden=!manual
 $('again34').hidden=!manual
 $('crowd34').hidden=manual
 $('toggle34').textContent=manual?'무왕로 자동 복귀':'직접 운전'
 document.body.classList.add('rockRide34')
}
function setManual34(t,manual,starting=false){
 held.clear();wheel34=0
 delete eye.street34
 t.manual34=manual
 if(manual){
  if(prevRate34==null)prevRate34=rate
  rate=1
  km34=starting?0:clamp(t.actual??t.speed,0,26)
  t.actual=km34
  lastSafe34={x:t.x,y:t.y,z:t.z,a:t.a}
 }else{
  restoreRate34()
  delete t.slope
  placeCar(t)
 }
 drivePanel34(manual)
 vehicleLook=manual?0:-.86;rideDist=manual?7.45:6.66
 eye.e=manual?.261:.318;eye.zoom=manual?1.05:1.24
 motion=true;syncMotion();tick(0)
}
function restoreRate34(){
 if(prevRate34!=null){rate=prevRate34;prevRate34=null;syncMotion()}
}
function endDrive34(){
 if(!focusCar?.rock34)return
 restoreRate34()
 if(focusCar.manual34){focusCar.manual34=false;delete focusCar.slope;placeCar(focusCar)}
 $('cockpit34').hidden=true;$('pads34').hidden=true
 document.body.classList.remove('rockRide34','manualRide34')
}
function resetDrive34(){
 if(!focusCar?.manual34||!lastSafe34)return
 Object.assign(focusCar,lastSafe34,{actual:0})
 km34=wheel34=vehicleLook=0;held.clear()
 eye.e=.261;rideDist=7.45;eye.zoom=1.05;tick(0)
}
function driveKeys34(){
 $('toggle34').onclick=()=>{
  if(!focusCar?.rock34)return
  setManual34(focusCar,!focusCar.manual34)
  try{history.replaceState(null,'',focusCar.manual34?'#car-drive':'#car-rock')}catch{}
 }
 $('again34').onclick=resetDrive34
 $('crowd34').onclick=()=>watchCrowd34(focusCar)
 $('rear34').onclick=()=>{delete eye.street34;vehicleLook=0;eye.e=.261;rideDist=7.45;eye.zoom=1.05;tick(0)}
}
// Index the existing road ribbons once, only when the driver first moves.
// Evaluate the actual distance to nearby segments, including intersections.
function laneDistance34(x,z){
 const key=(i,j)=>i*4096+j
 if(!driveGrid34){
  driveGrid34=new Map()
  function add(a,r){
   for(let i=2;i<a.length;i+=2){
    const X=a[i-2],Z=a[i-1],u=a[i],v=a[i+1],dx=u-X,dz=v-Z
    const s={X,Z,dx,dz,r,inv:1/(dx*dx+dz*dz||1)}
    for(let j=floor((min(X,u)-r-3)/32);j<=floor((max(X,u)+r+3)/32);j++)
     for(let k=floor((min(Z,v)-r-3)/32);k<=floor((max(Z,v)+r+3)/32);k++){
      const h=key(j,k)
      if(!driveGrid34.has(h))driveGrid34.set(h,[])
      driveGrid34.get(h).push(s)
     }
   }
  }
  for(const r of fineRoads)if(!r.trail&&r.k!=='construction'&&r.k!=='proposed'&&r.w>2.8)add(r.a,r.w*.5)
  for(const r of routes)if(!r.walk&&r.a&&r.w>=3)add(r.a,r.w*.5)
  for(const a of F.lanes)if(typeof a?.[0]==='number')add(a,2.55)
 }
 let distance=Infinity
 for(const {X,Z,dx,dz,r,inv} of driveGrid34.get(key(floor(x/32),floor(z/32)))||[]){
  const f=clamp(((x-X)*dx+(z-Z)*dz)*inv,0,1)
  distance=min(distance,hypot(x-X-f*dx,z-Z-f*dz)-r)
 }
 return distance
}
function steer34(t,dt){
 if(dt<=0)return
 const key=(a,b)=>Number(held.has(a)||held.has(b))
 const dir=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')
 const go=key('KeyW','ArrowUp'),back=key('KeyS','ArrowDown')
 const N=max(1,Math.ceil(dt*90)),h=dt/N
 const near=[]
 for(const row of [traffic,busesNow26])for(const q of row){
  if(q===t||q.blocked||q.yield26||q.walk||!Number.isFinite(q.x))continue
  if(abs(t.x-q.x)<32&&abs(t.z-q.z)<32)near.push(q)
 }
 for(const [x,z,a] of gridAround(F.parking,t.x,t.z,22,22)){
  if(abs(t.x-x)<20&&abs(t.z-z)<20)near.push({x,z,a,y:altitude(x,z)})
 }
 const approach=(a,b,d)=>a+clamp(b-a,-d,d)
 for(let i=0;i<N;i++){
  if(held.has('Space')||go&&back)km34=approach(km34,0,17*h)
  else if(go)km34=approach(km34,34,h*(km34<0?12:9.2-.156*km34))
  else if(back)km34=approach(km34,-9,h*(km34>0?13.1:5.2))
  else km34=approach(km34,0,h*(1.83+.004*km34*km34))
  wheel34=approach(wheel34,dir,(dir?3.9:6.1)*h)
  if(abs(km34)<.001)continue
  const a0=t.a,steer=wheel34*.553/(1+.013*km34*km34)
  const yaw=km34*h*Math.tan(steer)/2.69,a=a0+yaw
  const x=t.x+km34*h*cos(a0+yaw*.5),z=t.z+km34*h*sin(a0+yaw*.5)
  const y=walkHeight(x,z,t.y)+.018,q={x,y,z,a}
  const edge=laneDistance34(x,z)
  if(edge>.52||!inIksan(x,z)||onRamp(x,z)||abs(t.y-y)>.5||
    vehicleClips(x,z,a,false,false)||near.some(b=>intersects26(q,b)&&!intersects26(t,b))){
   km34=0;break
  }
  Object.assign(t,q)
 }
 t.actual=abs(km34);t.blocked=false
}
function chaseRock34(t,dt){
 const target=t.a+PI/2+vehicleLook
 const d=target-eye.a
 eye.a+=Math.atan2(sin(d),cos(d))*(dt?1-exp(-dt*10):1)
 const c=sin(eye.a),s=-cos(eye.a)
 const profile=clamp(eye.e,.015,1.48),rise=Math.tan(profile)
 const y0=t.y+(t.manual34?.79:.43)
 // Orbit about the car. Increasing the angle must lift the camera too.
 const span=max(rideDist,width<heightPx?3*heightPx/width*eye.zoom+.82:0)
 let len=span*cos(profile)
 for(let l=2.56;l<len;l+=.47){
  const x=t.x-l*c,z=t.z-l*s
  if(hitsLot(x,z,.18,y0+l*rise)){len=max(2.85,l-.39);break}
 }
 eye.x=t.x-c*len;eye.z=t.z-s*len
 eye.y=max(altitude(eye.x,eye.z)+1.25,y0+len*rise)
 eye.chasePitch26=Math.atan2(eye.y-y0,len)
 eye.agl=eye.y-altitude(eye.x,eye.z)
 if(eye.street34)streetView34(t)
 const velocity=t.manual34?km34:t.actual??t.speed
 $('km34').textContent=(velocity<0?'R ':'')+round(3.6*abs(velocity))+' km/h'
 return true
}
