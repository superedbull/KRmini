#!/usr/bin/env node
'use strict'
// node tests/vehicles25.cjs [candidate.js] [--cpu]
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
 for(const b of [false,true]){
  const label=b?'suv':'sedan',bus=b?'blue':'orange'
  for(let i=0;i<4;i++){
   const a=fleet25.car(i,b);validate(a,label+i);assert.equal(fleet25.car(i,b),a)
   if(i===2)assert.ok(a.length/24<=324)
   if(i===3)cars.push(a)
  }
  for(let i=0;i<3;i++){
   const a=fleet25.coach(i,b);validate(a,bus+i);assert.equal(fleet25.coach(i,b),a)
   if(i===2)buses.push(a)
  }
  for(const route of ['111','109','1-1']){
   const led=fleet25.led(route,b);validate(led,bus+'LED'+route);assert.equal(led,fleet25.led(route,b))
  }
  assert.notDeepEqual(fleet25.led('111',b),fleet25.led('109',b))
  assert.equal(fleet25.led(null,b),undefined)
  assert.equal(fleet25.led('unknown',b),undefined)
 }
 assert.notDeepEqual(cars[0],cars[1]);assert.notDeepEqual(buses[0],buses[1])
 buf=new Float32Array(27*8);ptr=0;scale=7;eye=null
 const t={x:12,y:1,z:31,a:.37,slope:.085,col:3,id:71}
 carMesh(t)
 if(gl)assert.equal(movingCarNearSedan.length+movingCarNearSuv.length,6)
 else assert.equal(ptr,27*counts[hashUnit(t.id)<.37?'suv3':'sedan3'])
 ptr=0;carMesh(t,true);assert.equal(ptr,27*counts[hashUnit(t.id)<.37?'suv2':'sedan2'])
 for(const blue25 of [false,true]){
  const label=blue25?'blue':'orange'
  for(const routeNo25 of ['111','109']){
   ptr=0
   carMesh({...t,blue25,routeNo25,bus:true})
   assert.equal(ptr,27*(counts[label+'2']+counts[label+'LED'+routeNo25]))
   assert.ok(buf.subarray(0,ptr).every(Number.isFinite))
   const [x,y,z]=fleet25.coach(2,blue25)
   assert.ok(Math.abs(buf[1]-t.y-(y+x*t.slope)/Math.hypot(1,t.slope))<1e-5)
   for(let j=6;j<ptr;j+=9)assert.ok(palettes[buf[j]])
  }
 }
 console.log(JSON.stringify({pipeline:gl?'instanced':'software',triangles:counts}))
}
try{
 eval(source.slice(0,end)+'\n('+verifyFleet.toString()+')()\n})();')
}catch(e){console.error(e.stack.slice(0,950));process.exitCode=1}
