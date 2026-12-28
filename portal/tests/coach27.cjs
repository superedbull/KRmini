#!/usr/bin/env node
// node tests/coach27.cjs dist/maps/iksan.js 2 [--cpu]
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
 const b=D.buildings[13947],face=Array.from({length:b[13]},(_,k)=>[b[8][2*k],0,b[8][2*k+1]])
 const e=sectionOf(face,3),fleet=[]
 const original=coachYard27
 coachYard27=wall=>fleet.push(...original(wall))
 resize();buildCity14()
 assert.equal(fleet.length,9)
 assert.equal(fleet.filter(b=>b.parking).length,5)
 assert.equal(+process.argv[3],reliefFactor22)
 for(const [i,bus] of fleet.entries()){
  const {u,d,y,parking}=bus
  assert.equal(parking,d>40)
  for(const other of fleet.slice(i+1))assert(abs(u-other.u)>3.1||abs(d-other.d)>12.2)
  for(let x=-1.5;x<=1.5;x+=.25)for(let z=-6;z<=6;z+=.25)
   assert(y>terminalGround26(e,u+x,d+z))
  for(const [x,z] of [...F.parking,...TREES]){
   const X=x-e.x,Z=z-e.z
   assert(abs(X*e.dx+Z*e.dz-u)>4||abs(X*e.dz-Z*e.dx-d)>9)
  }
  const points=[],save=tri
  tri=(a,b,c)=>points.push(a,b,c)
  expressCoach27(e,bus)
  tri=save
  assert(points.length>500)
  assert(points.every(p=>p[1]>=y-.001&&p[1]<=y+3.71))
  for(const s of [-1,1])for(const axle of [-3.57,3.48]){
   const [x,_,z]=terminalAt26(e,u+s*1.292,d+axle,y)
   assert(points.some(p=>hypot(p[0]-x,p[1]-y,p[2]-z)<.001))
  }
 }
 location.hash='#coach-yard'
 openingView()
 assert.equal(cam.x,-3745)
 assert.equal(cam.z,3431)
 console.log('PASS',reliefFactor22, fleet.length,'coaches, 36 wheel contacts',cpu)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
