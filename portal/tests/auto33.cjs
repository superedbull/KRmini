#!/usr/bin/env node
'use strict'
// node tests/auto33.cjs [candidate.js] [--cpu]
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

function verifyFleet(){
 const counts={},cars=[],buses=[]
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
 for(const suv of [false,true]){
  const f=fleet25.coachwork33(suv),name=suv?'suv':'sedan'
  assert.equal(f,fleet25.coachwork33(suv))
  validate(f.base,name);validate(f.spokes,name+'Spokes')
  const count=counts[name]+counts[name+'Spokes']
  assert.ok(count>=900&&count<=2500,name+' mesh budget '+count)
  let xlo=Infinity,xhi=-Infinity,ylo=Infinity,yhi=-Infinity,zhi=-Infinity
  for(let i=0;i<f.base.length;i+=8){
   xlo=Math.min(xlo,f.base[i]);xhi=Math.max(xhi,f.base[i])
   ylo=Math.min(ylo,f.base[i+1]);yhi=Math.max(yhi,f.base[i+1]);zhi=Math.max(zhi,Math.abs(f.base[i+2]))
  }
  assert.ok(xlo>=-2.24&&xhi<=2.24&&zhi<=1.11)
  assert.ok(Math.abs(ylo-.004)<1e-5&&yhi>(suv?1.721:1.502))
  let id=1
  while((hashUnit(id)<.37)!==suv)id++
  focusCar={id,x:0,y:0,z:0,a:0,slope:0,col:3}
  const frame=()=>{
   ptr=0
   carMesh(focusCar)
   assert.equal(movingCarNearSedan.length+movingCarNearSuv.length,0)
   assert.equal(ptr,27*count);assert(ptr<=buf.length)
   assert(buf.subarray(0,ptr).every(Number.isFinite))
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
  simTime+=10
  assert.deepEqual(frame(),quarter,'stopped')
  focusCar.x=100;assert.deepEqual(frame(),quarter,'wrap')
  focusCar.slope=.12
  assert.deepEqual(frame(),quarter)
  assert(Math.abs(buf[1]-(f.base[1]+.12*f.base[0])/Math.hypot(1,.12))<1e-5)
  const t=focusCar;focusCar=null;ptr=0
  eye.x=t.x;carMesh(t)
  assert.equal(ptr,27*count,'passing car uses full detail inside 32 m')
  ptr=0;eye.x=0;carMesh(t)
  if(gl){
   assert.equal(movingCarNearSedan.length+movingCarNearSuv.length,6)
   movingCarNearSedan.length=0;movingCarNearSuv.length=0
  }else assert.equal(ptr,27*fleet25.car(3,suv).length/24)
 }
 console.log(JSON.stringify({pipeline:gl?'instanced':'software',triangles:counts}))
}
try{
 eval(source.slice(0,end)+'\n('+verifyFleet.toString()+')()\n})();')
}catch(e){console.error(e.stack.slice(0,950));process.exitCode=1}
