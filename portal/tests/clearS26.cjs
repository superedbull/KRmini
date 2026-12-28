#!/usr/bin/env node
// node tests/clearS26.cjs [dist/maps/sokcho.js] [--dense] [--cpu] [--baseline]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
let engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/sokcho.js','utf8')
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
// Independent reproduction of the v25 Sokcho footprint test. The original
// uses seven axis-aligned squares, ignoring height, including on bridges.
const dense=process.argv.includes('--dense')
function measure(){
 resize();city();prepareLines25()
 const result={points:0,center:0,body:0,oriented:0,bridgeCenter:0,bridgeBody:0,bridgeContact:0,locations:{}}
 for(const r of lines25){
  for(const s of r.d.slice(1,-1)){
   const [x,z]=linePoint25(r,s-.00001),[X,Z]=linePoint25(r,s+.00001)
   assert.ok(Math.hypot(X-x,Z-z)<.001,'route join '+r.id+' at '+s)
  }
  for(let s=1;s<r.length;s+=dense?1:11){
   const [x,z,id]=linePoint25(r,s),a=linePoint25(r,s-4.7),b=linePoint25(r,s+4.7)
   const theta=Math.atan2(b[1]-a[1],b[0]-a[0])
   assert(Number.isFinite(x+z+theta))
   const dx=Math.cos(theta)*1.5,dz=Math.sin(theta)*1.5
   const inside=overlapsBuilding(x,z,-999,0,.1,.1)
   let clip=false
   for(let j=-3;j<=3;j++)if(overlapsBuilding(x+j*dx,z+j*dz,-999,0,1.49,1.49)){clip=true;break}
   const rise=deckLift(busDeck25(id,x,z),x,z)
   const oriented=overlapsBuilding(x,z,altitude(x,z)+rise+.034,theta,5.14,1.24)
   result.points++;result.center+=+inside;result.body+=+clip;result.oriented+=+oriented
   if(clip){
    const q=result.locations[id]??=[0,0]
    q[0]+=+inside;q[1]++
   }
   if(rise>1){result.bridgeCenter+=+inside;result.bridgeBody+=+clip;result.bridgeContact+=+oriented}
  }
 }
 result.roof=roofs[4005];result.extra=ROOFS.form[4005]?2.5:0
 result.clearance=deckLevel(-1298.41)-1.5-result.roof-result.extra
 result.shapes=lines25.length
 console.log(JSON.stringify(result))
 return result
}
try{
 const r=eval(engine.slice(0,end)+'\nreturn ('+measure.toString()+')()\n})();')
 assert.equal(r.points,dense?461927:42038)
 assert.equal(r.shapes,101)
 if(process.argv.includes('--baseline')){
  assert.equal(r.center,dense?99:9);assert.equal(r.body,dense?1109:97)
 }else{
  assert.ok(r.center<=(dense?42:4)&&r.body<=(dense?183:17))
  assert.ok(r.oriented<=(dense?57:6))
  assert.equal(r.bridgeContact,0)
  assert.ok(r.clearance>.3)
 }
}catch(e){console.error(e.stack.slice(0,540));process.exitCode=1}
