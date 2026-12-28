#!/usr/bin/env node
// node tests/poly32.cjs dist/maps/iksan.js [--cpu]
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
 resize();buildCity14();indexStops29()
 const p=stopIndex29.get('ISB308000767')
 assert.equal(p.title,'폴리텍대학')
 assert.deepEqual(p.visits.map(v=>v.no).sort(),['2400','67','67-1','67-4'])
 assert.deepEqual([p.u,p.v],[617.92,1253.83])
 assert.equal(gap25,1500)
 const road=paintedRoads52.find(r=>r.id===1047)
 assert.equal(road.w,10.8)
 const axis=Math.atan2(1133.63-1278.81,712.28-606.02)
 let count=0,frames=0,least=100,minY=100,most=0,gap=100,bend=0
 for(const v of p.visits){
  const {r,s}=v,raw=registry25.find(item=>item.id===r.id)
  assert.equal(v.prev[2],'ISB308000732')
  assert.equal(v.next[2],'ISB308000814')
  assert.equal(v.checkSide,false)
  assert.equal(r.clock.length,r.stops.length-1)
  for(const [i,[d,title,id,seq]] of r.stops.entries()){
   assert.deepEqual(raw.stops[seq-1],[id,title])
   if(i)assert(r.stops[i-1][0]<d&&r.stops[i-1][3]+1===seq)
  }
  const [x,z,id]=linePoint25(r,s)
  assert.equal(id,1047)
  assert(abs(hypot(x-p.x,z-p.z)-3.2)<.002)
  assert(abs(p.a-axis)<.00001)
  let last=null
  for(let d=s-19;d<s+178;d+=.5){
   const [X,Z,id]=linePoint25(r,d),a=linePoint25(r,d-4.7),b=linePoint25(r,d+4.7)
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),t={}
   assert.equal(id,1047)
   bend=max(bend,abs(angle-axis))
   placeBusFloor26(t,r,d,X,Z,id)
   minY=min(minY,t.y-altitude(X,Z))
   if(last)most=max(most,hypot(X-last.x,Z-last.z,t.y-last.y))
   last={x:X,z:Z,y:t.y}
   for(const u of [-5.16,-2.58,0,2.58,5.16])for(const w of [-1.25,0,1.25]){
    const x=X+u*cos(angle)-w*sin(angle),z=Z+u*sin(angle)+w*cos(angle)
    let delta=Infinity
    for(let j=2;j<road.a.length;j+=2){
     const a=road.a[j-2],b=road.a[j-1],dx=road.a[j]-a,dz=road.a[j+1]-b
     const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
     delta=min(delta,hypot(x-a-dx*t,z-b-dz*t))
    }
    least=min(least,road.w/2-delta);gap=min(gap,hypot(x-p.x,z-p.z))
    assert(!hitsLot(x,z,.025))
    count++
   }
  }
  const t={...r.pool[0],playback25:true,path:{},delay26:0}
  const index=r.clock.indexOf(v.leg)
  const before=r.clock[index-1],after=v.leg
  assert(abs(before.arrive+8-after.depart)<1e-6)
  mode='ride';focusCar=t;eye={a:0,e:.187,zoom:1};rideDist=21;vehicleLook=0
  for(let k=-13*10;k<=26*10;k++){
   simTime=after.depart+k/10-r.phase
   assert(followVehicle25(t,k===-130?0:.1))
   if(k>=-79&&k<0)assert(t.stopped&&abs(t.s-v.s)<.001)
   assert(t.y>=altitude(t.x,t.z))
   prepareCamera();busesNow26.length=0;busesNow26.push(t);ptr=0;buses25()
   assert(ptr>0&&ptr<=buf.length)
   const [u,w]=project(t.x,t.y+1.65,t.z)
   assert(u>0&&u<width&&w>0&&w<heightPx)
   frames++
  }
 }
 console.log({cpu,count,frames,least,minY,most,gap,bend})
 assert(least>.32&&minY>0&&most<.54&&gap>1.75&&bend<.1)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
