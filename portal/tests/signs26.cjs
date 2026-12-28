#!/usr/bin/env node
// node tests/signs26.cjs dist/maps/{iksan,sokcho}.js [--cpu]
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
const sokcho=process.argv[2].includes('sokcho.js')
function verify(){
 const ledger=JSON.parse(fs.readFileSync(__dirname+'/../detail/signs26.json'))[sokcho?'sokcho':'iksan']
 const original=ledger.map(({building})=>JSON.stringify(F.shops[building]))
 resize();if(typeof buildCity14==='function')buildCity14();else city()
 assert.equal(ledger.length,signPairs26.size)
 const sides=new Set()
 for(const {building:i,wall,floor,address,name,view,side,keep,aliases} of ledger){
  const [g,r]=view.substring(6).split('-').map(Number)
  const [id,stop]=(sokcho?frontageRuns:sourceRuns)[g][r]
  if(!sokcho)assert(frontageRuns[g].some(([n,p])=>n===i&&p===stop))
  assert.equal(id,i);assert(stop.edges.has(wall));assert.equal(stop.side,side)
  sides.add(side)
  const both=[keep,...aliases]
  const before=F.shops[i],after=tenants26(i)
  assert.deepEqual(after,before.filter(row=>!aliases.includes(row[2])))
  for(const n of both){
   assert(before.some(([j,f,k])=>j===wall&&f===floor&&k===n))
   assert.equal(S[n][5],address)
   assert.equal(S[n][0].toUpperCase().replace(/ /g,'').replace(/^지에스25/,'GS25'),name)
  }
  const signs=panels.filter(p=>p.index===i&&both.includes(p.idStore))
  assert.deepEqual(signs.map(p=>p.idStore),[keep],'panel '+i)
  assert(signs[0].w>0&&Number.isFinite(signs[0].x+signs[0].z))
 }
 assert.equal(sides.size,2)
 assert.deepEqual(ledger.map(({building})=>JSON.stringify(F.shops[building])),original)
 if(!sokcho)assert.deepEqual(tenants26(32047).map(r=>r[2]),[8535,8876])
 console.log({sokcho,cpu,groups:ledger.length})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
