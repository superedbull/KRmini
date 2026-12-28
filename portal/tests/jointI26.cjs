#!/usr/bin/env node
'use strict'
// node tests/jointI26.cjs [candidate.js] [--cpu]
// Verify the rendered road axes, crossings and traffic. No external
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

function verifyJoints(){
 const ids=[1715,2746,2756,2889,1710,2142,2136]
 const keys=new Map()
 const byID=new Map(paintedRoads52.map(r=>[r.id,r]))
 for(const road of sourcesI26){
  for(let j=0;j<road.a.length;j+=2){
   const x=road.a[j],z=road.a[j+1],key=x+' '+z
   if(!keys.has(key))keys.set(key,{x,z,roads:new Set()})
   keys.get(key).roads.add(road.id)
  }
 }
 let joints=0,links=0,west=0
 const errors=[]
 for(const {x,z,roads} of keys.values()){
  if(roads.size<2||![...roads].some(id=>ids.includes(id)))continue
  const dx=westI26(x,z)
  if(dx>0)west++
  joints++
  for(const id of roads){
   links++
   const a=byID.get(id).a
   if(!a.some((u,i)=>i%2===0&&a[i+1]===z&&u===x-dx))errors.push({x,z,id,roads:[...roads],dx})
  }
 }
 for(const [i,name] of [[771,'배산로1길'],[827,'군익로11길']]){
  const r=routes[i]
  assert.equal(r.name,name)
  let fitted=0
  for(let s=0;s<r.len;s+=.5){
   const q=sourceAlongI26(r,s),p=along(r,s),delta=westI26(q[0],q[1])
   assert(Math.abs(q[0]-p[0]-delta)<1e-6&&p[1]===q[1])
   if(delta>.01)fitted++
  }
  assert(fitted>0)
 }
 const axis=byID.get(1715).a,side=byID.get(2009).a
 const [x,z]=side.slice(-2)
 let d=Infinity
 for(let j=2;j<axis.length;j+=2){
  const X=axis[j-2],Z=axis[j-1],dx=axis[j]-X,dz=axis[j+1]-Z
  const k=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz),0,1)
  d=min(d,hypot(x-X-k*dx,z-Z-k*dz))
 }
 console.log(JSON.stringify({joints,links,west,errors,midSegment:d}))
 assert(joints>20&&links>50)
 assert.equal(errors.length,0)
 assert.ok(d<.001)
}
try{eval(source.slice(0,end)+'\n('+verifyJoints.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,550));process.exitCode=1}
