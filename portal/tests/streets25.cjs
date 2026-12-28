#!/usr/bin/env node
// node tests/streets25.cjs dist/maps/{iksan,sokcho}.js [--cpu]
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
 const heads=panels.filter(p=>p.study25)
 assert.equal(heads.length,sokcho?2:4)
 assert(heads.every(p=>Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0))
 assert.equal(reliefFactor22,2)
 const target=sokcho?7654:11649
 assert.equal(streetType25(target),'단지상가')
 let visits=0
 const totals={'일반':0,'아파트':0,'상가':0,'단지상가':0}
 for(let [arg,rows] of frontageRuns.entries()){
  for(const [id,info] of rows){
   if(id>=0)totals[streetType25(id)]++
  }
  const step=rows.findIndex(([id])=>id===target)
  if(step===-1)continue
  changeTrip('road-'+arg+'-'+step)
  nodes.kind25.value='단지상가';nodes.kind25.onchange()
  assert.equal(kindFilter25,'단지상가')
  assert(!nodes.streetCounter.textContent.includes(' 0 /'))
  if(!nodes.sideFilter.hidden){nodes.sideFilter.onclick();assert(sideFilter)}
  visits++
 }
 assert(visits>0)
 let blended=0
 buf=new Float32Array(27*64000)
 for(const f of ['arcade',sokcho?'donghae-front':'muwang-front']){
  location.hash='#'+f
  openingView();limit();prepareCamera()
  assert(Number.isFinite(cam.x+cam.z+cam.e))
  ptr=0
  const vr=[]
  for(const q of frontageDetail(()=>15,cam.x,cam.z,null,15,vr)){}
  assert(vr.length&&ptr&&ptr<=buf.length)
  assert(buf.subarray(0,ptr).every(Number.isFinite))
  blended+=ptr/27
 }
 console.log({sokcho,cpu,heads:heads.length,totals,visits,blended})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,630));process.exitCode=1}
