#!/usr/bin/env node
// node tests/laneS27.cjs [dist/maps/sokcho.js] [--dense|--fine] [--cpu] [--footprints] [--v26]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
let engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/sokcho.js','utf8')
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
const location={hash:'',search:process.argv.includes("--footprints")?"?footprints=1":""}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
const raw=process.argv.includes('--footprints'),old=process.argv.includes('--v26')
const step=process.argv.includes('--fine')?.25:process.argv.includes('--dense')?1:11
function run(){
 resize();city();prepareLines25()
 const ids=[16399,16408,16412,16417,16463]
 const buildings=ids.map(i=>D.buildings[i])
 const sig=v=>require('node:crypto').createHash('sha256').update(JSON.stringify(v)).digest('hex')
 // Preserve original buildings, road chains and public stops in both views.
 const buildingHash=sig(buildings)
 const chainHash=sig(lines25.map(r=>[r.id,r.no,r.a,r.roads,r.width,r.stops]))
 assert.equal(buildingHash,'b83a70ca890c24ee6581fa17a73f1ebfc249c6d69f46716d20e050654434a2eb')
 assert.equal(chainHash,'50db26908e48e577d6ee3f19111c4004ccc16309f7934ede8597da406b496304')
 assert.equal(lines25.length,101)
 for(const i of ids){
  const b=D.buildings[i],hold=!raw&&(!old||i!==16463)
  assert.equal(roadReviewHolds.has(i),hold)
  assert(!retiredParts.has(i))
  assert.equal(overlapsBuilding(b[2],b[3],-999,0,.1,.1),old||raw)
 }
 const r=lines25.find(t=>t.id==='PTI16811'&&t.stops[0][3]===16)
 assert.deepEqual(r.stops.slice(-2).map(q=>q[1]),['청호동주민센터','동명항난전상가'])
 if(!old){
  const approach=fineRoads.find(q=>q.id===1812).a
  const exit=fineRoads.find(q=>q.id===2368).a
  assert.deepEqual(approach.slice(-2),exit.slice(0,2))
  let last=null,maxTravel=0,maxRoadDistance=0
  function separation(x,z,line){
   let best=Infinity
   for(let i=2;i<line.length;i+=2){
    const p=line[i-2],q=line[i-1],u=line[i]-p,v=line[i+1]-q
    const t=clamp(((x-p)*u+(z-q)*v)/(u*u+v*v),0,1)
    best=min(best,hypot(x-p-u*t,z-q-v*t))
   }
   return best
  }
  for(let s=r.d[59]-17.1;s<r.d[61]+15.1;s+=.05){
   const [x,z,id]=linePoint25(r,s)
   assert(id===1812||id===2368)
   const a=separation(x,z,approach),b=separation(x,z,exit)
   assert(a<=6.4||b<=4.5,'turn left the road')
   maxRoadDistance=max(maxRoadDistance,min(a,b))
   if(last)maxTravel=max(maxTravel,hypot(x-last[0],z-last[1]))
   last=[x,z]
  }
  assert(maxTravel<.09)
  console.log({maxTravel,maxRoadDistance})
 }
 const totals={samples:0,center:0,margin:0,oriented:0,lowCenter:0,atCheongho:0}
 for(const q of lines25){
  for(const s of q.d.slice(1,-1)){
   const [x,z]=linePoint25(q,s-.00001),[X,Z]=linePoint25(q,s+.00001)
   assert(hypot(x-X,z-Z)<.001)
  }
  for(let s=1;s<q.length;s+=step){
   const [x,z,id]=linePoint25(q,s),a=linePoint25(q,s-4.7),b=linePoint25(q,s+4.7)
   const dir=Math.atan2(b[1]-a[1],b[0]-a[0]),rise=deckLift(busDeck25(id,x,z),x,z)
   const hit=overlapsBuilding(x,z,altitude(x,z)+rise+.034,dir,5.14,1.24)
   totals.samples++
   if(hit){totals.oriented++;if(q===r&&s>2100&&s<2240)totals.atCheongho++}
   if(step<1)continue
   if(overlapsBuilding(x,z,-999,0,.1,.1)){
    totals.center++;if(rise<=1)totals.lowCenter++
   }
   for(let j=-3;j<=3;j++)if(overlapsBuilding(x+1.5*j*cos(dir),z+1.5*j*sin(dir),-999,0,1.49,1.49)){totals.margin++;break}
  }
 }
 if(step<1)for(const k of ['center','margin','lowCenter'])delete totals[k]
 console.log(JSON.stringify({raw,old,step,...totals}))
 if(step>=1)assert.equal(totals.samples,step===11?42038:461927)
 if(!raw&&!old){
  assert.equal(totals.oriented,0)
  if(step>=1){assert.equal(totals.lowCenter,0);assert(totals.margin<=(step===11?11:105))}
 }else assert(totals.atCheongho>0)
}
try{eval(engine.slice(0,end)+'\n('+run.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,570));process.exitCode=1}
