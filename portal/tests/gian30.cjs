#!/usr/bin/env node
// node tests/gian30.cjs dist/maps/iksan.js [--cpu]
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
 const numbers=new Set(liveFleet25.map(t=>t.routeNo25))
 assert.equal(numbers.size,158)
 for(const t of liveFleet25){
  const n=t.routeNo25
  assert(timetable25.sheets[n]&&registry25.some(r=>r.id===t.r.id&&r.no===n))
  assert.equal(t.r.no,n)
  for(const electric of [true,false])assert(fleet25.led(n,electric)?.length>0,n)
 }
 const runs=[...byNumber25.values()].flat().filter(r=>r.pal30)
 assert.equal(runs.length,24)
 assert.equal(new Set(runs.map(r=>r.no)).size,15)
 const contour=palYard84.layers[2][1][0][0],road=paintedRoads52.find(r=>r.id===12)
 function paved(x,z){
  if(x<D.w){
   for(let i=0;i<road.a.length-2;i+=2){
    const u=road.a[i],v=road.a[i+1],dx=road.a[i+2]-u,dz=road.a[i+3]-v
    const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1)
    if(hypot(x-u-t*dx,z-v-t*dz)<road.w/2)return true
   }
   return false
  }
  let inside=false
  for(let i=0,j=contour.length-2;i<contour.length;j=i,i+=2){
   const ax=contour[i],az=contour[i+1],bx=contour[j],bz=contour[j+1]
   if((az>z)!==(bz>z)&&x<ax+(z-az)*(bx-ax)/(bz-az))inside=!inside
  }
  return inside
 }
 const poles=[...stopIndex29.values()].filter(p=>p.title.startsWith('기안아파트'))
 assert.equal(poles.length,4)
 for(const p of poles){
  assert(!paved(p.x,p.z),p.id)
  assert(p.numbers.size>0)
  for(const [x,z]of TREES)assert(hypot(x-p.x,z-p.z)>1.35)
 }
 const all=[...byNumber25.values()].flat()
 const served=new Set(all.flatMap(r=>r.stops.map(t=>r.id+'/'+t[3])))
 console.log('unique public stop sequences',served.size)
 assert.equal(served.size,4518)
 assert.equal(nearbyFleetCheck(),0)
 function nearbyFleetCheck(){
  let overlap=0
  // Full dispatch cycle in real simulation seconds, before any
  // collision suppression. Include the turning manoeuvres in both directions.
  for(let time=0;time<gap25;time+=.25){
   const near=[]
   for(const r of runs)for(const t of r.pool){
    if(!busPose25(t,time)||t.s<r.pal30.start||t.s>r.pal30.start+r.pal30.path.len)continue
    for(const other of near)if(intersects26(t,other))overlap++
    near.push(t)
   }
  }
  return overlap
 }
 const rows=[]
 let camera=0,minHeight=Infinity
 eye={a:0,e:.015};rideDist=21;vehicleLook=0
 let tests=0,worst=0,off=0,lot=0,closest=Infinity,angle=0
 for(const r of runs){
  const {path,start,legs,exit}=r.pal30
  for(const l of legs){
   const a=r.stops.find(s=>s[0]===l.from),b=r.stops.find(s=>s[0]===l.to)
   assert.equal(b[3]-a[3],1)
   assert(![a[2],b[2]].includes('ISB308001558')||a[2]==='ISB308000441')
   rows.push([r.no,r.id,a[3],a[1],b[1],Number((l.to-l.from).toFixed(3)),a[2],b[2]])
   const t=r.pool[0]
   for(let time=l.depart+.01;time<l.arrive+7.99;time+=.25){
    assert(busPose25(t,time-r.phase))
    assert(chaseBus26(t,time===l.depart+.01?0:.25))
    assert(Number.isFinite(eye.x+eye.z+eye.y+eye.a+eye.agl))
    minHeight=min(minHeight,eye.agl)
    camera++
    assert.equal(t.next,l.next)
    assert(t.s>=l.from-.001&&t.s<=l.to+.001)
   }
  }
  const t=r.pool[0]
  for(let j=1;j<r.clock.length;j++){
   assert.equal(r.clock[j-1].to,r.clock[j].from)
   assert(abs(r.clock[j-1].arrive+8-r.clock[j].depart)<1e-6)
  }
  const lo=start-(exit?5:0),hi=start+path.len+(exit?0:5)
  let prev
  for(let s=lo;s<hi;s+=.5){
   const [x,z,id]=linePoint25(r,s),a=linePoint25(r,s-4.7),b=linePoint25(r,s+4.7)
   const dir=Math.atan2(b[1]-a[1],b[0]-a[0])
   placeBusFloor26(t,r,s,x,z,id)
   assert(t.y>=altitude(x,z)&&t.y-altitude(x,z)<.1)
   if(prev){
    worst=max(worst,hypot(x-prev.x,z-prev.z,t.y-prev.y))
    angle=max(angle,abs(Math.atan2(sin(dir-prev.a),cos(dir-prev.a))))
   }
   const u=cos(dir),v=sin(dir)
   for(const m of [-5.16,-2.5,0,2.5,5.16])for(const n of [-1.25,0,1.25]){
    const X=x+m*u-n*v,Z=z+m*v+n*u
    if(!paved(X,Z)){
     if(off<2)console.log('off',r.no,s-start,X,Z,m,n)
     off++
    }
    if(hitsLot(X,Z,.04))lot++
   }
   for(const p of poles){
    const dx=p.x-x,dz=p.z-z
    closest=min(closest,hypot(max(0,abs(dx*u+dz*v)-5.16),max(0,abs(-dx*v+dz*u)-1.25)))
   }
   prev={x,z,a:dir,y:t.y}
   tests++
  }
 }
 rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[2]-b[2])
 assert.equal(rows.length,32)
 const f=__dirname+'/../audit/gian30.json'
 if(process.argv.includes('--write'))fs.writeFileSync(f,JSON.stringify(rows,null,1)+'\n')
 else assert.deepEqual(JSON.parse(fs.readFileSync(f)),rows)
 console.log({camera,minHeight,tests,angle,worst,off,lot,closest,slots:liveFleet25.length,tri:ptr/(cpu?19:27)})
 assert(minHeight>=2.04)
 assert.equal(off,0)
 assert.equal(lot,0)
 assert(closest>.6&&worst<.54&&angle<.09)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
