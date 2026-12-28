#!/usr/bin/env node
// node audit/clearI27.cjs dist/maps/iksan.js [--check]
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
// This regression checks the original stage, before the Seonhwa-ro extension.
const location={hash:'',search:'?lane28=0'}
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
 const report={domain,points:0,before:{center:0,body:0},after:{center:0,body:0},newCenter:0,newBody:0,changed:0,byRoad:{}}
 const review=[['노선 번호','경로 ID','시점 순번','시점 정류장','종점 순번','종점 정류장','시점부터 m','도로 ID','모형 X','모형 Z','중심 겹침','차체 여유 겹침']]
 function unpack(r,s,fn){
  const [x,z,id]=fn(r,s),a=fn(r,s-4.7),b=fn(r,s+4.7)
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  return {x,z,id,inside:test(x,z,.1),clip:body(x,z,angle)}
 }
 let jumps=0,worst=0
 for(const r of lines25){
  for(let s=1;s<r.length;s+=11){
   const a=unpack(r,s,originalBusI26),b=unpack(r,s,linePoint25)
   assert.equal(a.id,b.id);assert(Number.isFinite(b.x+b.z))
   if(b.inside||b.clip)review.push([r.no,r.id,r.stops[0][3],r.stops[0][1],r.stops.at(-1)[3],
    r.stops.at(-1)[1],s,b.id,b.x.toFixed(2),b.z.toFixed(2),+b.inside,+b.clip])
   report.points++
   report.before.body+=+a.clip;report.after.body+=+b.clip
   report.before.center+=+a.inside;report.after.center+=+b.inside
   if(!a.inside&&b.inside)report.newCenter++
   if(!a.clip&&b.clip)report.newBody++
   if(hypot(a.x-b.x,a.z-b.z)>.001)report.changed++
   if(a.inside||a.clip||b.inside||b.clip){
    const t=report.byRoad[b.id]??={center25:0,center27:0,body25:0,body27:0}
    t.center25+=+a.inside;t.center27+=+b.inside;t.body25+=+a.clip;t.body27+=+b.clip
   }
  }
  // Compare one-sided limits of the added displacement at every vertex.
  for(let j=1;j<r.d.length-1;j++){
   const delta=s=>{
    const [x,z]=linePoint25(r,s),q=originalBusI26(r,s)
    return [x-q[0],z-q[1]]
   }
   const l=delta(r.d[j]-.0001),u=delta(r.d[j]+.0001),d=hypot(u[0]-l[0],u[1]-l[1])
   if(d>.005)jumps++
   worst=max(worst,d)
  }
 }
 report.joinDiscontinuities=jumps;report.maxJoinDelta=Number(worst.toFixed(5))
 return {report,review}
}
try{
 const {report,review}=eval(engine.slice(0,end)+'\nreturn ('+solve.toString()+')()\n})();')
 const csv='\ufeff'+review.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')+'\n'
 console.log(JSON.stringify({...report,byRoad:undefined}))
 const check=process.argv.includes('--check')
 for(const [name,content] of [['clearI27.json',JSON.stringify(report,null,2)+'\n'],['iksan-clearance27.csv',csv]]){
  const file=path.join(__dirname,name)
  if(check)assert.equal(fs.readFileSync(file,'utf8')===content,true,name)
  else fs.writeFileSync(file,content)
 }
 assert.equal(report.points,171236)
 assert.deepEqual(report.before,{center:212,body:1006})
 assert.equal(report.newCenter+report.newBody+report.joinDiscontinuities,0)
}catch(e){console.error(e.stack.slice(0,550));process.exitCode=1}
