#!/usr/bin/env node
// node tests/terminal26.cjs dist/maps/iksan.js [--cpu]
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
 const i=13947,b=D.buildings[i]
 assert.equal(b[14],'평화동 247-6')
 assert.equal(b[1],'익산시외고속버스터미널')
 const [idx,r]=sourceRuns[322][16]
 assert.equal(idx,i);assert.equal(r.address,'익산대로 52')
 assert.equal(r.road,1901);assert(r.edges.has(1))
 const key=mapRoadStep('road-322-16',sourceRuns,frontageRuns)
 assert.equal(mapRoadStep(key,frontageRuns,sourceRuns),'road-322-16')
 const model=shopModel25.get(i)
 assert.deepEqual([...model.walls],[1,3])
 let geo=0
 const draw=model.draw
 model.draw=(...args)=>{
  const first=ptr
  draw(...args)
  const stride=cpu?19:27
  assert.equal((ptr-first)%stride,0)
  assert(ptr-first>stride*550&&ptr<=buf.length)
  assert(buf.subarray(first,ptr).every(Number.isFinite))
  geo=(ptr-first)/stride
 }
 resize();buildCity14()
 assert(geo>550)
 const flat=b[8],face=Array.from({length:b[13]},(_,k)=>[flat[2*k],0,flat[2*k+1]])
 const group=panels.filter(p=>p.index===i&&p.terminal26)
 assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),[4583,4635,4986,5577,5959,7208,7526])
 const signs=group.map(p=>p.siteText)
 for(const s of [b[1],'출입구','승차장','IKSAN BUS TERMINAL',...Array.from({length:10},(_,i)=>String(i+1))])assert(signs.includes(s))
 let front=0,rear=0
 for(const p of group){
  assert(Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
  const isRear=p.siteText==='승차장'||/^\d+$/.test(p.siteText)
  const e=sectionOf(face,isRear?3:1)
  const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
  const d=(p.x-e.x)*e.dz-(p.z-e.z)*e.dx
  assert(Math.abs(u)+p.w/2<=e.l/2+.005)
  assert(d>0&&d<=(isRear?5:.37))
  assert(Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6)
  assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z))
  if(isRear)rear++
  else front++
  if(p.idStore!=null)assert(Math.abs(u)-p.w/2>e.l*.069)
  drawBoard(p,{getContext:()=>ctx,width:512})
 }
 assert.equal(rear,11);assert.equal(front,11)
 console.log({cpu,geo,key,front,rear,signs})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
