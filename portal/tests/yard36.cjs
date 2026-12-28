#!/usr/bin/env node
// node tests/yard36.cjs dist/maps/iksan.js 2 [--cpu]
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
 const slabs=[],original=coachYard27
 coachYard27=e=>{
  const save=quad
  quad=(a,b,c,d,color,...rest)=>{
   if(color===swatch('72797b')||color===swatch('666e73'))slabs.push([a,b,c],[c,d,a])
   return save(a,b,c,d,color,...rest)
  }
  const fleet=original(e)
  quad=save
  return fleet
 }
 resize();buildCity14()
 const {e,slabs:aprons,fleet}=yard36
 assert.equal(aprons.length,2)
 assert.equal(slabs.length,2*(2+2*(54+40)))
 let n=0
 for(const [a,b,c]of slabs)for(const weights of [[.1,.75,.15],[.6,.1,.3],[.05,.08,.87],[.4,.4,.2]]){
  const [x,y,z]=a.map((v,k)=>v*weights[0]+b[k]*weights[1]+c[k]*weights[2])
  const g=altitude(x,z),h=walkHeight(x,z,g)
  assert(abs(h-max(g,y))<1e-6,JSON.stringify([x,z,h,g,y]))
  n++
 }
 for(const bus of fleet){
  const [x,,z]=terminalAt26(e,bus.u,bus.d,0)
  assert(yardBlocked36(x,z,x,z))
 }
 for(const [d,expected] of [[11.9,11.342],[18.7,11.342],[29,7.505]]){
  const [x,,z]=terminalAt26(e,0,d,0)
  const h=walkHeight(x,z,altitude(x,z))
  if(reliefFactor22===2)assert(abs(h-expected)<.002)
 }
 for(const key of ['coach-platform','coach-parking']){
  location.hash='#'+key;openingView();tick(0)
  assert.equal(mode,'walk')
  const {x,z,y}=eye
  assert(!hitsLot(x,z,.3)&&!yardBlocked36(x,z,x,z),key)
  assert(abs(walkHeight(x,z,0)+1.75-y)<.0001)
  const bus=fleet.find(b=>b.parking===(key==='coach-parking'))
  const [X,,Z]=terminalAt26(e,bus.u,bus.d,0)
  eye.a=Math.atan2(X-x,z-Z)
  held.add('KeyW')
  for(let t=0;t<320;t++){
   tick(1/30)
   assert(!yardBlocked36(eye.x,eye.z,eye.x,eye.z))
   assert(abs(eye.y-1.75-walkHeight(eye.x,eye.z,0))<.0001)
  }
  held.clear()
  assert(hypot(eye.x-x,eye.z-z)>1)
  assert(hypot(eye.x-X,eye.z-Z)>1.56)
  exitMode()
 }
 console.log('PASS',reliefFactor22,n,'surface tests, 9 coach bodies and 2 walk starts',cpu)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
