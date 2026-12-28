// node tests/terrainS25.cjs [dist/maps/sokcho.js] [1|1.5|2]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../dist/maps/sokcho.js'),'utf8')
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
const scene=`
 resize()
 groundMesh()
 const meshLength=ptr,finiteVertices=buf.subarray(0,ptr).every(Number.isFinite)
 return {D,grid,wetCells,relief,altitude,sourceAltitude,originalGridS25,groundsS25,groundInfoS25,reliefFactor22,campusViews,bridgeSections,roofs,meshLength,finiteVertices,deckLevel,resortDeck,bridgeRoute,deckLift}
})()`
const {D,grid,wetCells,relief,altitude,sourceAltitude,originalGridS25,groundsS25,groundInfoS25,reliefFactor22,campusViews,bridgeSections,roofs,meshLength,finiteVertices,deckLevel,resortDeck,bridgeRoute,deckLift}=eval(engine.slice(0,end)+scene)
const factor=['1','1.5'].includes(process.argv[3])?+process.argv[3]:2
assert.equal(reliefFactor22,factor)
assert.deepEqual([D.n,D.m,...D.step],[409,517,16,16])
assert.equal(groundsS25.length,18)
assert.equal(campusViews.length,18)
assert.equal(groundInfoS25.length,19)
assert.equal(bridgeSections.length,139)
assert(meshLength>0&&finiteVertices)
assert.equal(relief.low,0)
assert(Math.abs(relief.high-263.0125*factor)<.001)
let wet=0,normal=0,schoolPoints=0,worst=0
for(let k=0;k<grid.length;k++){
 if(wetCells[k]){
  assert.equal(grid[k],D.dem[k],'wet tile '+k)
  wet++
 }else{
  assert(grid[k]>=originalGridS25[k]-1e-3&&grid[k]<=originalGridS25[k]*factor+1e-3)
  if(Math.abs(grid[k]-originalGridS25[k]*factor)<1e-3)normal++
 }
}
assert(wet>66000&&normal>130000)
for(let j=0;j<relief.m;j++)for(let i=0;i<relief.n;i++){
 const y=relief.Y[j*relief.n+i]
 assert(Number.isFinite(y)&&Math.abs(altitude(relief.X[i],relief.Z[j])-y)<1e-8)
}
for(let i=0;i<D.buildings.length;i++){
 const [,,x,z,h]=D.buildings[i]
 assert(Math.abs(roofs[i]-altitude(x,z)-h)<1e-6)
}
for(const {x,z} of bridgeSections){
 const deck=deckLevel(z)
 assert(Math.abs(deckLift(bridgeRoute,x,z)+altitude(x,z)-deck)<1e-6)
}
assert(Math.abs(resortDeck-(sourceAltitude(2287,1568,originalGridS25)+.65))<1.5)

for(const {name,field:[x,z,w,h,a],poly,y} of groundInfoS25){
 let lo=Infinity,hi=-Infinity
 for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){
  const u=(i/40-.5)*w,v=(j/40-.5)*h
  const q=altitude(x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a))
  lo=Math.min(q,lo);hi=Math.max(q,hi)
 }
 for(let k=0;k<poly.length;k+=2){
  const q=altitude(poly[k],poly[k+1])
  lo=Math.min(q,lo);hi=Math.max(q,hi)
 }
 assert(hi-lo<1e-5&&Math.abs(y*factor-lo)<1e-5,name+' '+JSON.stringify({lo,hi,y}))
 worst=Math.max(worst,hi-lo)
 schoolPoints+=41*41+poly.length/2
}
console.log('PASS terrainS25',JSON.stringify({factor,high:relief.high,wet,normal,schoolPoints,worst,meshLength}))
