#!/usr/bin/env node
'use strict'
// node tests/memory14.cjs [new.js] [before.js]
// Compare complete WebGL buffers and the CPU renderer on synthetic textures.
// Each run has a separate process. Times and RSS here are not device metrics.
const fsQA=require('node:fs'),cryptoQA=require('node:crypto'),checkQA=require('node:assert/strict')
const inputQA=process.argv[2]||require('node:path').join(__dirname,'../dist/maps/iksan.js')
const workerQA=process.argv[4]==='--worker'
if(!workerQA){
 const before=process.argv[3]||inputQA
 const run=(file,mode)=>JSON.parse(require('node:child_process').execFileSync(process.execPath,
   ['--expose-gc',__filename,file,mode,'--worker'],{encoding:'utf8',timeout:150000}))
 const original=run(before,'gpuReference'),gpu=run(inputQA,'gpu')
 for(const key of ['buffer','mesh','xyz','groups','metadata','vertices'])
  checkQA.equal(original[key],gpu[key],'WebGL '+key)
 checkQA.equal(gpu.mobile,gpu.mesh,'mobile vertex buffer changed')
 checkQA.ok(gpu.scratch<=30*1048576,'oversized upload scratch')
 const raw=run(before,'cpuReference'),cpu=run(inputQA,'cpu')
 checkQA.equal(cpu.digest,raw.digest,'expanded CPU static triangles changed')
 checkQA.equal(cpu.triangles,raw.triangles,'CPU triangle count')
 checkQA.deepStrictEqual(cpu.frames,raw.frames,'CPU colour/depth output changed')
 checkQA.equal(new Set(cpu.frames).size,5,'camera/lighting coverage')
 checkQA.equal(cpu.words*27,raw.words*19,'compact CPU scalar count')
 checkQA.ok(cpu.capacity<raw.capacity&&cpu.words<=cpu.capacity,'CPU base allocation')
 const mb=n=>+(n/1048576).toFixed(2)
 console.log(JSON.stringify({gpuTriangles:gpu.vertices/3,groups:gpu.groups,estimatedGpuVboMiB:{
  desktop:+gpu.gpuMiB.toFixed(2),mobile:mb(gpu.vertices*36)},cpuTriangles:cpu.triangles,
  cpuMiB:[mb(raw.capacity*4),mb(cpu.capacity*4)],gpuPackedArrayMiB:[original.packed[2],gpu.packed[2]],
  mockedUploadMs:[original.ms,gpu.ms],softwareFrameSHA256:cpu.frames,
  cpuRenderedArrayMiB:[raw.rendered[2],cpu.rendered[2]]},null,2))
 console.log('PASS order, attributes, shadow positions, cell bounds, mobile upload, CPU geometry and pixels')
 process.exit(0)
}
const modeQA=process.argv[3]
const engineQA=fsQA.readFileSync(inputQA,'utf8')
const noop=()=>{}
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8Array(64)})},{get:(o,k)=>o[k]||noop})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},getContext:k=>k==='2d'?ctx:k==='webgl2'&&!modeQA.startsWith('cpu')?{}:null,remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,addEventListener:noop,insertAdjacentHTML:noop}}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element(),addEventListener:noop}
const location={hash:'',search:''},Option=function(){},Path2D=function(){},innerWidth=390,innerHeight=740,devicePixelRatio=2.625
const requestAnimationFrame=noop,matchMedia=()=>({matches:true}),navigator={},window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
const startQA=performance.now(),checkFnQA=modeQA.startsWith('cpu')?testSoftware14:testUpload14
const preQA=engineQA.slice(0,engineQA.lastIndexOf('})();'))
try{eval(preQA+'\n('+checkFnQA.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1100));process.exitCode=1}

