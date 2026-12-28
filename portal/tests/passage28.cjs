#!/usr/bin/env node
// node tests/passage28.cjs dist/maps/iksan.js [--cpu]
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
nodes.relief22={...element(),dataset:{defaultFactor:process.argv[3]||'2'}}
function verify(){
 resize();buildCity14();prepareLines25()
 const runs=[...byNumber25.values()].flat(),linked=runs.filter(r=>r.link28)
 assert.equal(linked.length,24)
 assert.equal(new Set(linked.map(r=>r.no)).size,17)
 const joined = runs.flatMap(r=>r.link28?[r.link28.a,r.link28.b]:[r]).filter(r=>r.gunik32?.merge)
 assert.equal(joined.length,12)
 // The 33rd version combines feeder journeys either before (0306)
 // or after (0304) Songhak. A Bupyeong extension has no second feeder.
 function joined33(r){
  if(!r)return 0
  if(r.line33)return Number(!!r.line33.b)+joined33(r.line33.a)+joined33(r.line33.b)
  if(r.pal30)return joined33(r.pal30.core)
  if(r.song31)return joined33(r.song31.a)+joined33(r.song31.b)
  return 0
 }
 const feeders=runs.reduce((n,r)=>n+joined33(r),0)
 assert.equal(feeders,10)
 const links34=runs.filter(r=>r.line34&&r.line34.b)
 assert.equal(links34.length,8)
 const links35=runs.flatMap(r=>r.link28?[r.link28.a,r.link28.b]:[r]).filter(r=>r.line35&&r.line35.b)
 assert.equal(links35.length,2)
 // Songhak wraps both 106 journeys after the Busong merge. The 104
 // turnbacks each replace two parts, and 107-2 replaces three.
 const links36=runs.flatMap(r=>r.song31?[r.song31.a,r.song31.b]:[r]).filter(r=>r?.line36)
 assert.equal(links36.length,11)
 const merges36=links36.reduce((n,r)=>{
  const parts=lines25.filter(p=>p.id===r.id&&p.stops[0][3]>=r.stops[0][3]&&p.stops.at(-1)[3]<=r.stops.at(-1)[3])
  assert.equal(parts.length,r.no==='107-2'?3:2)
  assert.equal(parts[0].stops[0][3],r.stops[0][3])
  assert.equal(parts.at(-1).stops.at(-1)[3],r.stops.at(-1)[3])
  return n+parts.length-1
 },0)
 assert.equal(merges36,12)
 assert.equal(runs.length,lines25.length-linked.length-runs.filter(r=>r.song31?.b).length-joined.length-feeders-links34.length-links35.length-merges36)
 assert.equal(gap25,1500)
 assert.equal(new Set(liveFleet25.map(v=>v.id)).size,liveFleet25.length)
 assert.equal(liveFleet25.length,runs.reduce((n,r)=>n+r.pool.length,0))
 const manifest=[],seen=new Set()
 let samples=0,under=0,worst=0,grade=0,motionStep=0,misses=0,body=0
 for(const r of linked){
  const {start,stop,portal,exit,east,turnSouth,length,a,b,leg}=r.link28
  const raw=registry25.find(x=>x.id===r.id)
  assert(r.pool.every(v=>liveFleet25.includes(v)))
  assert(!liveFleet25.some(t=>t.r===a||t.r===b))
  assert.equal(r.pool.length,Math.ceil(r.duration/1500))
  for(const [j,[s,name,id,i]] of r.stops.entries()){
   assert.deepEqual(raw.stops[i-1],[id,name])
   if(j)assert(i===r.stops[j-1][3]+1&&s>r.stops[j-1][0])
  }
  assert.equal(r.clock.length,r.stops.length-1)
  for(const q of r.clock){
   const t=r.pool[0]
   assert(busPose25(t,q.arrive+1-r.phase))
   assert(t.stopped&&t.next===q.next&&abs(t.s-q.to)<.001)
  }
  assert.equal(a.stops.at(-1)[3]+1,b.stops[0][3])
  assert(abs(exit-portal-passageEnd)<.001)
  manifest.push([r.no,r.id,a.stops.at(-1)[3],a.stops.at(-1)[1],b.stops[0][1],+length.toFixed(3),a.stops.at(-1)[2],b.stops[0][2]])
  const key=east?'east':turnSouth?'south':'west'
  if(seen.has(key))continue
  seen.add(key)
  let prev
  for(let s=start-2;s<=stop+80;s+=.25){
   const p=linePoint25(r,s),t={}
   placeBusFloor26(t,r,s,...p)
   assert(Number.isFinite(p[0]+p[1]+t.y))
   if(prev){
    worst=max(worst,hypot(p[0]-prev.x,p[1]-prev.z))
    grade=max(grade,abs(t.y-prev.y))
   }
   prev={x:p[0],y:t.y,z:p[1]}
   if(s>=portal&&s<=exit){
    const [x,y,z]=crossAt(east?exit-s:s-portal).p(east?-5.81:5.81,.034)
    assert(hypot(p[0]-x,p[1]-z,t.y-y)<1e-6)
    under++
   }else{
    if(hitsLot(p[0],p[1],.1))misses++
    if(hitsLot(p[0],p[1],1.52))body++
   }
   samples++
  }
  location.hash='#passage-'+r.no+'_'+(east?'east':'west')
  simTime=0;openingView()
  assert.equal(focusCar.routeNo25,r.no)
  assert(abs(focusCar.s-start)<.01)
  const t=focusCar
  let old=null
  for(let j=0;j<=(leg.arrive-leg.depart+5)*10;j++){
   simTime=j/10
   assert(followVehicle25(t,j?.1:0))
   prepareCamera()
   const [x,y]=project(t.x,t.y+1.6,t.z)
   assert(x>=0&&x<=width&&y>=0&&y<=heightPx)
   if(old)motionStep=max(motionStep,hypot(eye.x-old.x,eye.y-old.y,eye.z-old.z))
   old={...eye}
   const s=t.s-eye.chaseDist26
   if(s>=portal&&s<=exit){
    const q=crossAt(east?exit-s:s-portal)
    assert(eye.y-q.y>1&&eye.y-q.y<4.55)
    assert(hypot(eye.x-q.x,eye.z-q.z)<6.1)
   }
  }
  exitMode()
 }
 console.log(JSON.stringify({cpu,reliefFactor22,samples,under,worst,grade,motionStep,misses,body}))
 assert(worst<.35&&grade<.09&&misses+body===0)
 assert(motionStep<2.5)
 assert.equal(seen.size,3)
 const path=require('node:path').join(__dirname,'../audit/passage28.json'),data=JSON.stringify(manifest,null,1)+'\n'
 if(process.argv.includes('--save'))fs.writeFileSync(path,data)
 else assert.equal(data,fs.readFileSync(path,'utf8'))
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
