// Run with node tests/baesan.cjs and node tests/baesan.cjs --cpu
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

// Capture the same final centerlines as audit/geometry.cjs before the canvas pass.
// Time placement independently of the full city. Check that it only appends.
const hook=' if(baesanWood13)baesanWood13.plant()'
assert.equal(engine.split(hook).length,2)
let placement,firstTriangle,afterTriangle
const test=engine.slice(0,end).replace(hook,`{
 const prior=TREES.slice(),initial=JSON.stringify([TREES,palettes,D.dem])
 const t=performance.now()
 baesanWood13.plant()
 placement=performance.now()-t
 baesanWood13.plant()
 assert.equal(TREES.length,prior.length+baesanWood13.grove.length)
 assert.equal(initial,JSON.stringify([TREES.slice(0,prior.length),palettes,D.dem]))
}`)
const begin=' for(let [x,z,r] of TREES){'
const prepared=test.replace(begin,begin+'if(x===baesanWood13.grove[0][0]&&z===baesanWood13.grove[0][1])firstTriangle=ptr;if(x===gate14.trees[0][0]&&z===gate14.trees[0][1])afterTriangle=ptr;')
const model=eval(prepared+`
 resize()
 buildCity14()
 return {wood:baesanWood13,trees:TREES,facadeTrees,treeInstances,D,palettes,leaves,withinRing,
  fineRoads,paths5Extents,altitude,focusSpots,buf,ptr}
})()`)
const {wood,trees,facadeTrees,treeInstances,D,palettes,leaves,withinRing,
       fineRoads,paths5Extents,altitude,focusSpots,buf,ptr}=model
const {grove,bounds,gaps,walks}=wood
assert.equal(grove.length,1300)
const firstTree=trees.indexOf(grove[0])
assert(firstTree>=0)
assert.deepEqual(trees.slice(firstTree,firstTree+grove.length),grove)
assert.equal(new Set(grove.map(([x,z])=>x+'_'+z)).size,grove.length)
const views=focusSpots.filter(t=>t[0]==='baesan-rise')
assert.equal(views.length,1)
const [, ,cx,cz,yaw,pitch,phone,wide,lift]=views[0]
assert(Math.hypot(cx+3715,cz-200)<40&&pitch>.35&&pitch<.6)
assert(withinRing(bounds.a,cx,cz)&&Number.isFinite(altitude(cx,cz)+lift))
assert(phone>300&&wide>=phone&&Number.isFinite(yaw))
const local=r=>r.x<bounds.u+12&&r.u>bounds.x-12&&r.z<bounds.v+12&&r.v>bounds.z-12
const roads=fineRoads.concat(paths5Extents).filter(local)
assert(roads.length>=25)
const lots=D.buildings.filter(b=>b[2]>-4100&&b[2]<-3420&&b[3]>-120&&b[3]<600).map(b=>b[8].slice(0,2*b[13]))
const sets=Array.from({length:4},()=>new Set())
function dist(x,z,a,closed){
 let d=Infinity
 for(let j=closed?0:2;j<a.length;j+=2){
  let k=j?j-2:a.length-2
  const X=x-a[k],Z=z-a[k+1],u=a[j]-a[k],v=a[j+1]-a[k+1]
  const w=Math.min(1,Math.max(0,(u*X+v*Z)/(u*u+v*v||1)))
  d=Math.min(d,(X-w*u)**2+(Z-w*v)**2)
 }
 return Math.sqrt(d)
}
let pathGap=Infinity,roadGap=Infinity,buildingGap=Infinity
const placed=cpu?facadeTrees:treeInstances
const first=placed.findIndex(t=>t[0]===grove[0][0]&&t[2]===grove[0][1])
assert(first>=0)
const active=placed.slice(first,first+grove.length)
for(let j=0;j<grove.length;j++){
 const [x,z,r]=grove[j]
 assert(withinRing(bounds.a,x,z)&&gaps.every(a=>!withinRing(a,x,z)))
 const t=active[j],m=t[cpu?4:5]
 assert(t[0]===x&&t[2]===z&&t[3]===r&&t[1]===altitude(x,z))
 assert(leaves.includes(m))
 for(let k=0;k<4;k++)sets[k].add(palettes[m][k])
 for(const a of walks)pathGap=Math.min(pathGap,dist(x,z,a,false)-r)
 for(const road of roads)roadGap=Math.min(roadGap,dist(x,z,road.a,false)-(road.w??3.48)/2-r)
 for(const a of lots){
  assert(!withinRing(a,x,z))
  buildingGap=Math.min(buildingGap,dist(x,z,a,true)-r)
 }
}
assert(pathGap>=2.35&&roadGap>=.8&&buildingGap>=.95)
assert(sets.every(colors=>colors.size>2))
assert.equal(new Set(sets.map(s=>JSON.stringify([...s]))).size,4)
const stride=cpu?19:27
assert.equal(afterTriangle-firstTriangle,cpu?30*stride*grove.length:0)
assert(ptr<buf.length)
let draws=0,texture
const screen={drawImage(c){assert(!texture||c===texture);texture=c;draws++}}
wood.paint(screen,()=>false)
assert.equal(draws,0)
for(let i=0;i<4;i++)wood.paint(screen,()=>true)
assert.equal(draws,4)
assert(texture.width*texture.height<330000)
console.log(JSON.stringify({cpu,count:grove.length,roads:roads.length,lots:lots.length,
 pathGap,roadGap,buildingGap,seasonColors:sets.map(s=>s.size),tileBytes:texture.width*texture.height*4,
 placementMs:placement,geometry:ptr/stride,capacity:buf.length/stride}))