function testUpload14(){
const outQA={},memQA=label=>{const m=process.memoryUsage();outQA[label]=[performance.now()-startQA,m.rss/1048576,m.arrayBuffers/1048576,m.heapUsed/1048576].map(x=>Math.round(x))}
const hashQA=data=>cryptoQA.createHash('sha256').update(data).digest('hex')
memQA('parsed')
resize();city()
memQA('city')
const usedQA=buf.subarray(0,ptr)
outQA.vertices=ptr/9
outQA.buffer=hashQA(usedQA)
const tsQA=performance.now()
let partitionQA
const mockQA=()=>{
 let active=null
 const xyz={h:cryptoQA.createHash('sha256'),used:0,total:0},mesh={h:cryptoQA.createHash('sha256'),used:0,total:0}
 const G={ARRAY_BUFFER:1,STATIC_DRAW:2,
 bindBuffer(t,b){checkQA.equal(t,1);active=b},
 bufferData(t,n,v){checkQA.equal(t,1);checkQA.equal(v,2);active.total=n},
 bufferSubData(t,offset,a,start,n){
  checkQA.equal(offset,active.used);checkQA.equal(t,1)
  checkQA.ok(n>0&&n<=a.length-start)
  const data=a.subarray(start,start+n)
  active.h.update(data);active.used+=data.byteLength
 }}
 return {G,xyz,mesh}
}
if(modeQA==='gpu'){
 const {G,xyz,mesh}=mockQA()
 let mobileOrder
 partitionQA=partitionCity(buf,ptr,(src,order)=>{
  mobileOrder=order
  memQA('indexed')
  uploadCity14(G,mesh,xyz,src,order)
  memQA('packed')
 })
 checkQA.equal(mesh.used,mesh.total);checkQA.equal(mesh.used,ptr*4)
 checkQA.equal(xyz.used,xyz.total);checkQA.equal(xyz.used,ptr/3*4)
 outQA.mesh=mesh.h.digest('hex');outQA.xyz=xyz.h.digest('hex')
 outQA.gpuMiB=(mesh.used+xyz.used)/1048576
 outQA.ms=Math.round(performance.now()-tsQA)
 outQA.scratch=mobileOrder.byteLength*2+16384*36*4
 const mobile=mockQA()
 uploadCity14(mobile.G,mobile.mesh,null,buf,mobileOrder)
 checkQA.equal(mobile.mesh.used,ptr*4);checkQA.equal(mobile.xyz.used,0)
 outQA.mobile=mobile.mesh.h.digest('hex')
 // An interrupted WebGL upload must leave the source ready for fallback.
 mobile.G.bufferSubData=()=>{throw Error('injected GL failure')}
 checkQA.throws(()=>uploadCity14(mobile.G,mobile.mesh,null,buf,mobileOrder),/injected GL failure/)
}else{
 partitionQA=partitionCity(buf,ptr)
 memQA('indexed')
 const src=partitionQA.packed,h=cryptoQA.createHash('sha256')
 outQA.mesh=hashQA(src)
 const chunk=262144*9,posOnly=new Float32Array(min(src.length,chunk)/3)
 for(let start=0;start<src.length;start+=chunk){
  const end=min(start+chunk,src.length)
  let p=0
  for(let j=start;j<end;j+=9){posOnly[p++]=src[j];posOnly[p++]=src[j+1];posOnly[p++]=src[j+2]}
  h.update(posOnly.subarray(0,p))
 }
 outQA.xyz=h.digest('hex')
 outQA.gpuMiB=src.byteLength*4/3/1048576
 memQA('packed');partitionQA.packed=null
}
outQA.ms??=Math.round(performance.now()-tsQA)
outQA.groups=partitionQA.list.length
outQA.metadata=hashQA(JSON.stringify(partitionQA.list))
checkQA.equal(outQA.buffer,hashQA(usedQA))
if(global.gc)global.gc()
memQA('retained')
console.log(JSON.stringify(outQA))
}
function testSoftware14(){
const qaCPU={frames:[]},hashCPU=data=>cryptoQA.createHash('sha256').update(data).digest('hex')
const markCPU=k=>{const m=process.memoryUsage();qaCPU[k]=[performance.now()-startQA,m.rss/1048576,m.arrayBuffers/1048576,m.heapUsed/1048576].map(Math.round)}
markCPU('parsed')
resize()
if(modeQA==='cpu')buildCity14();else city()
const strideCPU=typeof cpuBase14!=='undefined'&&cpuBase14?19:27
qaCPU.triangles=ptr/strideCPU
qaCPU.words=ptr
markCPU('city')
qaCPU.capacity=buf.length
const digestCPU=cryptoQA.createHash('sha256')
if(strideCPU===19){
 const block=new Float32Array(27*8192)
 let k=0
 for(let i=0;i<ptr;i+=19){
  for(let j=0;j<9;j++)block[k++]=buf[i+j]
  for(let j=9;j<19;j+=5){
   block[k++]=buf[i+j];block[k++]=buf[i+j+1];block[k++]=buf[i+j+2]
   block[k++]=buf[i+3];block[k++]=buf[i+4];block[k++]=buf[i+5]
   block[k++]=buf[i+j+3];block[k++]=buf[i+j+4];block[k++]=buf[i+8]
  }
  if(k===block.length){digestCPU.update(block);k=0}
 }
 digestCPU.update(block.subarray(0,k))
}else digestCPU.update(buf.subarray(0,ptr))
qaCPU.digest=digestCPU.digest('hex')
ctx.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})
ctx.getImageData=(a,b,w,h)=>{
 const image=ctx.createImageData(w,h),pixels=new Uint32Array(image.data.buffer)
 for(let i=0;i<pixels.length;i++)pixels[i]=0xff000000|((i*31451)&0xffffff)
 return image
}
ctx.putImageData=img=>qaCPU.frames.push(hashCPU(img.data))
districtGround={width:4096,height:4096,getContext:()=>ctx}
const drawQA=software()
buf=new Float32Array(27*62000);ptr=0
if(global.gc)global.gc()
markCPU('renderer')
width=320;heightPx=233;dpr=1
world.width=width;world.height=heightPx
for(const [x,z,k,a,e,level,time] of [[-3808,352,.09,.4,1.03,0,875],[-1830,3690,.78,1.4,.7,0,1093],[-1018,329,3.3,.08,.87,0,1000],[-1045,342,4,.25,.08,2,1250],[-2950,1816,4,1.14,.35,26,610]]){
 cam.x=x;cam.z=z;cam.k=k;cam.a=a;cam.e=e;cam.px=0;cam.py=0
 eye=level?{x,z,a,e,zoom:1,y:altitude(x,z)+level}:null
 minutes=time
 prepareCamera();skyKey=[x,z,k,a,e,level,time].join()
 ptr=0
 tri([x-2,altitude(x,z)+2,z],[x,altitude(x,z)+5,z],[x+2,altitude(x,z)+2,z],white)
 checkQA.equal(ptr,27,'dynamic geometry changed')
 drawQA(daylight())
}
markCPU('rendered')
console.log(JSON.stringify(qaCPU))
}
