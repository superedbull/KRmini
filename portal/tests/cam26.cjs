#!/usr/bin/env node
'use strict'
// node tests/cam26.cjs [candidate.js] [--cpu]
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
    classList:{toggle:noop,add:noop,remove:noop,contains:()=>false},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!process.argv.includes('--cpu')?{}:null,
    remove:noop,after:noop,children:[],append(n){this.children.push(n)},get childElementCount(){return this.children.length},blur:noop,replaceChildren(){this.children=[]},setPointerCapture:noop,showModal(){this.open=true},close(){this.open=false},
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

nodes.relief22={...element(),dataset:{defaultFactor:"2"}}
// Möller–Trumbore intersection against actual static mesh triangles.
// Coordinates and material channels are read from the GPU vertex stream.
function checkBridge(){
 const cells=new Map()
 for(let i=0;i<ptr;i+=27){
  const x=buf[i],z=buf[i+2],a=buf[i+9],c=buf[i+11],d=buf[i+18],f=buf[i+20]
  const left=max(-4250,min(x,a,d)),right=min(-3670,max(x,a,d))
  const top=max(3300,min(z,c,f)),bottom=min(4150,max(z,c,f))
  if(left>right||top>bottom)continue
  for(let u=floor(left/32);u<=floor(right/32);u++)
   for(let v=floor(top/32);v<=floor(bottom/32);v++){
    const k=u*2048+v
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(i)
   }
 }
 function intersect(i,x,y,z,u,v,w){
  const dx=buf[i],dy=buf[i+1],dz=buf[i+2],ax=buf[i+9]-dx,ay=buf[i+10]-dy,az=buf[i+11]-dz,bx=buf[i+18]-dx,by=buf[i+19]-dy,bz=buf[i+20]-dz
  const X=v*bz-w*by,Y=w*bx-u*bz,Z=u*by-v*bx,d=ax*X+ay*Y+az*Z
  if(!d)return false
  x-=dx;y-=dy;z-=dz
  const a=(x*X+y*Y+z*Z)/d
  if(a<0||a>1)return false
  const p=y*az-z*ay,q=z*ax-x*az,r=x*ay-y*ax
  const b=(u*p+v*q+w*r)/d
  if(b<0||b+a>1)return false
  const t=(bx*p+by*q+bz*r)/d
  return t>0&&t<=1&&t
 }
 const report={}
 for(const r of lines25.filter(r=>['2-4','16-1'].includes(r.no))){
  const t=r.pool[0]
  for(const e of [.224,.015]){
   eye={a:0,e,zoom:1};rideDist=21;vehicleLook=0;mode='ride';focusCar=t;t.elapsed=undefined
   let hits=0,samples=0,maxStep=0,prev=null
   for(let k=1800;k<=2700;k++){
    simTime=-r.phase+k/10
    assert(followVehicle25(t,k===1800?0:.1))
    const x=t.x,y=t.y+1.5,z=t.z,u=eye.x-x,v=eye.y-y,w=eye.z-z
    assert(x>=-4250&&x<=-3670&&z>=3300&&z<=4150)
    if(prev)maxStep=max(maxStep,hypot(eye.x-prev.x,eye.y-prev.y,eye.z-prev.z))
    prev={...eye}
    samples++
    loop:for(let c=floor(min(x,eye.x)/32);c<=floor(max(x,eye.x)/32);c++)
     for(let q=floor(min(z,eye.z)/32);q<=floor(max(z,eye.z)/32);q++)
      for(const i of cells.get(c*2048+q)||[])
       if(intersect(i,x,y,z,u,v,w)){hits++;break loop}
   }
   report[r.no+' / '+e]={samples,hits,maxStep:+maxStep.toFixed(3)}
  }
 }
 console.log('Mokcheon',report)
 assert.equal(Object.keys(report).length,4)
 for(const row of Object.values(report)){
  assert.equal(row.hits,0)
  assert(row.maxStep<2.5,'abrupt camera movement')
 }
}
function run(){
 resize()
 const I=typeof buildCity14==='function'
 if(I)buildCity14();else city()
 prepareLines25()
 const collision=(x,z,y)=>I?hitsLot(x,z,.36):overlapsBuilding(x,z,y,0,.36,.36)
 let samples=0,oldLens=0,newLens=0,ground=0,framing=0,low=0,shortened=0
 for(let r of lines25){
  const t=r.pool[0]
  eye={a:0,e:.015,zoom:1};rideDist=21;vehicleLook=0;mode='ride';focusCar=t;t.elapsed=undefined
  for(let k=0;k<r.duration;k+=2.5){
   simTime=-r.phase+k
   assert(followVehicle25(t,0))
   samples++
   const {x,y,z,a}=t
   if(collision(x-21*cos(a),z-21*sin(a),y+7.665))oldLens++
   if(collision(eye.x,eye.z,eye.y))newLens++
   if(eye.y-altitude(eye.x,eye.z)<2)ground++
   if(eye.chasePitch26<=.02)low++
   if(eye.chaseDist26<20)shortened++
   assert(eye.chaseDist26>=5&&eye.chaseDist26<=21)
   assert.equal(eye.e,.015);assert.equal(rideDist,21)
   prepareCamera()
   const [u,v]=project(x,y+1.98,z)
   if(!(abs(u-width/2)+abs(v-heightPx/2)<.01))framing++
  }
 }
 console.log(I?'Iksan':'Sokcho',{samples,oldLens,newLens,ground,framing,low,shortened})
 assert(samples>20000&&low>samples*.6)
 assert.equal(newLens+ground+framing,0)
 if(I&&gl)checkBridge()
}
try{eval(source.slice(0,end)+'\n'+checkBridge.toString()+'\n('+run.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,550));process.exitCode=1}
