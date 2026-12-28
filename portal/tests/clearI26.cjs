#!/usr/bin/env node
// node audit/clearI26.cjs dist/maps/iksan.js [--check]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
let engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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
const path=require('node:path'),domain=path.basename(process.argv[2],'.js')
assert(['iksan','sokcho'].includes(domain))
function solve(){
 resize();if(typeof buildCity14==='function')buildCity14();else city()
 prepareLines25()
 const test=typeof hitsLot==='function'?hitsLot:(x,z,r)=>overlapsBuilding(x,z,-999,0,r,r)
 function body(x,z,a){
  const dx=Math.cos(a)*1.5,dz=Math.sin(a)*1.5
  for(let j=-3;j<=3;j++)if(test(x+j*dx,z+j*dz,1.49))return true
  return false
 }
 const axes=new Map(paintedRoads52.map(p=>[p.id,p]))
 let checked=0,wrong=0,outer=0,gunik=0
 const against=new Map()
 for(const r of lines25){
  for(let j=0;j<r.roads.length;j++){
   const id=r.roads[j]
   if(![1715,2746,2756,2889,1710,2142,2136,2595,2112,2882].includes(id))continue
   const a=axes.get(id),st=r.d[j],end=r.d[j+1]
   const dx=r.a[2*j+2]-r.a[2*j],dz=r.a[2*j+3]-r.a[2*j+1],l=hypot(dx,dz)
   for(let s=st+.5;s<end;s+=2){
    const [x,z]=linePoint25(r,s),o=originalBusI26(r,s)
    if(hypot(x-o[0],z-o[1])<.001)continue
    let best=Infinity,d=0,limit=0
    if(id===2882){
     const guide=gunik79.rows
     for(const p of guide){
      const v=hypot(p.x-x,p.z-z)
      if(v<best){best=v;d=(p.x-x)*p.nx+(p.z-z)*p.nz;limit=p.line}
     }
     if(d<0||d>limit)gunik++
    }else{
     for(let k=2;k<a.a.length;k+=2){
      const u=a.a[k-2],v=a.a[k-1],A=a.a[k]-u,B=a.a[k+1]-v,r2=A*A+B*B
      if(r2<.001)continue
      const t=clamp(((x-u)*A+(z-v)*B)/r2,0,1)
      const g=hypot(x-u-t*A,z-v-t*B)
      if(g<best){
       best=g;d=((z-v)*A-(x-u)*B)*Math.sign(A*dx+B*dz)/Math.sqrt(r2)
      }
     }
     limit=a.w/2
     if(!a.one&&d<0)wrong++
     if(abs(d)>limit)outer++
    }
    const u=against.get(id)||[Infinity,-Infinity,0,0]
    u[0]=min(u[0],d);u[1]=max(u[1],d);u[2]++;u[3]=max(u[3],abs(d)-limit);against.set(id,u)
    checked++
   }
  }
 }
 assert(checked>0)
 assert.equal(wrong+outer+gunik,0)
 console.log(JSON.stringify({checked,wrong,outer,gunik,roads:Object.fromEntries(against)}))
}
try{eval(engine.slice(0,end)+'\nreturn ('+solve.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,500));process.exitCode=1}
