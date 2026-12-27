// node axes.cjs path/to/trusted/dist/maps/iksan.js, from the work directory
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv[2],'utf8')
const end=engine.lastIndexOf('})();')
assert(end>0)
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
  const {X,Z,n,m}=relief
  assert.equal(n,1665)
  assert.equal(m,1529)
  const {top,bottom,east,north,south}=palWing84
  fs.writeFileSync('axis.json',JSON.stringify({
    X:[...X],Z:[...Z],palWing84:{top,bottom,east,north,south},
    westEdge,westTop,southEdge,southRight,w:D.w,h:D.h,base:[D.lon,D.lat,D.dx,D.dy]
  }))
}
`
try{eval(engine.slice(0,end)+checks+'\n})();')}catch(err){
  console.error(err.stack.slice(0,800))
  process.exitCode=1
}
