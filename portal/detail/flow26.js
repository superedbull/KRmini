// Shared world-space right of way. Use height to distinguish a bridge
// from its underpass. Buses need space for the rear overhang when turning.
const accepted26=new Map(),leaders26=new Map(),busesNow26=[]
let lastFlow26=-Infinity,focusFlow26=null
let lastDraw26=-Infinity
function reserve26(grid,t){
 const k=Math.floor(t.x/28)*65536+Math.floor(t.z/28)
 const bin=grid.get(k)
 if(bin)bin.push(t);else grid.set(k,[t])
}
function nearby26(grid,t,test){
 const k=Math.floor(t.x/28)*65536+Math.floor(t.z/28)
 for(let i=-65536;i<=65536;i+=65536)for(let j=-1;j<=1;j++){
  const list=grid.get(k+i+j)
  if(list)for(const q of list)if(q!==t&&test(t,q))return true
 }
 return false
}
function intersects26(t,q){
 const x=q.x-t.x,z=q.z-t.z
 if(x*x+z*z>144||q.y-t.y>(t.bus?3.55:1.93)||t.y-q.y>(q.bus?3.55:1.93))return false
 const a=cos(t.a),b=sin(t.a),c=cos(q.a),d=sin(q.a)
 const u=abs(a*c+b*d),v=abs(a*d-b*c)
 const l=t.bus?5.39:2.56,w=t.bus?1.31:1.04,h=q.bus?5.39:2.56,r=q.bus?1.31:1.04
 return abs(x*a+z*b)<l+h*u+r*v&&abs(z*a-x*b)<w+h*v+r*u&&
        abs(x*c+z*d)<h+l*u+w*v&&abs(z*c-x*d)<r+l*v+w*u
}
// Brake only for a leader in the same direction, never for the car below a flyover.
function brake26(t,q){
 if(!(q.bus||t.bus)||abs(q.y-t.y)>2.45||cos(t.a-q.a)<.81)return false
 const x=q.x-t.x,z=q.z-t.z,a=cos(t.a),b=sin(t.a),s=x*a+z*b
 if(s<=.005||s>26||abs(z*a-x*b)>(q.bus&&t.bus?2.61:2.34))return false
 const free=s-(q.bus?5.4:2.6)-(t.bus?5.4:2.6)-1.55
 t.rate26=min(t.rate26,clamp(free/9,0,1))
 return t.rate26===0
}
function planTraffic26(){
 if(simTime===lastFlow26&&focusCar===focusFlow26)return
 prepareLines25()
 const dt=simTime-lastFlow26,step=dt>0&&dt<=.6?dt:0
 lastFlow26=simTime;focusFlow26=focusCar
 busesNow26.length=0
 function advance(t){
  if(dt<0||dt>.6)t.delay26=0
  const lag=t.delay26||0,prev=t.elapsed
  if(!busPose25(t,simTime-lag))return
  t.rate26=1
  if(step&&!t.stopped&&prev!=null&&t.elapsed>=prev){
   nearby26(leaders26,t,brake26)
   if(t.rate26<1){
    t.delay26=lag+step*(1-t.rate26)
    busPose25(t,simTime-t.delay26)
   }
  }
  busesNow26.push(t)
 }
 if(focusCar?.bus)advance(focusCar)
 for(const t of liveFleet25)if(t!==focusCar)advance(t)
 leaders26.clear()
 for(const t of busesNow26)reserve26(leaders26,t)
 // Car length and bus length differ. Correct travelled distance on the
 // actual route so the same deceleration is visible from the chase camera.
 if(step)for(const t of traffic){
  if(t.walk||!t.near26||simTime-t.near26>.65)continue
  t.rate26=1
  nearby26(leaders26,t,brake26)
  if(t.rate26<1){
   const delta=step*(t.actual??t.speed)*(1-t.rate26)
   t.start-=t.sign*delta
   t.actual=(t.actual??t.speed)*t.rate26
  }
 }
}
function beginTraffic26(){
 planTraffic26()
 accepted26.clear()
 if(lastDraw26===simTime){leaders26.clear();for(const t of busesNow26)reserve26(leaders26,t)}
 lastDraw26=simTime
 if(focusCar&&!focusCar.bus&&!focusCar.train)reserve26(accepted26,focusCar)
 for(const t of busesNow26){
  // At a crossing or simultaneous spawn, defer the conflicting mesh and
  // hit target together. Do not teleport it into a neighbouring lane.
  t.yield26=nearby26(accepted26,t,intersects26)
  if(!t.yield26)reserve26(accepted26,t)
 }
}
function joinTraffic26(t){
 if(t===focusCar||!nearby26(accepted26,t,intersects26)){
  t.near26=simTime||Number.EPSILON
  if(t!==focusCar)reserve26(accepted26,t)
  if(t.path)reserve26(leaders26,t)
  return true
 }
 return false
}
function buses25(){
 for(const t of busesNow26){
  if(t.yield26||!showObject(t.x,t.z,7))continue
  carMesh(t)
  registerVehicle25(t,5,1.69)
 }
}
