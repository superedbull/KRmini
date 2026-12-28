#!/usr/bin/env node
// node tests/shop33.cjs dist/maps/iksan.js [--cpu]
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
 const sites=[[11721, 0, "창인동1가 43", "익산대로 190", "오른쪽", 286, 2119, [6545, 6577], [0]],
  [11738, 0, "창인동1가 46-4", "창인동1가 46-4", "오른쪽", 289, 2119, [], [0]],
  [12354, 2, "창인동1가 289-5", "창인동1가 289-5", "오른쪽", 293, 2119, [], [2]],
  [12507, 7, "창인동2가 1-632", "익산대로 191", "왼쪽", 294, 2119, [6396], [7]],
  [11737, 1, "창인동1가 46-2", "익산대로 192-1", "오른쪽", 298, 2119, [6262],
  [1]],
  [12367, 2, "창인동2가 1-112", "창인동2가 1-112", "왼쪽", 309, 2119, [], [2]]]
 const rendered={11721:[6545,6577],11737:[6262],12507:[6396]}
 const geo={},seen=new Set()
 for(const [i,j,lot,n,side,step,road,keys,edges] of sites){
  const b=D.buildings[i]
  assert.equal(b[14],lot)
  const [idx,r]=sourceRuns[322][step]
  assert.equal(idx,i);assert.equal(r.address,n);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(j))
  assert.deepEqual((F.shops[i]||[]).map(t=>t[2]).sort(),keys)
  const model=shopModel25.get(i),draw=model.draw
  assert.deepEqual([...model.walls],edges)
  model.draw=(...args)=>{
   const first=ptr
   draw(...args)
   const stride=cpu?19:27
   assert.equal((ptr-first)%stride,0)
   assert(ptr-first>stride*25&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride
  }
 }
 resize();buildCity14()
 for(const [i,j,lot,n,side,step,road,keys,edges] of sites){
  assert(geo[i]>25)
  if(i===12367)assert(panels.some(p=>p.index===i&&p.apt))
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),rendered[i]||[])
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const expected=sectionOf(face,j)
  for(const p of group.filter(p=>p.streetShop27)){
   const e=sectionOf(face,j)
   assert(Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005,'width '+i+' '+p.siteText)
   assert(Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6)
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z),'height '+i+' '+p.siteText)
   if(p.idStore){assert(keys.includes(p.idStore));seen.add(p.idStore)}
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
  const key=mapRoadStep('road-322-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  assert(Math.hypot(cam.x-expected.x,cam.z-expected.z)<.05)
 }
 assert.deepEqual([...seen].sort(),[6262,6396])
 const triangles=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(triangles<=5000)
 assert(ptr<=buf.length);console.log({total:ptr/(cpu?19:27),cpu,geo,triangles,stores:seen.size})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
