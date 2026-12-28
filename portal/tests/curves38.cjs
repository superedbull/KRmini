#!/usr/bin/env node
// node tests/curves38.cjs dist/maps/iksan.js [--cpu]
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
// Match the final paint, the route guide after overrides and the normal
// vehicle sampler. No city rendering or lane-specific artificial clipping.
assert(survey38)
if(!traffic.length)trafficSetup()
const displayed=sinPaint74||paintedRoads52
for(const id of [1686,1484,1504,2207,2203,1488,1507]){
 const rows=displayed.filter(b=>b.id===id)
 assert.equal(rows.length,1)
 const [r]=rows
 assert.deepEqual(r.a,lanes38[id][3])
 assert.equal(r.w,lanes38[id][2])
 assert(!r.profile&&!r.trail&&!library16?.lines[id]&&!gunikEntryFilter79(id)&&!gunik79?.ids.has(id)&&!mwNorthFilter79(id)&&!railDeck78.ids.has(id))
}
function gap(a,x,z){
 let best=Infinity
 for(let i=2;i<a.length;i+=2){
  const X=a[i-2],Z=a[i-1],dx=a[i]-X,dz=a[i+1]-Z,k=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz),0,1)
  const u=x-X-dx*k,v=z-Z-dz*k
  best=min(best,u*u+v*v)
 }
 return sqrt(best)
}
const samples=[]
for(let j=0;j<=48;j++)for(const w of [-.98,0,.98])samples.push([-2.31+j*4.62/48,w,0])
for(let j=0;j<=6;j++)for(const w of [-1.11,1.11])samples.push([.73+.04*j,w,1])
const reports=[]
for(const [id,rid,shift]of [[623,2207,0],[247,1484,0],[265,1504,-1.35],[267,1507,-1.35]]){
 const path=routes[id],r=displayed.find(b=>b.id===rid)
 const fleet=traffic.filter(v=>v.path===path)
 assert(fleet.length&&fleet.every(v=>v.shift===shift))
 assert(!path.walk&&!path.closed.length&&path.a.every(a=>!isFinite(a.bound)))
 assert.equal(path.w,r.w)
 const n=Math.ceil(path.len/.05)
 let body=Infinity,mirror=Infinity,last,step=0,turn=0,hit=0,footprint=0,block=0,off=0,near=Infinity,spot
 for(let i=0;i<=n;i++){
  const s=i*path.len/n
  const [x,z,a,blocked]=along(path,s,shift,true),c=cos(a),v=sin(a)
  block+=+!!blocked
  hit+=+!!vehicleClips(x,z,a,false,false)
  if(last){
   step=max(step,hypot(x-last.x,z-last.z))
   turn=max(turn,abs(Math.atan2(sin(a-last.a),cos(a-last.a))))
  }
  last={x,z,a}
  for(const [longitudinal,w,m]of samples){
   const u=shift<0?-longitudinal:longitudinal
   const X=x+c*u-v*w,Z=z+v*u+c*w
   const d=r.w*.5-gap(r.a,X,Z)
   if(m)mirror=min(mirror,d);else body=min(body,d)
   if(d<near){near=d;spot=[s,u,w]}
   if(d<0)off++
   if(hitsLot(X,Z,.01))footprint++
  }
 }
 const row={id,rid,cars:fleet.length,count:(n+1)*samples.length,body,mirror,turn,step,hit,footprint,block,off,spot}
 reports.push(row)
 console.log(row)
}
for(const a of reports){
 assert.equal(a.off+a.hit+a.footprint+a.block,0)
 assert(a.turn<.016&&a.step<.065&&a.body>0&&a.mirror>0)
}
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
