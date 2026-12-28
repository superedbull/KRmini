#!/usr/bin/env node
// Intermediate only. Pipe the result to audit/overlap36.py.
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
const model=eval(engine.slice(0,end)+`
 const sites=sourceRuns.flatMap((s,k)=>s.flatMap(([id,r],n)=>id<0?[]:[[id,[...r.edges][0],r.road,k,n]]))
 const parts=D.buildings.flatMap((b,i)=>retiredParts.has(i)?[]:[[i,b[14]||'',b[4],b[8].slice(0,b[13]*2),roadReviewHolds.has(i),F.shops[i]?.length||0]])
 const roads=(sinPaint74||paintedRoads52).filter(r=>!r.trail).map(r=>[r.id,r.name,r.w,r.a])
 return {sites,parts,roads}
})()`)
assert.equal(new Set(model.sites.map(([i,j])=>i+'@'+j)).size,model.sites.length)
assert.equal(model.parts.length,35147)
fs.writeFileSync(1,JSON.stringify(model))
