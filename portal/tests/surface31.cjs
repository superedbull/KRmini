#!/usr/bin/env node
// node tests/surface31.cjs dist/maps/iksan.js [--cpu]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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
    get childElementCount(){return this.children.length},dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!cpu?{}:null,
    remove:noop,after:noop,children:[],append(n){this.children.push(n)},blur:noop,replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:"",search:process.argv.includes("--1x")?"?relief=1":""}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
function verify(){
 const stride=gl?27:19,third=gl?18:14
 const initial=buf.length
 let start,end
 const draw=relief.draw
 relief.draw=()=>{start=ptr;draw();end=ptr}
 resize();buildCity14()
 assert(start!=null&&end>start)
 assert.equal(buf.length,initial,'static mesh reallocation')
 const F=gunikEntry79.west
 function at(s,u){return [F.x+s*cos(F.a)-u*sin(F.a),F.z+s*sin(F.a)+u*cos(F.a)]}
 for(const [id,d]of [['ISB308001233',-1],['ISB308001099',1]]){
  const p=stopIndex29.get(id),[s,u]=F.to(p.x,p.z),[s0,u0]=F.to(p.u,p.v)
  assert.equal(p.form,'pole');assert.equal(panels.filter(q=>q.stopId29===id).length,1)
  const edge=d<0?12.7+(s+32)*.25/(121.86-32):12.7+s*.25/121.52
  assert(abs(s-s0)<.1&&d*u>edge+.5&&d*u<edge+1.5&&d*u0>d*u)
  assert(cos(p.a-F.a)*d>.999)
  assert(!hitsLot(p.x,p.z,.51)&&!onRamp(p.x,p.z))
  assert(!TREES.some(([x,z])=>hypot(x-p.x,z-p.z)<.58))
  console.log(id,{s,u,edgeMargin:d*u-edge})
 }
 // Index the actual triangles in the CPU and GPU render streams.
 const bins=new Map()
 for(let i=0;i<ptr;i+=stride){
  const x=buf[i],z=buf[i+2],a=buf[i+9],c=buf[i+11],b=buf[i+third],q=buf[i+third+2]
  const l=max(-4160,min(x,a,b)),r=min(-3950,max(x,a,b)),t=max(2210,min(z,c,q)),h=min(2340,max(z,c,q))
  if(l>r||t>h)continue
  walk(l,t,r,h,k=>{if(!bins.has(k))bins.set(k,[]);bins.get(k).push(i)})
 }
 function walk(x,z,X,Z,f){
  for(let a=floor(min(x,X)/16);a<=floor(max(x,X)/16);a++)
   for(let b=floor(min(z,Z)/16);b<=floor(max(z,Z)/16);b++)if(f(a*2048+b))return true
  return false
 }
 function ray(x,y,z,X,Y,Z,land=false){
  const u=X-x,v=Y-y,w=Z-z
  return walk(x,z,X,Z,k=>{
   for(const i of bins.get(k)||[]){
    if(land&&(i<start||i>=end))continue
    const ox=buf[i],oy=buf[i+1],oz=buf[i+2],j=i+third
    const ax=buf[i+9]-ox,ay=buf[i+10]-oy,az=buf[i+11]-oz,bx=buf[j]-ox,by=buf[j+1]-oy,bz=buf[j+2]-oz
    const A=v*bz-w*by,B=w*bx-u*bz,C=u*by-v*bx,det=ax*A+ay*B+az*C
    if(!det)continue
    const dx=x-ox,dy=y-oy,dz=z-oz,a=(dx*A+dy*B+dz*C)/det
    if(a<0||a>1)continue
    const p=dy*az-dz*ay,q=dz*ax-dx*az,r=dx*ay-dy*ax,b=(u*p+v*q+w*r)/det
    if(b<0||a+b>1)continue
    const t=(bx*p+by*q+bz*r)/det
    if(t>0&&t<=1)return true
   }
  })
 }
 let floorChecks=0,rampChecks=0,cameraChecks=0,blocked=0,minLens=1e5,spread=0,lotHits=0
 for(const sign of [-1,1]){
  const id=sign<0?1887:1899
  function lane(s){
   const neck=sign<0?clamp(min((-s-8)/9,(32+s)/11),0,1):0
   return at(s,sign*(10.45-neck*.5))
  }
  for(let step=0;step<=480;step++){
   const s=-step/4,[x,z]=lane(s),y=songFloor31(x,z,id)
   assert(!onRamp(x,z)&&!hitsLot(x,z,1.32),'lane '+s)
   assert(ray(x,y+.001,z,x,y-.001,z,true),'ground '+s)
   floorChecks++
   if(s< -6&&s> -116){
    const [X,Y,Z]=crossAt(passageEnd+s).p(5.81*sign)
    assert(onRamp(X,Z)&&ray(X,Y+.002,Z,X,Y-.002,Z),'tunnel '+s)
    assert(!ray(X,Y+.04,Z,X,Y+3.3,Z),'tunnel clearance '+s)
    spread=max(spread,y-Y);rampChecks++
   }
  }
  // Exercise chaseBus26 on a test path along the painted access lanes.
  // Use the existing pointAlong28 helper, without adding a scheduled bus.
  const points=[],d=[]
  for(let i=0;i<=180;i++){points.push(lane((sign>0?-150:30)+sign*i));d.push(i)}
  const path={id,points,d,len:180},r={pal30:{path,start:0,exit:false}}
  for(const e of [.015,.224]){
   eye={a:0,e,zoom:1};rideDist=21;vehicleLook=0
   for(let i=30;i<=150;i++){
    const [x,z]=points[i],y=songFloor31(x,z,id)+.034
    const a=Math.atan2(points[i+1][1]-points[i-1][1],points[i+1][0]-points[i-1][0])
    const slope=(altitude(...points[i+3])-altitude(...points[i-3]))/6
    chaseBus26({x,y,z,a,r,s:i,path,slope},i===30?0:.1)
    minLens=min(minLens,eye.y-altitude(eye.x,eye.z))
    if(hitsLot(eye.x,eye.z,.36))lotHits++
    if(ray(x,y+1.55,z,eye.x,eye.y,eye.z))blocked++
    cameraChecks++
   }
  }
 }
 console.log({cpu,scale:reliefFactor22,spare:(initial-ptr)/stride,floorChecks,rampChecks,cameraChecks,spread,blocked,minLens,lotHits})
 assert(spread>2);assert.equal(lotHits,0);assert.equal(blocked,0);assert(minLens>=2)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
