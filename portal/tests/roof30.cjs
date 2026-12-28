#!/usr/bin/env node
// node tests/roof30.cjs dist/maps/iksan.js [--cpu]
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
 const rows=[
  [276,12366,2,'창인동2가 1-112','5','6b9577','5d8184'],
  [281,12372,3,'창인동2가 1-112','6','6b9577','4f807a'],
  [285,12368,2,'창인동2가 1-112','7','6b9577','51817c'],
  [309,12367,2,'창인동2가 1-112','2','83a195','508178'],
  [382,24319,16,'남중동 455-5','','6c9f72','53a384']
 ]
 const pre=process.argv.includes('--before')
 assert.equal(typeof deckSamples30==='undefined',pre)
 const log=[]
 for(const [step,i,j,lot,no,was,ink] of rows){
  const b=D.buildings[i],s=styleFor(b),r=roofStudy(b,s)
  const [idx,t]=sourceRuns[322][step]
  assert.equal(idx,i);assert(t.edges.has(j))
  assert.equal(b[14],lot);assert.equal(s.num,no)
  if(!pre||i!==12367){assert.equal(r.form,'tint');assert.equal(r.groups,null)}
  const p=palettes[r?.top??s.top].map(k=>k.toString(16).padStart(6,'0'))
  const color=pre?was:ink
  assert.deepEqual(p,[color,color,color,i===12367?'e8efef':'e3e9ee'])
  log.push([i,lot,no,p[0]])
 }
 resize();buildCity14()
 const total=ptr/(cpu?19:27)
 assert(Number.isInteger(total))
 console.log(JSON.stringify({cpu,pre,log,total}))
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
