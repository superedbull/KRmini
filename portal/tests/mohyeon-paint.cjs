// Run with node tests/mohyeon-paint.cjs after assembling Iksan.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(__dirname+'/../dist/maps/iksan.js','utf8')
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'?{}:null,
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

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks = String.raw`
{
  resize()
  city()

  assert(seonhwa10,'R1701 paint requires the corrected route')
  const {road,strokes,symbols}=seonhwa10
  assert.equal(road.id,1701)
  assert.deepEqual(road.a,paintedRoads52.find(r=>r.id===1701).a)
  assert.deepEqual(symbols.map(m=>[m.kind,m.dir,m.d]),[
   ['cross',0,88.8],['cross',0,154.3],['hump',0,20],['hump',0,96.5],['hump',0,138.4],
   ['30',1,56],['30',-1,148],['diamond',1,30.8],['diamond',-1,108],['diamond',1,130.5]
  ])
  const offsets=new Set(strokes.map(([t])=>t))
  assert.equal(offsets.size,5)
  assert(offsets.has(0)&&[...offsets].every(t=>offsets.has(-t)&&abs(t)<road.w/2))
  for(const {x,z,a,kind,dir} of symbols){
   assert([x,z,a].every(Number.isFinite))
   if(dir){
    assert(dir*cos(a)<0,'southbound ink must face south, and conversely')
    continue
   }
   const proj=(u,v)=>(u-x)*cos(a)+(v-z)*sin(a)
   const gap=kind==='hump'?1.749:3.349
   for(const [,X,Z,U,V] of strokes){
    const lo=proj(X,Z),hi=proj(U,V)
    assert(hi<=-gap||lo>=gap,'longitudinal stripe overlaps '+kind)
   }
   assert(!ST.points.some(([k,u,v])=>k==='crossing'&&hypot(x-u,z-v)<10))
   assert(!crossings6.some(p=>hypot(x-p.x,z-p.z)<15))
  }
  for(const density of [.25,.8,1.5,2.5,5]){
   let depth=0,rects=0,clips=0,lines=0,digits=0
   const g=new Proxy({save(){depth++},restore(){depth--},fillRect(){rects++},clip(){clips++},
      bezierCurveTo(){digits++}},{get:(o,k)=>o[k]??noop})
   paintSeonhwa10(g,()=>lines++,density)
   assert.equal(depth,0)
   assert.equal(clips,3)
   assert.equal(rects,17) // ten crossing bars, four stop lines and three bumps
   assert.equal(digits,8)
   assert.equal(lines,strokes.length+3)
  }
  console.log('R1701 clearance, 10 symbols, 5 line offsets, 5 render densities passed')
}
`
eval(engine.slice(0,end)+checks+'\n})();')
