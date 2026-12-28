#!/usr/bin/env node
'use strict'
// node tests/sokride25.cjs [candidate.js] [--cpu]
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.argv.slice(2).find(s=>!s.startsWith('--'))||require('node:path').join(__dirname,'../dist/maps/sokcho.js')
const source=fs.readFileSync(file,'utf8'),end=source.lastIndexOf('})();')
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
    classList:{toggle:noop,add:noop,remove:noop,contains:()=>false},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!process.argv.includes('--cpu')?{}:null,
    remove:noop,after:noop,children:[],append(n){this.children.push(n)},get childElementCount(){return this.children.length},blur:noop,replaceChildren(){this.children=[]},setPointerCapture:noop,showModal(){this.open=true},close(){this.open=false},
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

function verifySokcho(){
 resize()
 city()
 buf=new Float32Array(27*62000);ptr=0
 assert.ok(traffic.length>0&&!traffic.some(t=>t.bus))
 bindRides25()
 assert.ok(byNumber25.size>0&&liveFleet25.length>0)
 const refs=new Map(registry25.map(r=>[r.id,r]))
 const numbers=new Set(timetable25.services.map(s=>s.no))
 assert.equal(gap25,1500)
 assert.equal(numbers.size,23)
 assert.equal(byNumber25.size,numbers.size)
 const originalRoadIDs=routes.map(r=>r.id)
 const phases=lines25.map(r=>r.phase)
 for(const row of registry25){
  const list=boarding25(row,byNumber25.get(row.no))
  assert.ok(list.length,row.id)
  for(const {p,j} of list)assert.ok(p.stops.every((s,i)=>s[2]===row.stops[j+i][0]))
 }
 for(const [no,lines] of byNumber25){
  assert.ok(numbers.has(no))
  const ids=[...new Set(lines.map(r=>r.id))]
  const offsets=ids.map(id=>lines.find(r=>r.id===id).phase)
  for(let i=1;i<offsets.length;i++)assert.ok(Math.abs(offsets[i-1]-offsets[i]-1500)<1e-6)
  for(const r of lines)assert.equal(r.interval25,1500*ids.length)
  for(const r of lines){
   assert.equal(r.no,refs.get(r.id).no)
   assert.equal(r.a.length,r.lane.length)
   assert.equal(r.roads.length,r.width.length)
   assert.equal(r.d.length,r.roads.length+1)
   assert.ok(r.clock.length>0&&r.duration>0&&r.length>0)
   assert.ok(r.pool.length>0)
   assert.ok(r.lane.every(Number.isFinite))
   for(const [,name,,n] of r.stops)assert.equal(name,refs.get(r.id).stops[n-1][1])
   const t=r.pool[0]
   for(const leg of r.clock){
    assert.ok(busPose25(t,leg.arrive+4-r.phase))
    assert.equal(t.stopped,true);assert.equal(t.next,leg.next)
    assert.ok(Math.abs(leg.to-t.s)<0.001)
   }
   for(const phase of [0,.23,.49,.91,.999]){
    assert.ok(busPose25(t,r.duration*phase-r.phase))
    assert.ok([t.x,t.z,t.y,t.a,t.s].every(Number.isFinite))
    assert.equal(t.routeNo25,no)
   }
  }
  const mesh=fleet25.led(no,true)
  assert.ok(mesh?.length>0&&mesh.every(Number.isFinite),no)
 }
 assert.notDeepEqual(fleet25.led('마을1-1',true),fleet25.led('1-1',true))
 $('openBus25').onclick()
 assert.ok($('busDialog25').open)
 assert.equal($('lineRows25').childElementCount,numbers.size)
 const testNo=byNumber25.has('7-1')?'7-1':byNumber25.keys().next().value
 $('lineQ25').value=testNo+'번';listLines25()
 const article=$('lineRows25').children[0]
 article.children[0].children[0].onclick()
 assert.ok(article.children[1].childElementCount>0)
 article.children[0].children[1].onclick()
 assert.equal(focusCar.routeNo25,testNo)
 assert.equal(mode,'ride')
 assert.ok(!$('busDialog25').open)
 tick(.25);limit();prepareCamera()
 assert.ok([eye.x,eye.y,eye.z,eye.a].every(Number.isFinite))
 eyeZoom(30);assert.equal(rideDist,10)
 look(0,300);assert.equal(eye.e,.015)
 moving()
 assert.ok(buf.subarray(0,ptr).every(Number.isFinite))
 exitMode()
 for(const no of byNumber25.keys()){
  assert.ok(startLine25(no))
  assert.equal(focusCar.routeNo25,no)
  const t=focusCar
  assert.ok(fleet25.led(no,t.blue25))
  tick(.03);prepareCamera();moving()
  assert.ok(buf.subarray(0,ptr).every(Number.isFinite))
  assert.ok(ptr>27*1200)
  const pred=t.r.duration-t.elapsed+.001
  const keep=simTime
  simTime+=pred
  assert.equal(followVehicle25(t,.01),false)
  simTime=keep
  tick(.05)
  assert.ok([eye.x,eye.y,eye.z,eye.a].every(Number.isFinite))
  exitMode()
 }
 assert.deepEqual(routes.map(r=>r.id),originalRoadIDs)
 assert.deepEqual(lines25.map(r=>r.phase),phases)
 cam.e=1;$('low25').onclick();limit();assert.equal(cam.e,.105)
 cam.e=-1;limit();assert.equal(cam.e,.065)
 let car=traffic.find(t=>!t.walk)
 placeCar(car)
 cam.x=car.x;cam.z=car.z;cam.e=.5;cam.k=8;cam.lift=0;overview=false
 limit();prepareCamera()
 hits.length=0;carHits.length=0
 registerVehicle25(car,2.17,.89)
 const {a,b,c,d}=carHits[0],e={pointerId:3,button:0,pointerType:'mouse',clientX:(a+c)/2,clientY:(b+d)/2}
 overlay.onpointermove(e)
 assert.equal($('rideHint25').textContent,'승용차 따라가기')
 overlay.onpointerdown(e);overlay.onpointerup(e)
 assert.equal(focusCar,car)
 tick(.03)
 assert.ok([eye.x,eye.y,eye.z,eye.a].every(Number.isFinite))
 exitMode()
 console.log(JSON.stringify({gpu:!!gl,cityServices:numbers.size,stationVariants:registry25.length,activeNumbers:byNumber25.size,connectedRuns:lines25.length,traffic:traffic.length,simulatedFleet:liveFleet25.length}))
}
try{eval(source.slice(0,end)+'\n('+verifySokcho.toString()+')()\n})();')}
catch(e){console.error(e.stack.slice(0,900));process.exitCode=1}
