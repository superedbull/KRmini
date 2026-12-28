// node tests/rail24.cjs [dist/maps/iksan.js] [1|1.5|2]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../dist/maps/iksan.js'),'utf8')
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
const location={hash:'',search:process.argv[3]?'?relief='+process.argv[3]:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

// Observe actual rail quads before packing. Skip unrelated station geometry.
const stop=' for(const [j,a] of RAIL.trains.entries()){'
assert.equal(engine.split(stop).length,2)
try{
 eval(engine.slice(0,end).replace(stop,' return\n'+stop)+'\n('+verify24.toString()+')()\n})();')
}catch(e){console.error(e.stack.slice(0,900));process.exitCode=1}

function verify24(){
 const factor=reliefFactor22,vertices=new Map(),station=6.77+(12.63-6.77)*factor
 let metres=0,joins=0,links=0
 for(const [id,,,,a] of RAIL.lines){
  metres+=alongRail(a).len
  for(let i=0;i<a.length;i+=2){
   const x=a[i],z=a[i+1],key=x+','+z,y=railHeight(x,z,id)
   if(vertices.has(key)){
    joins++
    assert(abs(y-vertices.get(key))<1e-7,'switch discontinuity '+key)
   }
   vertices.set(key,y)
  }
 }
 assert.equal(RAIL.lines.length,212)
 assert(abs(metres-67674.139)<.01&&joins===244)
 for(const [,a] of RAIL.platforms)for(let j=0;j<a.length;j+=2){
  assert(abs(railHeight(a[j],a[j+1])-station)<1e-7,'platform')
  links++
 }
 assert(links>=20)
 let heads=0,ties=0,sections=0,probes=0,lowest=Infinity,peak=0,stops=0,tracks
 quad=(a,b,c,d,material)=>{
  if(material===tie||material===trackTop||material===ballast){
   assert(abs(a[1]-d[1])<1e-8&&abs(b[1]-c[1])<1e-8,'crossfall')
  }
  if(material===tie)ties++
  if(material===trackTop){
   heads++
   assert(abs(a[1]-tracks[0]-.199)<1e-8&&abs(b[1]-tracks[1]-.199)<1e-8,'rail pair')
  }
  if(material!==ballast)return
  sections++
  tracks=[a[1],b[1]]
  const grade=abs(a[1]-b[1])/hypot(a[0]-b[0],a[2]-b[2])
  peak=max(peak,grade)
  for(let j=0;j<=10;j++){
   const h=mix(a[1],b[1],j/10)
   for(const offset of [-1.94,-.752,0,.752,1.94]){
    const u=.5+offset/3.88
    const at=k=>mix(mix(a[k],d[k],u),mix(b[k],c[k],u),j/10)
    const x=at(0),z=at(2)
    if(z>=2020&&z<=2700){
     assert(abs(h+.178-station)<1e-7,'station undulation')
     stops++
    }
    probes++
    lowest=min(lowest,h-altitude(x,z))
   }
  }
 }
 setupRail()
 assert.equal(heads,sections*2)
 assert(sections===7272&&ties===92403&&stops===75844)
 assert(peak<.035*factor&&lowest>0,'bed grade or terrain penetration')
 let trainGrade=0,trainError=0,bend=0,poses=0
 assert.equal(RAIL.trains.length,2)
 for(const a of RAIL.trains){
  const path=alongRail(a)
  let prev,prior
  for(let s=0;s<path.len;s+=.5){
   const [x,y,z,angle,g]=ktxPose(path,s)
   assert(Number.isFinite(x+y+z+angle+g))
   if(prior!=null)bend=max(bend,abs(y-2*prev+prior))
   trainGrade=max(trainGrade,abs(g))
   trainError=max(trainError,abs(y-railHeight(x,z)))
   prior=prev;prev=y;poses++
  }
 }
 assert(trainGrade<.035*factor&&trainError<.055*factor&&bend<.0005*factor)
 console.log('PASS rail24',JSON.stringify({factor,metres,joins,sections,heads,ties,stops,
  probes,peak,lowest,poses,trainGrade,trainError,bend}))
}
