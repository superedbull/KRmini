#!/usr/bin/env node
// node tests/shopS26.cjs dist/maps/sokcho.js [--cpu]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/sokcho.js','utf8')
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
 const sites=JSON.parse(fs.readFileSync(__dirname+'/../audit/shopS26.json','utf8'))
 assert(sites.length>=9)
 const drawn=new Map(),leftRight=new Set()
 for(const {id,wall,lot,road,side,category,nav,address,photo,sources} of sites){
  const b=D.buildings[id],navIds=nav.split('-').slice(1).map(Number)
  assert.equal(b[14],lot)
  assert.equal(streetType25(id),category)
  const [building,r]=frontageRuns[navIds[0]][navIds[1]]
  assert.equal(building,id)
  assert.equal(r.road,road)
  assert.equal(r.side,side)
  assert(r.edges.has(wall))
  if(r.source==='address')assert.equal(r.address,address)
  if(r.street==='동해대로')leftRight.add(side)
  assert(photo.startsWith('https://')&&sources.every(src=>src.startsWith('https://')))
  if(id===7654)continue
  const model=shopModel25.get(id)
  assert(model.walls.has(wall))
  const draw=model.draw
  model.draw=(...args)=>{
   const start=ptr
   draw(...args)
   assert(ptr-start>27*20&&ptr<=buf.length)
   assert(buf.subarray(start,ptr).every(Number.isFinite))
   drawn.set(id,(ptr-start)/27)
  }
 }
 resize();city()
 assert.equal(leftRight.size,2)
 assert.equal(drawn.size,sites.length-1)
 for(const {id,stores,wall} of sites){
  const signs=panels.filter(p=>p.index===id)
  assert.deepEqual(signs.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),[...stores].sort())
  assert(signs.length&&signs.every(p=>Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0))
  const custom=signs.filter(p=>p.sok26)
  assert(custom.length>0||id===11343)
  const b=D.buildings[id],flat=b[8]
  const e=sectionOf(Array.from({length:b[13]},(_,j)=>[flat[2*j],0,flat[2*j+1]]),wall)
  for(const p of custom){
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005)
   assert(Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6)
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
 }
 assert(shopModel25.has(15625))
 console.log({cpu,sites:sites.length,meshTriangles:Object.fromEntries(drawn),leftRight:[...leftRight]})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
