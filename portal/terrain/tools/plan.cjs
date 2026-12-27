// Offline source geometry for graded.py. Use node plan.cjs <map.js> <plan.json>.
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv[2],'utf8')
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!process.argv.includes('--cpu')?{}:null,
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

const checks=`
 const lots=[]
 for(const [id,b] of D.buildings.entries()){
  if(b[2]<=D.w||b[2]>palWing84.east||b[3]<palWing84.north||b[3]>palWing84.south||retiredParts.has(id))continue
  lots.push([id,b[2],b[3],b[8].slice(0,2*b[13])])
 }
 fs.writeFileSync(process.argv[3],JSON.stringify({lots,layers:palYard84.layers.concat(palLanes87)}))
})()`
try{eval(engine.slice(0,end)+checks)}catch(e){console.error(e.stack.slice(0,250));process.exitCode=1}
