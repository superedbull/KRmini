// Run with node tests/baesan24.cjs and node tests/baesan24.cjs --cpu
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

const model=eval(engine.slice(0,end)+`
 resize();buildCity14()
 return {wood:baesanWood13,flowers:baesanCherry24,trees:TREES,facadeTrees,treeInstances,D,palettes,leaves,withinRing,
  fineRoads,paths5Extents,altitude,buf,ptr}
})()`)
const {wood,flowers,trees,facadeTrees,treeInstances,D,palettes,leaves,withinRing,
       fineRoads,paths5Extents,altitude,buf,ptr}=model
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
const track=[-4137.5,40,-4022.5,39.5,-4022.5,175.5,-4138.5,175.5,-4137.5,40]
const roads=fineRoads.concat(paths5Extents).filter(r=>r.x<-3700&&r.u>-4250&&r.z<720&&r.v>-90)
const lots=D.buildings.filter(b=>b[2]>-4260&&b[2]<-3630&&b[3]>-150&&b[3]<720).map(b=>b[8].slice(0,2*b[13]))
const tagged=trees.filter(([x,z])=>flowers.at(x,z))
const shown=(cpu?facadeTrees:treeInstances).filter(t=>flowers.at(t[0],t[2]))
assert.equal(flowers.added.length,77)
assert.equal(flowers.old.length,46)
assert.equal(tagged.length,123)
assert.equal(shown.length,123)
assert.equal(wood.grove.length,1300)
assert.equal(wood.grove.filter(t=>flowers.at(t[0],t[1])===1).length,46)
assert.equal(roads.length>40,true)
let roadGap=Infinity,buildingGap=Infinity,pathGap=Infinity
const variants=new Set()
for(const [x,z,r] of tagged){
 const R=r*1.56 // Actual billboards use [1.29,1.55) times the crown radius.
 for(const t of roads)roadGap=Math.min(roadGap,dist(x,z,t.a,false)-(t.w??3.48)/2-R)
 for(const path of wood.walks)pathGap=Math.min(pathGap,dist(x,z,path,false)-1.7-R)
 pathGap=Math.min(pathGap,dist(x,z,track,false)-2.175-R,dist(x,z,flowers.foot,false)-1.225-R)
 assert(!withinRing(track,x,z))
 for(const a of lots.concat(wood.gaps)){
  assert(!withinRing(a,x,z))
  buildingGap=Math.min(buildingGap,dist(x,z,a,true)-R)
 }
 const t=shown.find(t=>t[0]===x&&t[2]===z)
 assert.equal(t[1],altitude(x,z));assert.equal(t[3],r)
 const slot=Math.floor(t[cpu?5:4]*8),m=t[cpu?4:5]
 assert(slot>=0&&slot<3)
 if(flowers.at(x,z)===2){
  assert.equal(m,flowers.colors[slot])
  variants.add(slot)
  assert.deepEqual(palettes[m].slice(1),palettes[leaves[slot]].slice(1))
  assert((palettes[m][0]>>16)>210)
 }else assert.equal(m,leaves[slot])
}
assert.equal(variants.size,3)
assert(engine.includes('season===0&&j<3'))
assert(engine.includes("if(key==='baesan-cherry')"))
assert(ptr<buf.length)
const result={cpu,added:flowers.added.length,retinted:flowers.old.length,roadGap,pathGap,buildingGap,geometry:ptr/(cpu?19:27),capacity:buf.length/(cpu?19:27)}
console.log(JSON.stringify(result))
assert(roadGap>.4&&pathGap>.4&&buildingGap>.4)
