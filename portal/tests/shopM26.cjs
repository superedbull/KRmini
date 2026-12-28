#!/usr/bin/env node
// node tests/shopM26.cjs dist/maps/iksan.js [--cpu]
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
 const sites=[
  [33442,4,'목천동 436-35','목천로 12','오른쪽',12,[8627]],
  [32072,2,'송학동 222-43','군익로 454','오른쪽',84,[8741,8855]]
 ]
 const geo={},signs={}
 for(const [i,j,lot,addr,side,step] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [building,r]=frontageRuns[i===33442?121:45][step]
  assert.equal(building,i);assert.equal(r.side,side);assert.equal(r.road,i===33442?2595:2882)
  assert.equal(r.address,addr);assert(r.edges.has(j))
  const model=shopModel25.get(i)
  assert(model.walls.has(j))
  const draw=model.draw
  model.draw=(...args)=>{
   const first=ptr
   draw(...args)
   const stride=cpu?19:27
   assert.equal((ptr-first)%stride,0)
   assert(ptr-first>stride*70&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride
  }
 }
 resize();buildCity14()
 for(const [i,j,lot,addr,side,step,stores] of sites){
  assert(geo[i]>70)
  const b=D.buildings[i],flat=b[8]
  const e=sectionOf(Array.from({length:b[13]},(_,k)=>[flat[2*k],0,flat[2*k+1]]),j)
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),stores)
  const custom=group.filter(p=>p.storeM26)
  signs[i]=custom.map(p=>p.siteText)
  assert(custom.length>=3)
  for(const p of custom){
   assert(Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005)
   assert(Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6)
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>=roofs[i]-b[4])
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
 }
 console.log({cpu,geo,signs})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
