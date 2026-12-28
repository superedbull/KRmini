const cpu=process.argv.includes("--cpu")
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
const html=fs.readFileSync(__dirname+'/../dist/maps/iksan.html','utf8')
const defaultFactor=html.match(/id="relief22" data-default-factor="(.*?)"/)[1]
assert.equal(defaultFactor,'2')
assert(!html.includes('기본은 1배입니다.'))
nodes.relief22={...element(),dataset:{defaultFactor}}
const query=engine.split("\n").filter(s=>s.startsWith("const requested22=")||s.startsWith("const reliefFactor22=")).join("\n")
const value=Function('location','document',query+'\nreturn reliefFactor22')
for(const [search,factor] of [['',2],['?build=example',2],['?relief=1',1],['?relief=1.5',1.5],['?relief=2',2]]){
 assert.equal(value({search},document),factor)
}
assert(engine.includes("if(value===2)next.searchParams.delete('relief')"))
for(const x of ['baesan-cherry','sudosan-park','cityhall','dongsan-field','station-level']){
 assert(html.includes('data-relief-view="'+x+'"')&&engine.includes("key==='"+x+"'"))
}
const geo=JSON.parse(fs.readFileSync(__dirname+'/../dist/audit/field24.geojson'))
const model=eval(engine.slice(0,end)+`
 resize();buildCity14()
 return {D,retiredParts,removed24,oldFootprints,registry,panels,reliefFactor22,hallObstacle24,surveyCoordinates24,loc,altitude,buf,ptr}
})()`)
const {D,retiredParts,removed24,oldFootprints,registry,panels,reliefFactor22,hallObstacle24,surveyCoordinates24,loc,altitude,buf,ptr}=model
assert.equal(reliefFactor22,2)
assert.equal(removed24.size,65)
const gone=fs.readFileSync(__dirname+'/../audit/sudosan24.csv','utf8').trim().split('\n').slice(1).map(s=>+s.split(',')[1])
assert.equal(new Set(gone).size,59)
const search=new Set(registry.map(b=>b.b))
for(const id of [...gone,21829,21832,21833,21834,21837,21854]){
 assert(removed24.has(id)&&retiredParts.has(id)&&oldFootprints.has(D.buildings[id]))
 assert(!search.has(id))
}
for(const id of [30296,30344])assert(!retiredParts.has(id))
assert.equal(D.links[5293],-1)
assert(hallObstacle24(-2528.523,1479.865,0)&&hallObstacle24(-2479.834,1497.022,0))
const signs=panels.filter(p=>p.civic24)
assert.deepEqual(signs.map(p=>p.siteText).sort(),['익산시의회','익산시청'].sort())
for(const p of signs)assert(p.y-altitude(p.x,p.z)>14&&p.y-altitude(p.x,p.z)<51)
assert(ptr<buf.length)
assert.equal(Object.keys(surveyCoordinates24).length,39)
for(const f of geo.features){
 assert.deepEqual(surveyCoordinates24[f.id],f.geometry.coordinates.slice(0,2))
 assert(Number.isFinite(altitude(...loc(...surveyCoordinates24[f.id]))))
}
console.log('PASS 2× startup, five shortcuts, survey points, park, civic buildings and signage',cpu?'CPU':'GPU')
