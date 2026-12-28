#!/usr/bin/env node
// node tests/sequence38.cjs dist/maps/iksan.js [--cpu]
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
 indexStops29()
 const service=[],links=[]
 const tracked=new Map([['ISB308000010',20],['ISB308090426',1]])
 let visits=0,served=0,letters=0
 for(const r of registry25){
  const parts=byNumber25.get(r.no)||[]
  if(!parts.length)continue
  const runs=[]
  const pairs=new Set(),stops=new Set()
  for(const q of parts){
   assert.equal(q.id,r.id)
   assert.equal(q.clock.length,q.stops.length-1)
   assert.equal(q.stops[0][0],0)
   const last=q.stops.at(-1)
   assert(Math.abs(q.length-last[0])<.01)
   for(const [i,[s,name,station,seq]]of q.stops.entries()){
    assert(stopIndex29.has(station))
    assert.deepEqual(r.stops[seq-1],[station,name])
    stops.add(seq)
    visits++
    if(!i)continue
    const p=q.stops[i-1],leg=q.clock[i-1]
    assert.equal(p[3]+1,seq)
    assert.equal(leg.from,p[0])
    assert.equal(leg.to,s)
    assert(!pairs.has(p[3]))
    pairs.add(p[3])
    if(tracked.get(r.id)===p[3]){
     assert.equal(p[2],'ISB308000223')
     assert.equal(station,'ISB308000103')
     assert.equal(q.line38.trim,r.no==='1'?0:665.57)
     assert.equal(q.line38.b.stops[r.no==='1'?0:1][0],q.line38.trim)
     links.push([r.no,r.id,p[3],p[2],station,+(s-p[0]).toFixed(3),q.line38.trim])
    }
   }
   runs.push([q.stops[0][3],last[3],+q.length.toFixed(3)])
  }
  served+=pairs.size;letters+=stops.size
  service.push([r.no,r.id,runs])
 }
 assert.deepEqual([visits,served,letters,service.length],[4541,4276,4518,158])
 assert.equal(links.length,2)
 const legsPath=__dirname+'/../audit/legs38.json'
 if(process.argv.includes('--write'))fs.writeFileSync(legsPath,'[\n'+links.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n')
 else assert.deepEqual(links,JSON.parse(fs.readFileSync(legsPath)))
 const path=__dirname+'/../audit/sequence38.json'
 if(process.argv.includes('--write'))fs.writeFileSync(path,'[\n'+service.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n')
 else assert.deepEqual(service,JSON.parse(fs.readFileSync(path)))
 console.log({visits,served,letters,lines:service.length})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
