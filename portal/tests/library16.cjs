#!/usr/bin/env node
'use strict'
// node tests/library16.cjs [candidate.js] [--cpu]
// Verify the generated body, roof, solar panels and sign. No external
// data services. Projection is in local metres.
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
function verifyBody16(){
 const i=11485,b=D.buildings[i],peak=roofs[i],build=busongLibrary16
 assert(library16&&b[1]==='부송도서관')
 assert.equal(hashText(JSON.stringify(b.slice(2,15))),2895214286)
 assert.equal(peak,altitude(b[2],b[3])+11.96)
 let start,end,called=0
 busongLibrary16=(face,y,h)=>{
  called++;start=ptr;build(face,y,h);end=ptr
 }
 resize();buildCity14()
 assert.equal(called,1)
 assert(!facadeRows.some(p=>p.i===i))
 const labels=panels.filter(p=>p.index===i)
 assert.equal(labels.length,1)
 const p=labels[0],text=[]
 assert(p.busongLibrary16&&p.dx<-.99&&abs(p.x-690)<.4)
 drawBoard(p,{width:512,getContext:()=>new Proxy({fillText:t=>text.push(t)},{get:(o,k)=>o[k]||noop})})
 assert.deepEqual(text,[b[1]])
 const stride=cpuBase14?19:27
 const local=j=>{
  const x=buf[j]-668.58,z=buf[j+2]+158.48
  return [-x*p.dx-z*p.dz,buf[j+1],x*p.dz-z*p.dx]
 }
 const canopy16=new Set()
 let high=-Infinity,panels16=0,risers=new Set(),room=0
 for(let j=start;j<end;j+=stride){
  const points=[0,9,stride===19?14:18].map(k=>local(j+k))
  for(const [u,y,v] of points){
   assert(Number.isFinite(u+y+v)&&u>-.16&&u<48.81&&v>=-36.91&&v<3.03)
   high=max(high,y)
   if(abs(v+2)<.001&&u<33&&u>12)room++
   if(v>.99&&v<3.03&&y>peak-12.4&&y<=peak-11.7)risers.add(round(y*100))
  }
  if(points.every(([u,y,v])=>y>peak-.84&&(abs(v+6.69)<.002||abs(v+.51)<.002))&&
     max(...points.map(p=>p[0]))-min(...points.map(p=>p[0]))>26&&
     max(...points.map(p=>p[2]))-min(...points.map(p=>p[2]))>5){
   canopy16.add(round((peak-max(...points.map(p=>p[1])))*100))
  }
  if(points.every(([u,y,v])=>abs(y-(peak-1.491))<.001&&v<-28))panels16++
 }
 assert.deepEqual([...canopy16].sort((a,b)=>a-b),[1,12],'canopy top and underside')
 assert.equal(panels16,140)
 assert.equal(risers.size,6)
 assert(room>12&&abs(high-peak)<.001)
 assert((end-start)/stride<2500)
 console.log('PASS Library16',gl?'GPU':'CPU',(end-start)/stride,'triangles, 70 solar modules and 1 sign')
}
try{eval(source.slice(0,end)+'\n('+verifyBody16.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}
