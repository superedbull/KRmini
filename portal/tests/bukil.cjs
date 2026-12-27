// Probe actual emitted Bukil triangles without a production debug API.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const restoreLots=process.argv[2]==='source'
const engine=fs.readFileSync(process.env.SD_MAP||__dirname+'/../dist/maps/iksan.js','utf8')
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&process.argv[2]!=='cpu'?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:'',search:restoreLots?'?footprints=1':''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks = String.raw`
{
 resize()
 const id=28824,b=D.buildings[id],top=roofs[id],base=top-b[4]+.09
 assert.equal(hashText(JSON.stringify(b)),2097854575)
 assert.equal(bukil12,!restoreLots)
 let calls=0,start,end
 const model=bukilModel12
 bukilModel12=(...args)=>{
  calls++
  const rng=seed
  start=ptr
  model(...args)
  end=ptr
  assert.equal(rng,seed)
 }
 city()
 assert.equal(hashText(JSON.stringify(b)),2097854575)
 assert.equal(calls,restoreLots?0:1)
 const labels=panels.filter(p=>p.index===id)
 const fronts=facadeRows.filter(t=>t.i===id)
 if(restoreLots){
  assert.equal(labels.length,0)
  assert(fronts.length>0)
  console.log('Bukil original mass and generic facades enabled')
  return
 }
 assert.equal(roadByBuilding[id].road,1875)
 assert.deepEqual([...roadByBuilding[id].edges],[10])
 assert.equal(fronts.length,0)
 assert.equal(labels.length,1)
 assert.equal(labels[0].siteText,'북 일 교 회')
 assert(start>=cityTiers.terrainEnd&&end<=cityTiers.bldEnd&&end>start)
 const triangles=[]
 for(let i=start;i<end;i+=27){
  const t=[0,9,18].map(k=>Array.from(buf.slice(i+k,i+k+3)))
  assert(t.flat().every(Number.isFinite))
  const vec=(p,q)=>p.map((v,k)=>v-q[k])
  const [x,y,z]=vec(t[1],t[0]),[u,v,w]=vec(t[2],t[0])
  assert(hypot(y*w-z*v,z*u-x*w,x*v-y*u)>.00001,'degenerate Bukil face')
  triangles.push(t)
 }
 const near=(x,z)=>x>-2960&&x< -2770&&z>0&&z<215
 const walls=D.buildings.flatMap((q,i)=>!retiredParts.has(i)&&!roadReviewHolds.has(i)&&near(q[2],q[3])?[[i,q[8].slice(0,q[13]*2)]]:[])
 const roads=paintedRoads52.filter(r=>r.u> -2930&&r.x< -2800&&r.v>30&&r.z<190)
   .map(({id,k,a,w,profile})=>({id,k,a,w,profile}))
 const patches=[sindong12.paved,sindong12.yard,...sindong12.park].map(q=>q.a)
 const parking=F.parking.filter(p=>near(...p)),bays=F.bays.filter(p=>near(...p))
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({base,triangles,walls,roads,patches,parking,bays}))
 console.log('Bukil',gl?'GPU':'CPU',triangles.length,'triangles, one sign, west entrance on R1875')
}
`
try {eval(engine.slice(0,end)+checks+'\n})();')}catch(e){console.error(e.stack.slice(0,800));process.exitCode=1}
