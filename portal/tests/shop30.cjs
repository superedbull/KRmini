#!/usr/bin/env node
// node tests/shop30.cjs dist/maps/iksan.js [--cpu]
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
  [12373,2,'창인동2가 1-145','익산대로 133-2','왼쪽',168,2118,[7402],[2]],
  [12585,1,'중앙동1가 17-1','익산대로 162','오른쪽',221,2119,[5079],[1,2]],
  [11680,1,'창인동1가 14-2','익산대로 166','오른쪽',222,2119,[5483],[1,0]],
  [11686,1,'창인동1가 16-1','창인동1가 16-1','오른쪽',227,2119,[],[1]],
  [11672,0,'창인동1가 9-3','익산대로 173','왼쪽',249,2119,[6169,7100,7142,7460,7487,7563,7758,7780,7900,7939,8151,8245],[0]],
  [11671,2,'창인동1가 8-5','익산대로 175','왼쪽',257,2119,[5552,8123],[2]],
  [11670,3,'창인동1가 8-4','익산대로 177','왼쪽',263,2119,[4519,5939],[3]],
  [34848,1,'신동 272','신동 272','오른쪽',671,2875,[],[3]]
 ]
 const geo={},seen=new Set(),directory=new Set()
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
  const group=panels.filter(p=>p.index===i)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore).sort(),keys)
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const expected=sectionOf(face,j)
  for(const p of group.filter(p=>p.streetShop27)){
   const e=sectionOf(face,p.observed30?tenants30.get(p.idStore)[1]:edges[0])
   assert(Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005,'width '+i+' '+p.siteText)
   assert(Math.abs(p.dx-e.dx)<1e-6&&Math.abs(p.dz-e.dz)<1e-6)
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z),'height '+i+' '+p.siteText)
   if(p.directory30)directory.add(p.idStore)
   if(p.observed30){assert.equal(tenants30.get(p.idStore)[2],p.siteText);seen.add(p.idStore)}
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
  const key=mapRoadStep('road-322-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  assert(Math.hypot(cam.x-expected.x,cam.z-expected.z)<.05)
 }
 assert.deepEqual([...seen].sort(),[5552,5939,7402,7487])
 assert.deepEqual([...directory].sort(),[5079,5483,...listing30].sort())
 const triangles=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(triangles<=4000)
 for(const k of [5552,5939]){const q=panels.find(p=>p.idStore===k);assert(q.vertical30);assert.equal(q.siteText,S[k][0])}
 console.log({cpu,geo,triangles,stores:seen.size})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
