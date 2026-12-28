#!/usr/bin/env node
// node tests/visible28.cjs dist/maps/iksan.js [--cpu]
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
 resize();buildCity14();prepareLines25()
 location.hash='#pyeonghwa-crest'
 openingView()
 assert.equal(focusCar.routeNo25,'2-4')
 assert(abs(focusCar.elapsed-217)<.1)
 assert(focusCar.y-altitude(focusCar.x,focusCar.z)>10)
 exitMode()
 for(const [W,H] of [[1921,1024],[1280,720],[390,740]]){
 width=W;heightPx=H
 for(const no of ['2-4','16-1']){
 const r=byNumber25.get(no).find(r=>r.roads.includes(1965))
 const t={...r.pool[0],path:{},playback25:true,elapsed:undefined,delay26:0}
 eye={a:0,e:.224,zoom:1};rideDist=21;vehicleLook=0;mode='ride';focusCar=t
 let lost=0,on=0,first,last,diff=0
 for(let k=1800;k<=2700;k++){
  simTime=k/10-r.phase;assert(followVehicle25(t,k===1800?0:.1))
  prepareCamera()
  busesNow26.length=0;busesNow26.push(t)
  ptr=0;buses25()
  const own=ptr
  focusCar=null;ptr=0;buses25()
  const other=ptr
  focusCar=t
  const [x,y]=project(t.x,t.y+1.65,t.z)
  assert(x>0&&x<width&&y>0&&y<heightPx)
  if(!own||!other){
   if(!lost)first=k/10
   last=k/10;lost++
  }else on++
  diff=max(diff,t.y-altitude(t.x,t.z))
 }
 console.log(JSON.stringify({W,no,lost,on,first,last,diff}))
 assert(diff>20)
 assert.equal(lost,0)
 assert.equal(on,901)
 }
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
