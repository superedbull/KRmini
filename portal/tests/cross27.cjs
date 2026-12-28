#!/usr/bin/env node
// node tests/cross27.cjs dist/maps/{iksan,sokcho}.js [--cpu]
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
 const t={id:11,x:0,z:0,a:0,y:0,actual:9,rate26:1}
 const q={id:5,x:12,z:-9,a:Math.PI/2,y:0,bus:true,speed27:9,rate26:1}
 brake26(t,q);assert(t.rate26<1)
 brake26(q,t);assert.equal(q.rate26,1)
 for(const other of [{...q,y:12},{...q,z:8},{...q,stopped:true},{...q,a:Math.PI}]){
  t.rate26=1;brake26(t,other);assert.equal(t.rate26,1)
 }
 if(sokcho)return
 const target=lines25.filter(r=>r.terminal27)
 assert.deepEqual(target.map(r=>r.no).sort(),['10','13','17','20','20-2','77'])
 const ref=lines25.find(r=>r.no==='2'&&r.stops.at(-1)[2]==='ISB308000893')
 for(const r of target){
  location.hash='#terminal-in-'+r.no
  openingView()
  assert.equal(focusCar.routeNo25,r.no)
  assert(Math.abs(focusCar.s-r.terminal27)<.05)
  exitMode()
  const raw=registry25.find(x=>x.id===r.id)
  for(const [d,name,id,n] of r.stops)assert.deepEqual(raw.stops[n-1],[id,name])
  assert.equal(r.stops.at(-1)[3],raw.stops.length)
  assert(Math.abs(r.length-r.stops.at(-1)[0])<.03)
  for(let s=0;s<=1164;s++){
   const a=linePoint25(r,r.terminal27+s),b=linePoint25(ref,ref.stops.at(-2)[0]+s)
   assert.equal(a[2],b[2]);assert(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)
  }
  const car=r.pool[0]
  assert(busPose25(car,r.duration-3-r.phase)&&car.stopped)
  assert.equal(car.next,'시외 · 고속버스터미널')
 }
 console.log('Inbound terminal runs',target.length)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,640));process.exitCode=1}
