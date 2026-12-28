#!/usr/bin/env node
// node tests/song31.cjs dist/maps/iksan.js [--cpu]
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
function verify(){
 resize();buildCity14();prepareLines25()
 indexStops29()
 const all=[...byNumber25.values()].flat(),runs=all.filter(r=>r.song31)
 assert.equal(runs.length,15)
 assert.equal(all.length,297)
 assert.equal(new Set(runs.map(r=>r.no)).size,9)
 assert.equal(gap25,1500)
 assert.equal(new Set(liveFleet25.map(t=>t.id)).size,liveFleet25.length)
 const ids=new Set([1693,1887,1889,1893,1898,1899,1913])
 const roads=paintedRoads52.filter(r=>ids.has(r.id)&&![1887,1899].includes(r.id))
 const west=gunikEntry79.west
 const street=roads.find(r=>r.id===1889)
 assert(street.profile?.length>=36&&street.profile[2]>12)
 // Match street() including the painted taper and round end caps.
 function onProfile(x,z,p){
  for(let j=3;j<p.length;j+=3){
   const ax=p[j-3],az=p[j-2],a=p[j-1],dx=p[j]-ax,dz=p[j+1]-az
   const k=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1)
   if(hypot(x-ax-dx*k,z-az-dz*k)<mix(a,p[j+2],k)/2)return true
  }
  return false
 }
 const props=[...stopIndex29.values()].filter(p=>p.form!=='pin'&&p.x< -3700&&p.x> -4380&&p.z>1780&&p.z<2630)
 const sheet=[],clashes=[]
 let dist=0,count=0,lots=0,off=0,ramps=0,worst=0,bend=0,closest=100,near=100,ground=100,ulow=100
 function paved(x,z){
  const [s,u]=west.to(x,z)
  if(s> -122&&s<.2){
   const edge=u>0?12.7:11.61+1.09*clamp(max(s+17,-21-s)/11,0,1)
   if(abs(u)>=8.22&&abs(u)<edge)return true
  }
  for(const ring of corners31){
   let inside=false
   for(let j=0,k=ring.length-2;j<ring.length;k=j,j+=2){
    const a=ring[j],b=ring[j+1],c=ring[k],d=ring[k+1]
    if((b>u)!==(d>u)&&s<a+(c-a)*(u-b)/(d-b))inside=!inside
   }
   if(inside)return true
  }
  if(gunikHit79(x,z))return true
  for(const r of roads){
   if(x<r.x-9||x>r.u+9||z<r.z-9||z>r.v+9)continue
   if(r.id===1889){
    if(onProfile(x,z,r.profile))return true
    continue
   }
   const a=r.a
   for(let j=2;j<a.length;j+=2){
    const A=a[j-2],B=a[j-1],dx=a[j]-A,dz=a[j+1]-B
    const k=clamp(((x-A)*dx+(z-B)*dz)/(dx*dx+dz*dz),0,1)
    if(hypot(x-A-dx*k,z-B-dz*k)<r.w/2)return true
   }
  }
  return false
 }
 const unique=new Set()
 for(const r of runs){
  const {a,b,start,end,east,north,path,legs}=r.song31
  const raw=registry25.find(v=>v.id===r.id)
  const tag=r.no+' '+(east?'east':'west')
  assert.equal(r.clock.length,r.stops.length-1)
  for(const [i,[s,name,id,seq]] of r.stops.entries()){
   assert.deepEqual([id,name],raw.stops[seq-1])
   if(i)assert(seq===r.stops[i-1][3]+1&&s>r.stops[i-1][0])
  }
  for(const [j,l] of legs.entries()){
   const [f,t]=r.stops.slice(a.stops.length-1+j,a.stops.length+1+j)
   assert(f[0]===l.from&&t[0]===l.to)
   sheet.push([r.no,r.id,f[3],f[1],t[1],+(l.to-l.from).toFixed(3),f[2],t[2],!!b&&j===legs.length-1])
   const vehicle=r.pool[0]
   for(let time=l.depart+.001;time<l.arrive+7.99;time+=.2){
    assert(busPose25(vehicle,time-r.phase))
    assert(vehicle.next===l.next&&vehicle.s>=l.from-.001&&vehicle.s<=l.to+.001)
   }
  }
  for(let j=1;j<r.clock.length;j++){
   assert.equal(r.clock[j-1].to,r.clock[j].from)
   assert(abs(r.clock[j-1].arrive+8-r.clock[j].depart)<1e-6)
  }
  assert(!liveFleet25.some(t=>t.r===a||t.r===b))
  const key=[east,north].join()
  let last=null,problems=0
  for(let s=start-5;s<end+(b?4:0);s+=.5){
   const [x,z,id]=linePoint25(r,s),p=linePoint25(r,s-4.7),q=linePoint25(r,s+4.7)
   const a=Math.atan2(q[1]-p[1],q[0]-p[0]),c=cos(a),v=sin(a),t={}
   placeBusFloor26(t,r,s,x,z,id)
   ground=min(ground,t.y-altitude(x,z))
   if(last){
    worst=max(worst,hypot(x-last.x,z-last.z,t.y-last.y))
    bend=max(bend,abs(Math.atan2(sin(a-last.a),cos(a-last.a))))
   }
   last={x,z,y:t.y,a}
   if(onRamp(x,z))ramps++
   for(const u of [-5.16,-2.58,0,2.58,5.16])for(const k of [-1.25,0,1.25]){
    const X=x+c*u-v*k,Z=z+v*u+c*k
    if(hitsLot(X,Z,.025)){
     if(!unique.has(key)&&!problems++)console.log('lot',tag,X,Z)
     lots++
    }
    const [along,side]=west.to(X,Z)
    if(along> -117&&along<0)ulow=min(ulow,abs(side))
    if(!paved(X,Z)){
     if(!unique.has(key)&&off===0)console.log([tag,Math.round(s-start),+X.toFixed(2),+Z.toFixed(2),+along.toFixed(2),+side.toFixed(2),u,k])
     off++
    }
   }
   for(const p of props){
    const dx=p.x-x,dz=p.z-z
    const clear=hypot(max(0,abs(c*dx+v*dz)-5.16),max(0,abs(c*dz-v*dx)-1.25))
    if(clear<closest){closest=clear;near=[p.id,tag,x,z]}
   }
   count++
  }
  unique.add(key);dist+=path.stop-start
 }
 // Check every scheduled pass on the new links, before mesh suppression.
 for(let time=0;time<1500;time+=.25){
  const group=[]
  for(const r of runs)for(const t of r.pool){
   if(!busPose25(t,time)||t.s<r.song31.start||t.s>r.song31.end)continue
   for(const q of group)if(intersects26(t,q))clashes.push([time,t.r.no,q.r.no,Math.round(t.x),Math.round(t.z)])
   group.push(t)
  }
 }
 const file=__dirname+'/../audit/song31.json'
 assert.equal(sheet.length,23)
 if(process.argv.includes('--write'))fs.writeFileSync(file,JSON.stringify(sheet,null,1)+'\n')
 else assert.deepEqual(JSON.parse(fs.readFileSync(file)),sheet)
 console.log({count,dist,lots,ramps,off,closest,near,ground,ulow,worst,bend,clashes:clashes.length,pool:liveFleet25.length})
 assert.equal(lots+ramps+off,0)
 assert.equal(clashes.length,0)
 assert(closest>.42&&ulow>=8.22&&ground>.03&&worst<.54&&bend<.105)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
