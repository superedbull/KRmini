// A single ordinary traffic participant with its own longitudinal and lateral
// controller. Its automatic state stays parked while the player takes over.
let rockCar34=null
const cruiseRock34=4.92,insideRock34=1.62,speedRock34=23.5
function setupRock34(){
 if(rockCar34||!mainRoad||mainRoad.name!=='무왕로'||mainRoad.w<19||mainRoad.one||mainRoad.len<3000)return
 const col=typeof carColor34==='function'?carColor34(340034,0,0,cars[0]):cars[0]
 const auto34={s:1132,speed:speedRock34,shift:cruiseRock34,from:cruiseRock34,to:cruiseRock34,u:1,
  passing:null,dy:0,peers:traffic.filter(t=>t.path===mainRoad&&!t.walk&&t.sign===1),neighbours:[]}
 rockCar34={id:340034,path:mainRoad,sign:1,col,walk:false,bus:false,rock34:true,manual34:false,
  start:1132,shift:cruiseRock34,speed:speedRock34,actual:speedRock34,auto34}
 traffic.push(rockCar34)
 poseRock34(rockCar34)
}
// Blend the same through lanes as ordinary traffic, including the pilot
// intersection's lane pockets. Smooth the tangent *before* offsetting so
// the inside of a bend does not create a sideways jump in the chase view.
function rockAt34(path,s,shift){
 const d=4.8,point=u=>along(path,clamp(u,0,path.len))
 const left=point(s-d),right=point(s+d),mid=point(s)
 const a=Math.atan2(right[1]-left[1],right[0]-left[0])
 const k=min(1,s/d,(path.len-s)/d)*.25
 let w=shift
 if(path.pilot)w=mix(followPocket(path,s,insideRock34),followPocket(path,s,cruiseRock34),
  (shift-insideRock34)/(cruiseRock34-insideRock34))
 return [mid[0]+(left[0]+right[0]-2*mid[0])*k-sin(a)*w,
         mid[1]+(left[1]+right[1]-2*mid[1])*k+cos(a)*w,a]
}
function poseRock34(t){
 const h=t.auto34
 const [x,z,a]=rockAt34(t.path,h.s,h.shift)
 t.x=x;t.z=z;t.s=h.s;t.shift=h.shift;t.a=a+Math.atan(h.dy)
 t.speed=speedRock34;t.actual=h.speed;t.blocked=false
 t.y=altitude(x,z)+.018+(typeof overpassRise==='function'?overpassRise(x,z,t.path.id):0)
}
// Traffic is already advanced by cityFlow. Use station, direction and
// actual speed rather than the set of meshes that happen to be on screen.
function rockNeighbours34(t,h,remaining){
 const L=t.path.len,ns=h.neighbours
 ns.length=0
 for(const car of h.peers){
  const v=car.actual??car.speed
  let gap=((car.start+simTime*car.speed-v*remaining-h.s)%L+L)%L
  if(gap>L/2)gap-=L
  if(abs(gap)<125)ns.push({car,gap,v,shift:car.shift,keep:6.75})
 }
 // A bus can use a different polyline from the cars on the very same road.
 for(const bus of busesNow26){
  const x=bus.x-t.x,z=bus.z-t.z
  if(abs(x)>92||abs(z)>92||abs(bus.y-t.y)>3||cos(t.a-bus.a)<.9)continue
  const [s,d]=nearestAlong(t.path,bus.x,bus.z)
  if(d>11||abs(s-h.s)>92)continue
  const [u,w,a]=along(t.path,s),shift=(bus.z-w)*cos(a)-(bus.x-u)*sin(a)
  if(shift>0)ns.push({car:bus,gap:s-h.s,v:bus.speed27??9.25,shift,keep:9.6})
 }
 return ns
}
function steerRock34(h,lane){
 h.from=h.shift;h.to=lane;h.u=0
}
function rockStep34(t,dt,remaining){
 const h=t.auto34,ns=rockNeighbours34(t,h,remaining),L=t.path.len
 let stop=Infinity,junction=Infinity
 for(const [s,bus,r,b,sign] of roadRules.get(t.path)||[]){
  if(bus||sign!==1)continue
  const d=s-h.s
  if(d>=-22)junction=min(junction,abs(d))
  const margin=d-(b.stopAt??(b.cross+6.45))-2.24
  if(margin>=-.2&&signalState(r,b)<=1)stop=min(stop,max(0,margin-.15))
 }
 const room=shift=>!ns.some(q=>{
  if(abs(q.shift-shift)>2.4)return false
  const future=q.gap+(q.v-h.speed)*max(1.8,32/max(8,h.speed))
  return min(q.gap,future)<q.keep+7&&max(q.gap,future)>-q.keep-5
 })
 const canChange=h.u===1&&h.speed>8&&junction>74&&h.s<L-86&&stop>85
 if(canChange&&h.to===cruiseRock34){
  let lead
  for(const q of ns)if(q.gap>0&&q.gap<54&&abs(q.shift-cruiseRock34)<1.8&&(!lead||q.gap<lead.gap))lead=q
  if(lead&&lead.v<speedRock34-1.8&&lead.gap>=lead.keep-.04&&room(insideRock34)){
   h.passing=lead.car;steerRock34(h,insideRock34)
  }
 }else if(canChange&&h.to===insideRock34){
  const behind=ns.find(q=>q.car===h.passing)
  if((!behind||behind.gap< -behind.keep-7)&&room(cruiseRock34)){
   h.passing=null;steerRock34(h,cruiseRock34)
  }
 }
 let goal=min(speedRock34,Math.sqrt(14*stop)),limit=stop
 for(const q of ns){
  if(q.gap<0||min(abs(q.shift-h.shift),abs(q.shift-h.to))>2.32)continue
  const free=max(0,q.gap-q.keep)
  limit=min(limit,free)
  goal=min(goal,Math.sqrt(q.v*q.v+13*free),q.v+free*.65)
 }
 h.speed=clamp(goal,max(0,h.speed-9*dt),h.speed+5.4*dt)
 const travel=min(h.speed*dt,limit)
 h.speed=travel/dt
 h.s+=travel
 if(h.s>=L)h.s-=L
 h.u=min(1,h.u+travel/32)
 h.shift=mix(h.from,h.to,smooth(h.u))
 h.dy=(h.to-h.from)*6*h.u*(1-h.u)/32
 t.start=h.s-simTime*speedRock34
 poseRock34(t)
}
function advanceRock34(t,dt){
 if(!(dt>0))return
 const count=max(1,ceil(dt/.08))
 for(let i=1;i<=count;i++)rockStep34(t,dt/count,dt*(count-i)/count)
 // Include a stationary player in the preceding car's queue even though
 // its own speed and lane do not belong to a fixed carQueues row.
 for(const car of t.auto34.peers){
  if(abs(car.shift-t.shift)>2.24)continue
  const L=t.path.len,back=((t.s-car.start-simTime*car.speed)%L+L)%L
  if(back<6.75){
   car.start-=6.75-back
   car.actual=min(car.actual??car.speed,t.actual)
  }
 }
}
