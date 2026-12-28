#!/usr/bin/env node
// node tests/flow26.cjs dist/maps/{iksan,sokcho}.js [--cpu]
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
const sokcho=process.argv[2].includes('sokcho.js')
function verify(){
 resize();if(typeof buildCity14==='function')buildCity14();else city()
 prepareLines25()
 assert.equal(gap25,1500)
 // Merged lines replace several raw fragments with one timed journey.
 // Count each active journey once, even when it needs several buses.
 const routes=sokcho?lines25:[...byNumber25.values()].flat()
 if(!sokcho){
  assert.equal(routes.length,265)
  assert.deepEqual(new Set(routes.flatMap(r=>r.pool)),new Set(liveFleet25))
 }
 const trips=routes.map(r=>[r.duration,r.interval25||gap25,r.phase])
 const balance=trips.reduce((n,[d,g])=>n+d/g,0)
 const snapshot=simTime=>liveFleet25.filter(t=>busPose25(t,simTime)).length
 let sum=0,low=Infinity,high=0
 for(let time=0;time<45000;time+=29){
  const count=snapshot(time)
  sum+=count;low=Math.min(low,count);high=Math.max(high,count)
 }
 const observed=sum/Math.ceil(45000/29)
 assert(Math.abs(observed-balance)<balance*.02)
 const stats={city:sokcho?'sokcho':'iksan',previousAverage:balance*5,expected:balance,sampled:observed,low,high,activeAtStart:snapshot(0)}
 // Test same-deck crossings and nose-to-tail braking, not only cursor hits.
 const obj=(x,z,a,bus=false,y=0)=>({x,z,a,bus,y,rate26:1})
 const car=obj(0,0,0),bus=obj(8,0,0,true),truck=obj(11,0,0,true)
 assert(!intersects26(car,bus))
 brake26(car,bus);assert.equal(car.rate26,0)
 brake26(bus,truck);assert.equal(bus.rate26,0)
 assert(intersects26(bus,truck))
 assert(intersects26(bus,obj(5,1,Math.PI/2)))
 assert(!intersects26(bus,obj(5,1,Math.PI/2,false,7)))
 assert(!intersects26(bus,obj(8,3,0,true)))
 assert(!intersects26(bus,obj(8,-3,Math.PI)))
 for(const s of [-28,0,28]){
  const grid=new Map()
  reserve26(grid,obj(s-1,s-1,0,true))
  assert(nearby26(grid,obj(s+1,s+1,0,true),intersects26))
 }
 const counts={samples:0,brakes:0,yields:0,cars:0}
 // End-to-end visible pool, varying the district, simulation time and camera.
 const times=sokcho?[0,57,940,1803]:[0,164,195,204,285,1234]
 const numbers=sokcho?['7']:['2-4','16-1']
 for(const no of numbers){
  simTime=0;assert(startLine25(no))
  const selected=focusCar
  for(const start of times){
   simTime=start;lastFlow26=-Infinity
   for(let step=0;step<8;step++){
    simTime+=.1;cityFlow(.1);planTraffic26()
    if(!busesNow26.includes(selected))continue
    beginTraffic26()
    assert(!selected.yield26)
    const seen=busesNow26.filter(t=>!t.yield26)
    counts.yields+=busesNow26.length-seen.length
    counts.brakes+=busesNow26.filter(t=>t.rate26<1).length
    for(const t of traffic){
     if(t.walk)continue
     placeCar(t,true)
     if(t.blocked||Math.abs(t.x-selected.x)>180||Math.abs(t.z-selected.z)>180)continue
     if(joinTraffic26(t)){seen.push(t);counts.cars++}
    }
    // Brute-force check independent of the reservation grid.
    for(let j=0;j<seen.length;j++){
     const t=seen[j]
     assert(Number.isFinite(t.x+t.y+t.z+t.a))
     for(let k=0;k<j;k++)assert(!intersects26(t,seen[k]),'overlap '+t.id+'/'+seen[k].id)
    }
    counts.samples+=seen.length
   }
  }
  exitMode()
 }
 assert(counts.cars>0&&counts.samples>0)
 if(!sokcho){
  simTime=0;location.hash='#pyeonghwa-bridge';openingView()
  assert.equal(focusCar.routeNo25,'2-4')
  assert.equal(focusCar.elapsed,190)
  let checks=0
  for(let j=0;j<350;j++){
   tick(.1);prepareCamera();beginTraffic26()
   assert(focusCar&&!focusCar.yield26)
   const t=focusCar,h=busFloor26(t.x,t.z,t.path.id)
   assert(Number.isFinite(eye.x+eye.y+eye.z+eye.a))
   if(h!==null){checks++;assert(Math.abs(h+.034-t.y)<.0001)}
  }
  assert(checks>=30)
  counts.bridge=checks
  exitMode()
 }
 console.log(JSON.stringify({...stats,...counts}))
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,640));process.exitCode=1}
