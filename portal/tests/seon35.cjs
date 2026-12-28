#!/usr/bin/env node
// node tests/seon35.cjs dist/maps/iksan.js [--cpu]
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
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 const keep=31577,ids=[31596,31597,31598,31599,31600]
 assert.deepEqual(Object.keys(holdsSeon35).map(Number),ids)
 const b=D.buildings[keep]
 assert(!roadReviewHolds.has(keep)&&!retiredParts.has(keep))
 assert(seon35);assert.equal(sourceSeon35[13],4)
 assert.equal(hashText(JSON.stringify(sourceSeon35)),3209174702)
 assert.equal(b[13],5);assert.equal(b[8].length,10);assert.equal(b[9].length,9)
 assert(hitsLot(b[2],b[3],.1))
 assert(!hitsLot(-4688,1736,.1))
 for(const id of ids){
  const p=D.buildings[id]
  assert.equal(hashText(JSON.stringify(p)),holdsSeon35[id])
  assert(roadReviewHolds.has(id)&&heldOutlines.has(p))
  assert(!retiredParts.has(id)&&!oldFootprints.has(p))
  assert(!hitsLot(p[2],p[3],.2))
 }
 const roads=paintedRoads52.filter(r=>[2745,2721,2903].includes(r.id))
 assert.equal(roads.length,3)
 // Ensure that all edges remain clear of both the road and its rounded ends.
 const shape=p=>p[8].slice(0,p[13]*2)
 const gap=([x,z],a)=>{
  let d=Infinity
  for(let j=2;j<a.length;j+=2){
   const u=a[j-2],v=a[j-1],dx=a[j]-u,dz=a[j+1]-v
   const k=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
   d=min(d,hypot(x-u-k*dx,z-v-k*dz))
  }
  return d
 }
 const a=shape(b),gaps={}
 for(const r of roads){
  let d=Infinity
  for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)
   for(let h=0;h<=128;h++)
    d=min(d,gap([mix(a[j],a[i],h/128),mix(a[j+1],a[i+1],h/128)],r.a))
  gaps[r.id]=+(d-r.w/2).toFixed(3)
  assert(gaps[r.id]>.73)
 }
 const payload={roads:roads.map(({id,a,w})=>({id,a,w})),corner:shape(b),source:shape(sourceSeon35),lots:ids.map(i=>[i,shape(D.buildings[i])])}
 console.log({cpu,gaps})
 const zip=process.argv.find(s=>s.startsWith('--dxf='))
 if(zip)require('node:child_process').execFileSync('/usr/bin/python3',['-B',__dirname+'/../audit/seon35.py',zip.slice(6)],{input:JSON.stringify(payload),stdio:['pipe','inherit','inherit']})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
