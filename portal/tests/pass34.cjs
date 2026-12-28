#!/usr/bin/env node
// node tests/pass34.cjs dist/maps/iksan.js [--cpu]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
const end=engine.lastIndexOf('})();')
const noop = ()=>{}
const ctx = new Proxy({
  measureText:t=>({width:String(t).length*12}),
  createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  getImageData:()=>({data:new Uint8Array(64)})
}, {get:(obj,key)=>obj[key] || noop})
function element(){
  return {
    dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!cpu?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
function verify(){
 resize();buildCity14();prepareLines25();indexStops29()
 const t=rockCar34,h=t.auto34
 assert.equal(traffic.filter(v=>v.rock34).length,1)
 assert.equal(traffic.filter(v=>v.id===340034).length,1)
 assert.equal(t.id,340034)
 assert.equal(t.path,mainRoad);assert(!t.walk&&!t.bus&&!t.manual34)
 assert.equal(t.sign,1);assert.equal(t.path.w,19.8)
 const fastest=max(...h.peers.map(q=>q.speed))
 assert(t.speed>fastest)
 if(typeof carColor34==='function')assert.equal(t.col,carColor34(340034,0,0,cars[0]))
 assert.equal(t.shift,4.92)
 const left=h.peers.find(q=>q.id===45)
 assert(left&&left.shift===4.92)
 const savedStart=left.start
 assert(savedStart-t.s>36&&savedStart-t.s<49)
 let passes=0,returns=0,blocked=0,clashes=0,lot=0,wrap=0,stopped=0,light=0,speed=0,oldTarget=h.to
 let gapLow=1e9,gapHigh=-1e9,maxStep=0,last=t.s,prevX=t.x,prevZ=t.z,prevShift=t.shift,span=0
 let maxOffset=0,minOffset=1e3,firstInside,firstBack,leadAtStart,leadAtEnd
 // Follow the real moving entity, including pick geometry and camera.
 placeCar(t);cam.x=t.x;cam.z=t.z;cam.k=6;cam.e=.9;limit();prepareCamera()
 moving()
 const hit=carHits.find(q=>q.t===t);assert(hit)
 const px=(hit.a+hit.c)*.5,py=(hit.b+hit.d)*.5
 assert.equal(nearVehicle25(px,py).t,t)
 assert(trackAt(px,py));assert.equal(focusCar,t)
 for(let i=0;i<2400;i++){
  if(i<82){
   tick(.1);prepareCamera()
   if(i%8===0){moving();assert(ptr>0);assert(!t.blocked)
    const [sx,sy]=project(t.x,t.y+.65,t.z)
    assert(sx>0&&sx<width&&sy>0&&sy<heightPx)}
   assert.equal(focusCar,t);assert(eye&&Number.isFinite(eye.y+eye.a))
  }else{
   if(i===82)exitMode()
   simTime+=.1;cityFlow(.1)
   if(i%10===0)planTraffic26()
  }
  const old=[t.x,t.z,t.a,t.s,t.shift,t.actual]
  placeCar(t,true);placeCar(t)
  assert.deepEqual([t.x,t.z,t.a,t.s,t.shift,t.actual],old)
  if(h.to!==oldTarget){
   if(h.to===1.62)passes++;else returns++
   oldTarget=h.to
  }
  if(t.shift===1.62&&firstInside===undefined)firstInside=simTime
  if(firstInside&&t.shift===4.92&&firstBack===undefined)firstBack=simTime
  const [s,d]=nearestAlong(t.path,t.x,t.z),[x,z,a]=along(t.path,s)
  assert((t.z-z)*cos(a)-(t.x-x)*sin(a)>1.2)
  maxOffset=max(maxOffset,d);minOffset=min(minOffset,d)
  if(vehicleClips(t.x,t.z,t.a,false,false)||onRamp(t.x,t.z)||t.blocked)blocked++
  if(hitsLot(t.x,t.z,1.14))lot++
  assert(t.shift>=1.62-1e-7&&t.shift<=4.92+1e-7)
  assert(abs(t.shift-prevShift)<.4)
  if(t.s<last-.001)wrap++
  else maxStep=max(maxStep,hypot(t.x-prevX,t.z-prevZ))
  for(const q of h.peers){
   placeCar(q,true)
   if(intersects26(t,q)){if(clashes<3)console.log('contact',i,t.s,q.id,q.s);clashes++}
   if(q===left&&i<80){
    const lead=t.s-q.s
    if(!i)leadAtStart=lead
    if(i===79)leadAtEnd=lead
    gapLow=min(gapLow,lead);gapHigh=max(gapHigh,lead)
    if(abs(lead)<6)assert(t.shift<2)
   }
  }
  if(t.actual<.25){
   stopped++
   for(const [s,bus,r,b,sign] of roadRules.get(t.path))if(!bus&&sign===1&&s>t.s&&s-t.s<50&&signalState(r,b)<=1)light++
  }
  speed+=t.actual;span++
  last=t.s;prevX=t.x;prevZ=t.z;prevShift=t.shift
 }
 assert([...carQueues.values()].every(row=>!row.includes(t)))
 const stats={cpu,firstInside,firstBack,leadAtStart,leadAtEnd,passes,returns,clashes,lot,blocked,stopped,light,wrap,
  avg:speed/span,fastest,maxStep,maxOffset,minOffset,samples:span}
 console.log(stats)
 assert(firstInside<2&&firstBack<8&&leadAtStart< -35&&leadAtEnd>15)
 assert(passes>=3&&returns>=3&&abs(passes-returns)<=1)
 assert.equal(clashes+blocked+lot,0)
 assert(speed/span>fastest&&light>0&&wrap>=1&&maxStep<3)
 assert(minOffset>1.2&&maxOffset<8.7)
 // Manual steering owns the pose and speed. Neither queue building,
 // signal evaluation, nearby bus planning nor repeated placement may move it.
 const freeze=[t.s,t.shift,t.start,h.s,h.speed,h.shift,h.u,h.to]
 t.manual34=true
 Object.assign(t,{x:103,z:-181,y:12.5,a:-.655,actual:4.25})
 for(let i=0;i<18;i++){
  simTime+=.1;cityFlow(.1);planTraffic26();placeCar(t);placeCar(t,true)
  assert.deepEqual([t.x,t.z,t.y,t.a,t.actual],[103,-181,12.5,-.655,4.25])
  assert.deepEqual([t.s,t.shift,t.start,h.s,h.speed,h.shift,h.u,h.to],freeze)
 }
 t.manual34=false;placeCar(t)
 assert.deepEqual([t.x,t.z,t.s,t.shift],[prevX,prevZ,last,prevShift])
 assert.equal(t.actual,h.speed)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,980));process.exitCode=1}
