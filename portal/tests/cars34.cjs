#!/usr/bin/env node
'use strict'
// node tests/cars34.cjs [candidate.js] [--cpu] [--city]
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.argv.slice(2).find(s=>!s.startsWith('--'))||require('node:path').join(__dirname,'../dist/maps/iksan.js')
const source=fs.readFileSync(file,'utf8'),end=source.lastIndexOf('})();')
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

nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
function verifyFleet(){
 if(process.argv.includes('--city')){
  resize();buildCity14();indexEstates();buildStreetMap();filter()
  const rows=traffic.filter(v=>!v.bus&&!v.walk&&!v.rock34),kinds=[0,0,0,0,0],vivid=[0,0,0]
  for(const v of rows){
   const k=carKind34(v.id,v.x,v.z),i=superColours34.indexOf(v.col)
   assert.equal(v.col,carColor34(v.id,v.x,v.z,v.col))
   kinds[k]++
   if(i!==-1){assert.equal(k,4);vivid[i]++}
  }
  assert(kinds.every(x=>x>0)&&vivid.every(x=>x>0))
  console.log(JSON.stringify({city:rows.length,kinds,vivid}))
 }
 const counts={},bounds={},moving=[0,0,0,0,0],parked=[0,0,0,0,0],special=[0,0,0]
 function validate(mesh,key){
  assert.ok(mesh instanceof Float32Array&&mesh.length>0&&mesh.length%24===0,key)
  assert.ok(mesh.every(Number.isFinite),key+' finite')
  counts[key]=mesh.length/24
  for(let i=0;i<mesh.length;i+=8){
   const m=mesh[i+6],nx=mesh[i+3],ny=mesh[i+4],nz=mesh[i+5]
   assert.ok(Number.isInteger(m)&&(m===-1||palettes[m]),key+' paint')
   assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-5,key+' normals')
   if(i%24===0){
    const x=mesh[i+8]-mesh[i],y=mesh[i+9]-mesh[i+1],z=mesh[i+10]-mesh[i+2]
    const X=mesh[i+16]-mesh[i],Y=mesh[i+17]-mesh[i+1],Z=mesh[i+18]-mesh[i+2]
    assert.ok(nx*(y*Z-z*Y)+ny*(z*X-x*Z)+nz*(x*Y-y*X)>0,key+' winding')
   }
  }
 }
 scale=7;eye={x:0,z:0};buf=new Float32Array(27*8)
 for(let id=0;id<100000;id++){
  const k=carKind34(id,0,0),c=carColor34(id,0,0,cars[0])
  assert.equal(k,carKind34(id,-123.4,881))
  assert.equal(c,carColor34(id,2089.6,17.3,c))
  if(k<4)assert.equal(c,cars[0])
  else if(c!==cars[0])special[superColours34.indexOf(c)]++
  moving[k]++
 }
 for(const [x,z,a,c] of F.parking){
  const k=carKind34(null,x,z)
  assert.equal(k,carKind34(undefined,x,z))
  assert.equal(carColor34(null,x,z,cars[c%cars.length]),carColor34(undefined,x,z,cars[c%cars.length]))
  parked[k]++
 }
 for(let k=0;k<5;k++){
  assert(Math.abs(moving[k]/1e5-[.40,.35,.19,.05,.01][k])<.006)
  assert(parked[k]>0)
 }
 const fraction=special.reduce((a,b)=>a+b,0)/moving[4]
 assert(Math.abs(fraction-.8)<.06&&special.every(n=>n>100))
 for(let k=0;k<5;k++){
  const f=fleet25.coachwork33(k),name=['sedan','suv','mini','coupe','wedge'][k]
  assert.equal(f,fleet25.coachwork33(k))
  validate(f.base,name);validate(f.spokes,name+'Spokes')
  const geometry=counts[name]+counts[name+'Spokes']
  const count=geometry+(k===4?786:0)
  assert.ok(geometry>=900&&geometry<=2500,name+' mesh budget '+count)
  let xlo=Infinity,xhi=-Infinity,ylo=Infinity,yhi=-Infinity,zhi=-Infinity
  for(let i=0;i<f.base.length;i+=8){
   xlo=Math.min(xlo,f.base[i]);xhi=Math.max(xhi,f.base[i])
   ylo=Math.min(ylo,f.base[i+1]);yhi=Math.max(yhi,f.base[i+1]);zhi=Math.max(zhi,Math.abs(f.base[i+2]))
  }
  assert.ok(xlo>=-2.32&&xhi<=2.32&&zhi<=1.17)
  bounds[name]=[xhi-xlo,zhi*2,yhi,ylo].map(n=>Math.round(n*1000)/1000)
  assert.ok(Math.abs(ylo-.004)<1e-5,name+' tyre')
  assert(Math.abs(yhi-[1.51,1.73,1.531,1.32,1.16][k])<.042,name+' profile')
  assert.equal(f.r,[.322,.347,.279,.329,.335][k])
  let id=1
  while(id<10000&&carKind34(id,0,0)!==k)id++
  assert(id<10000)
  focusCar={id,x:0,y:0,z:0,a:0,slope:0,col:carColor34(id,0,0,cars[0])}
  const frame=()=>{
   ptr=0
   carMesh(focusCar)
   assert.equal(ptr,27*count);assert(ptr<=buf.length)
   assert(buf.subarray(0,ptr).every(Number.isFinite))
   for(let i=0;i<f.base.length;i+=8){
    const m=f.base[i+6]
    assert.equal(buf[i/8*9+6],m<0?focusCar.col:m)
   }
   return f.temp.slice()
  }
  const first=frame()
  assert(first.every((v,i)=>v===f.spokes[i]))
  focusCar.x=Math.PI*f.r/2
  const quarter=frame()
  assert.notDeepEqual(first,quarter)
  for(let j=0;j<first.length;j+=8){
   const x=first[j]<0?-f.axle:f.axle
   assert(Math.abs(quarter[j]-x-first[j+1]+f.cy)<1e-5)
   assert(Math.abs(quarter[j+1]-f.cy+first[j]-x)<1e-5)
  }
  if(k===4){
   focusCar.manual34=true;focusCar.x=0
   assert.deepEqual(frame(),first,'reverse rolling')
   focusCar.x=Math.PI*f.r/2
   assert.deepEqual(frame(),quarter,'resume rolling')
   focusCar.manual34=false
  }
  simTime+=10
  assert.deepEqual(frame(),quarter,'stopped')
  focusCar.x=100;assert.deepEqual(frame(),quarter,'wrap')
  focusCar.slope=.12
  assert.deepEqual(frame(),quarter)
  assert(Math.abs(buf[1]-(f.base[1]+.12*f.base[0])/Math.hypot(1,.12))<1e-5)
  const t=focusCar;focusCar=null;ptr=0
  eye.x=t.x;carMesh(t)
  assert.equal(ptr,27*count,'passing car uses full detail inside 32 m')
  if(k===4&&typeof superBadge34==='function'){
   const id=340034,col=carColor34(id,t.x,t.z,cars[0])
   assert.equal(carKind34(id,t.x,t.z),4)
   assert.equal(col,superColours34[0])
   focusCar={...t,id,col,rock34:true};ptr=0
   carMesh(focusCar)
   assert.equal(ptr/27-geometry,786,'two door marks, roof and hood')
   assert.equal(geometry,2372,'underlying supercar')
   assert(buf.subarray(0,ptr).every(Number.isFinite))
   focusCar=null
  }
 }
 console.log(JSON.stringify({pipeline:gl?'instanced':'software',triangles:counts,bounds,moving,parked,special}))
}
try{
 eval(source.slice(0,end)+'\n('+verifyFleet.toString()+')()\n})();')
}catch(e){console.error(e.stack.slice(0,950));process.exitCode=1}
