const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(__dirname+'/../dist/maps/iksan.js','utf8')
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
eval(engine.slice(0,end)+`
 resize();buildCity14();bindRides25()
 assert.equal(registry25.length,224)
 assert.equal(liveFleet25.some(v=>!v.r||!v.r.length),false)
 assert.equal(byNumber25.size,158)
 assert.equal(gap25,1500)
 assert.equal(Object.keys(timetable25.sheets).length,213)
 assert.equal(registry25.filter(r=>timetable25.sheets[r.no.replace(/D$/,'')]).length,213)
 assert.equal(registry25.reduce((n,r)=>n+r.stops.length,0),11855)
 for(const [no,parts] of byNumber25){
  const baseline=parts.map(p=>p.phase)
  assert(startLine25(no))
  assert.equal(focusCar.routeNo25,no)
  assert(Number.isFinite(eye.x+eye.y+eye.z+eye.a))
  assert.deepEqual(baseline,parts.map(p=>p.phase))
  exitMode()
 }
 assert.equal(startLine25('invalid'),false)
 assert.equal(traffic.filter(t=>t.bus).length,0)
 console.log('fleet',liveFleet25.length)
 let maxStep=0
 for(const r of lines25){
  assert.equal(r.d.length,r.width.length+1)
  assert.equal(r.d.length*2,r.a.length)
  assert.equal(r.roads.length,r.width.length)
 }
 // Route 31 now reuses two vehicles on longer runs. Check the complete
 // source timetable on the source route, then every actual dispatch on
 // its own clock, including replacements and both terminal approaches.
 const active=[...byNumber25.values()].flat()
 assert.deepEqual(lines25.flatMap(r=>r.pool.filter(t=>t.r!==r).map(t=>[r.no,t.id])),[['31',85078],['31',85079]])
 for(const r of active)for(const t of r.pool)assert(t.r===r&&liveFleet25.includes(t))
 for(const r of new Set([...lines25,...active])){
  const pool=r.pool.map(t=>t.r===r?t:{...t,r,path:{...t.path}})
  for(const t of pool){
   const phase=t.seq*gap25+r.phase
   assert(busPose25(t,1-phase))
   assert([t.x,t.y,t.z,t.a].every(Number.isFinite))
  }
  for(const leg of r.clock){
   const t=pool[0]
   assert(busPose25(t,leg.arrive+1-r.phase))
   assert(t.stopped&&t.next===leg.next)
   assert(Math.abs(t.s-leg.to)<.001)
   assert([t.x,t.y,t.z,t.a].every(Number.isFinite))
  }
 }
 cam.e=0;limit();assert.equal(cam.e,.065)
 nodes.low25.onclick();limit();assert.equal(cam.e,.64)
 assert(startLine25('109'));assert.equal(mode,'ride')
 assert.equal(focusCar.routeNo25,'109')
 assert(eye&&Number.isFinite(eye.x))
 buf=new Float32Array(27*62000)
 for(let i=0;i<12;i++){
  tick(.05);prepareCamera();moving()
  assert(eye&&Number.isFinite(eye.x+eye.y+eye.z+eye.a))
  assert(ptr>0)
 }
 console.log('bus',nodes.hud.textContent,ptr)
 exitMode();assert.equal(mode,'')
 const v=byNumber25.get('111')[0].pool[0]
 assert(startLine25('111'));const bus=focusCar
 exitMode();cam.x=bus.x;cam.z=bus.z;cam.k=6;cam.e=.9;limit();prepareCamera();moving()
 const hit=carHits.find(t=>t.t===bus);assert(hit)
 const x=(hit.a+hit.c)*.5,y=(hit.b+hit.d)*.5
 hoverPt25=[x,y];showHint25()
 assert(!nodes.rideHint25.hidden)
 assert.equal(nearVehicle25(x,y).t,bus)
 assert(trackAt(x,y));assert.equal(focusCar,bus)
 exitMode()
 const car=traffic.find(t=>!t.walk&&t.path.len>100)
 placeCar(car);enterMode('ride',car);tick(.01);assert(Number.isFinite(eye.a))
 exitMode()
 let train
 trainPoses25(simTime,(id,n,x,y,z,a,label,service)=>train??={train:id,n,x,y,z,a,label,track:service.track})
 assert(train);enterMode('ride',train);tick(.01);assert(eye&&Number.isFinite(eye.a))
 exitMode()
 console.log('PASS bus, car and train, HUD, low view, station dwell, 1500s service',cpu?'CPU':'GPU')
})()`)
