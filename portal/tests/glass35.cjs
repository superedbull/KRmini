#!/usr/bin/env node
// node tests/glass35.cjs dist/maps/iksan.js [--cpu]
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
 const qa=new Map()
 let active=0,total=0
 for(const registry of [shopModel25,extraWest37])for(const [i,model]of registry){
  const draw=model.draw
  model.draw=(...args)=>{
   active=i
   try{return draw(...args)}finally{active=0}
  }
 }
 const raw=landmarkPane97,side=new Set()
 landmarkPane97=(e,u,y,w,h,m,d,lit,style)=>{
  const p=ptr,before=glow
  raw(e,u,y,w,h,m,d,lit,style)
  if(style!==-792)return
  assert.equal(glow,before)
  assert(active&&w>0&&h>0&&Number.isInteger(m))
  const stride=cpu?19:27
  assert.equal(ptr-p,2*stride)
  for(let j=p;j<ptr;j+=stride){
   assert.equal(buf[j+8],-792)
   assert(Math.abs(buf[j+3]*e.dz-buf[j+5]*e.dx-1)<.0001)
  }
  const uv=new Set()
  for(let j=p;j<ptr;j+=stride)for(const o of cpu?[6,12,17]:[6,15,24]){
   const s=2*(buf[j+o]-m),v=(buf[j+o+1]-1)/.135
   assert(s===0||s===1)
   assert(Math.abs(v-Math.round(v))<1e-4&&v>=0&&v<1.001)
   uv.add(s+2*Math.round(v))
  }
  assert.equal(uv.size,4)
  side.add(active+'@'+e.x+'/'+e.z)
  qa.set(active,(qa.get(active)||0)+1)
  total++
 }
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 const html=fs.readFileSync(__dirname+'/../dist/maps/iksan.html','utf8')
 assert.deepEqual([...html.matchAll(/data-street="([^"]+)"/g)].map(m=>m[1]),Object.keys(shopViews35))
 assert(!visitShop35('constructor'))
 for(const [key,[id,j,d,off,h,title]] of Object.entries(shopViews35)){
  location.hash='#street-'+key;openingView()
  assert.equal(mode,'walk')
  assert.equal(walkTag,title)
  assert(!hitsLot(eye.x,eye.z,.25),key+' intersects a building')
  const b=D.buildings[id],v=b[8],k=(j+1)%b[13]
  const x=(v[2*j]+v[2*k])/2,z=(v[2*j+1]+v[2*k+1])/2
  const distance=hypot(eye.x-x,eye.z-z)
  assert(Math.abs(distance-hypot(d,off))<.01)
  assert(Math.abs(eye.y-Math.tan(eye.e)*distance-(roofs[id]-b[4]+h))<.01)
  assert(facingFacade(eye)&&!facingFacade({...eye,a:eye.a+Math.PI}))
  exitMode()
 }
 for(const i of [6336,24787,21399,21477,28577])assert(qa.has(i),'glass missing B'+i)
 assert(qa.size>=35&&total>260)
 console.log({cpu,buildings:qa.size,faces:side.size,total,triangles:ptr/(cpu?19:27)})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
