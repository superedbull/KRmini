#!/usr/bin/env node
'use strict'
// node tests/lod34.cjs [candidate.js] [--cpu]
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
 const counts={}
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
 const ids=[0,1,2,3,4].map(k=>{let i=1;while(i<10000&&carKind34(i,0,0)!==k)i++;assert(i<10000);return i})
 const instances=[movingCarFar,movingCarMed,movingCarNearSedan,movingCarNearSuv]
 const size=[4.46,4.46,3.56,4.41,4.54],height=[1.503,1.732,1.531,1.32,1.16]
 const packed=[0,1,3].map(n=>lodPack34(n))
 let staticBytes=0
 for(const a of packed){
  assert(a instanceof Int16Array)
  staticBytes+=a.byteLength
 }
 assert(staticBytes<=250000,staticBytes)
 for(const [k,id] of ids.entries()){
  const col=carColor34(id,12,31,3)
  for(let i=0;i<4;i++){
   const mesh=fleet25.car(i,k),name=k+'-'+i
   validate(mesh,name)
   assert.equal(mesh,fleet25.car(i,k))
   const v=packed[[0,1,3].indexOf(i)]
   let minX=Infinity,maxX=-Infinity,maxY=0
   for(let j=0;j<mesh.length;j+=8){
    minX=Math.min(minX,mesh[j]);maxX=Math.max(maxX,mesh[j]);maxY=Math.max(maxY,mesh[j+1])
    if(v){
     const o=j*5+8*k
     for(let a=0;a<8;a++){
      const expected=mesh[j+[0,1,2,6,3,4,5,7][a]],actual=v[o+a]/(a===3?1:1e4)
      assert(Math.abs(expected-actual)<.000051,name+' quantisation')
     }
    }
   }
   assert(Math.abs(maxX-minX-size[k])<.26&&Math.abs(maxY-height[k])<.061,name+' extents')
   if(v)for(let j=5*mesh.length+8*k;j<v.length;j+=40){
    for(let c=0;c<8;c++)assert.equal(v[j+c],0,'padding')
   }
   assert(counts[name]<=[44,150,324,756][i],name+' triangle budget '+counts[name])
  }
  for(const [d,i] of [[34,3],[114.99,3],[115,1],[339.99,1],[340,0],[479,0]]){
   buf=new Float32Array(27*8);ptr=0;scale=7;eye={x:12-d,z:31}
   for(const a of instances)a.length=0
   const t={x:12,y:1,z:31,a:.37,slope:.085,col,id}
   carMesh(t)
   const ink=k===4&&i?(i===1?62:786):0
   if(gl){
    assert.equal(ptr,ink*27)
    const bin=instances[i===3?(k===1?3:2):i],tag=bin[5]
    assert.equal(instances.flat().length,6)
    assert.equal(Math.floor(tag),col);assert.equal((tag-col)*8,k)
    assert.equal(bin[3],t.slope)
   }else{
    assert.equal(ptr,(counts[k+'-'+i]+ink)*27)
    const a=fleet25.car(i,k)
    for(let j=0;j<a.length;j+=8)assert.equal(buf[j/8*9+6],a[j+6]<0?col:a[j+6])
   }
  }
 }
 // Check the same position-seeded identity on either side of the 102 m
 // parking threshold, independent of the camera phase and traffic clock.
 assert(F.parking.length>0)
 for(let k=0;k<5;k++){
  const row=F.parking.find(([x,z])=>carKind34(null,x,z)===k)
  assert(row,'parked kind '+k)
  const [x,z,a,c]=row,col=carColor34(null,x,z,cars[c%cars.length])
  const tag=Math.fround(col+k*.125)
  assert.equal(Math.floor(tag),col);assert.equal((tag-col)*8,k)
  for(const d of [0,101,103]){
   eye={x:x+d,z};ptr=0
   parkedLayer(true,null,[row])
   const n=d<102?3:0
   if(gl&&!n)assert.equal(ptr,0)
   else{
    const m=fleet25.car(n,k)
    assert.equal(ptr,(counts[k+'-'+n]+(k===4&&n?786:0))*27)
    for(let j=0;j<m.length;j+=8)assert.equal(buf[j/8*9+6],m[j+6]<0?col:m[j+6])
   }
  }
 }
 console.log(JSON.stringify({path:gl?'instanced':'software',ids,counts,staticBytes}))
}
try{
 eval(source.slice(0,end)+'\n('+verifyFleet.toString()+')()\n})();')
}catch(e){console.error(e.stack.slice(0,950));process.exitCode=1}
