#!/usr/bin/env node
'use strict'
// node tests/busong16.cjs [candidate.js] [--cpu]
// Verify the rendered library lot and the original road records. No external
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

try{eval(source.slice(0,end)+'\n('+verifyLibrary16.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}

function verifyLibrary16(){
 const lot=library16
 assert(lot,'Library guard was not activated')
 resize();buildCity14()
 const view=id=>paintedRoads52.find(q=>q.id===id),road=[559,560,561].map(view)
 for(const [id,h]of [[537,1691974052],[558,1275825796],[559,2398639658],[560,944496693],[561,1411238381]]){
  assert.equal(hashText(JSON.stringify(D.roads[id][2])),h,'survey R'+id)
  // The R537 extension north of the library is drawn in the pavement layer.
  const base=fineRoads.find(t=>t.id===id).a
  const expected=id===537?[553.19,-537.74,588.42,-319.44,...base]:base
  assert.deepEqual(view(id).a,expected,'pavement and library approach R'+id)
  if(id===537)assert.deepEqual(view(id).profile.slice(0,6),[553.19,-537.74,13.2,588.42,-319.44,13.2])
  if(id>=559)assert.notDeepEqual(view(id).a,D.roads[id][2])
 }
 assert.deepEqual(road[0].a.slice(0,2),view(558).a.slice(2,4))
 const junction=(a,b)=>a.a.some((x,i)=>!(i%2)&&b.a.some((u,j)=>!(j%2)&&x===u&&a.a[i+1]===b.a[j+1]))
 for(const [i,j]of [[0,1],[1,2],[2,0]])assert(junction(road[i],road[j]))
 function d(x,z,r){
  let gap=Infinity
  for(let j=2;j<r.a.length;j+=2){
   const a=r.a,u=x-a[j-2],v=z-a[j-1],dx=a[j]-a[j-2],dz=a[j+1]-a[j-1]
   const f=clamp((u*dx+v*dz)/(dx*dx+dz*dz),0,1)
   gap=min(gap,hypot(u-f*dx,v-f*dz))
  }
  return gap
 }
 // Midpoints between the four A0013118 islands on sheet 35604020.
 for(const [id,x,z]of [[559,696.31,-143.04],[560,679.71,-126.8],[560,697.22,-110.61],
        [561,695.48,-126.46],[559,714.72,-135.9],[559,732.1,-101.77]]){
  assert(d(x,z,view(id))<.65,'recheck alignment R'+id)
 }
 const grades={}
 for(const r of road){
  const p=alongRail(r.a),y=[]
  let grade=0,cross=0
  for(let j=0;j<=Math.ceil(p.len*10);j++){
   const [x,z,u,v]=railAt(p,min(p.len,j*.1)),h=altitude(x,z),w=.5*r.w
   assert(!hitsLot(x,z,w),'building touch R'+r.id)
   y.push(h)
   if(j>=50)grade=max(grade,abs(h-y[j-50])/5)
   cross=max(cross,abs(altitude(x-v*w,z+u*w)-altitude(x+v*w,z-u*w))/r.w)
  }
  assert(grade<.15&&cross<.10,'grade R'+r.id)
  grades[r.id]=+grade.toFixed(4)
 }
 for(const [id,r]of routes.entries())for(const a of r.a)
  assert(!clipSeg(a.x,a.z,a.x+a.dx*a.l,a.z+a.dz*a.l,663,-151,734,-96),'check new traffic route '+id)
 const check=()=>{
  assert.deepEqual(F.parking.filter(lot.inside),lot.parked)
  assert.deepEqual(F.bays.filter(lot.inside),lot.bays)
 }
 check()
 assert.equal(lot.bays.length,84)
 assert.equal(lot.parked.length,72)
 assert.equal(lot.rows.filter(r=>r.access).reduce((n,r)=>n+r.count,0),2)
 assert(!TREES.some(lot.inside))
 assert(lot.bays.slice(-2).every(([x,z])=>lot.parked.every(([u,v])=>hypot(x-u,z-v)>3)))
 let clearance=Infinity,separation=Infinity
 const axes=([x,z,a])=>[[cos(a),sin(a)],[-sin(a),cos(a)]]
 const extent=(row,u,v)=>2.34*abs(u*cos(row[2])+v*sin(row[2]))+1.05*abs(v*cos(row[2])-u*sin(row[2]))
 for(const [j,row]of lot.parked.entries()){
  const [x,z,a]=row
  assert(!vehicleClips(x,z,a,false,false))
  assert(lot.bays.some(b=>b[0]===x&&b[1]===z&&abs(cos(b[2]-a))<.0001))
  for(const other of lot.parked.slice(0,j)){
   const gap=max(...axes(row).concat(axes(other)).map(([u,v])=>
    abs(u*(x-other[0])+v*(z-other[1]))-extent(row,u,v)-extent(other,u,v)))
   separation=min(separation,gap)
  }
  for(let j=0;j<=24;j++)for(const sign of [-1,1]){
   const u=4.68*(j/24-.5),v=sign*1.05
   for(const r of road)clearance=min(clearance,d(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),r)-r.w/2)
  }
 }
 assert(clearance>1&&separation>.12,'parking envelope')
 for(const density of [.32,1,3]){
  let depth=0,bars=0,green=0
  const g=new Proxy({save(){depth++},restore(){assert(--depth>=0)},fillRect(x,z,w,h){
   if(this.fillStyle==='#f8f6e9')bars++
   if(this.fillStyle==='#508575')green++
  }},{get:(o,k)=>o[k]||noop})
  lot.paint(g,noop,density)
  assert.equal(depth,0)
  assert.equal(green,1)
  assert.equal(bars,density>.48?21:0)
 }
 const oldTrees=TREES.length;lot.park();check();assert.equal(TREES.length,oldTrees);assert(lot.trees.length>50);console.log("trees",lot.trees.length)
 console.log('PASS Busong Library',gl?'GPU':'CPU',grades,lot.parked.length,'parked,',lot.bays.length,
    'bays, minimum lane clearance',clearance.toFixed(2),'m')
}
