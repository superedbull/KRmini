#!/usr/bin/env node
// node tests/wait34.cjs dist/maps/iksan.js [--cpu]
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
const history={replaceState(o,s,v){location.hash=v.startsWith("#")?v:""}},location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
// --emit regenerates the checked-in slots from the current road, building,
// stop and route geometry. No geometry search runs on the browser thread.
function verify(){
 resize();buildCity14();indexStops29()
 const poles=[...stopIndex29.values()]
 const roads=paintedRoads52.filter(r=>!['footway','path','cycleway','steps','pedestrian'].includes(r.k))
 const accepted=[],data=[],bins=new Map()
 let n=0,roadMin=1e3,treeMin=1e3,separate=1e3
 for(const p of poles){p.samples34=[];reserve26(bins,p)}
 for(const parts of byNumber25.values())for(const r of parts)for(let d=0;d<r.length+2;d+=2){
  const [x,z]=linePoint25(r,min(d,r.length));let a
  nearby26(bins,{x,z},(_,p)=>{
   if(abs(x-p.x)<13&&abs(z-p.z)<13){if(a==null){const A=linePoint25(r,d-4.7),B=linePoint25(r,d+4.7);a=Math.atan2(B[1]-A[1],B[0]-A[0])}p.samples34.push([x,z,cos(a),sin(a)])}
   return false
  })
 }
 for(const p of poles){
  if(p.form!=='pole'||p.estimated||!p.numbers.size||!p.visits.some(v=>v.next))continue
  n++
  const seed=Number(p.id.slice(-4)),row=[seed],side=seed%2?1:-1
  const want=min(6,2+seed%2+(p.numbers.size>=4?1:0)+(p.numbers.size>=10?1:0)+(seed%5===1?1:0))
  const local=roads.filter(r=>p.x>=r.x-25&&p.x<=r.u+25&&p.z>=r.z-25&&p.z<=r.v+25)
  const trees=gridAround(TREES,p.x,p.z,10,10)
  const parked=gridAround(F.parking,p.x,p.z,12,12)
  for(let j=0;j<28&&(row.length-1)/2<want;j++){
   const u=side*(j%2?-1:1)*(1.03+(floor(j/2)%4)*1.09+.094*sin(seed*7+j*15))
   const v=.18+.23*cos(j*27+seed)+(j>=8?j<16?.65:j<24?-.49:1.12:0)
   const x=Math.round(100*(p.x+cos(p.a)*u-sin(p.a)*v))/100,z=Math.round(100*(p.z+sin(p.a)*u+cos(p.a)*v))/100
   if(hitsLot(x,z,.58)||onRamp(x,z)||laneDistance34(x,z)<.49)continue
   if(abs(altitude(x,z)-altitude(p.x,p.z))>.55)continue
   if(nearby26(bins,{x,z},(_,q)=>hypot(x-q.x,z-q.z)<(q.form==='pole'?.86:3.05)))continue
   if(parked.some(([X,Z,a])=>abs((x-X)*cos(a)+(z-Z)*sin(a))<2.96&&abs((x-X)*sin(a)-(z-Z)*cos(a))<1.47))continue
   if(p.samples34.some(([X,Z,c,s])=>abs((x-X)*c+(z-Z)*s)<6.7&&abs((x-X)*s-(z-Z)*c)<1.84))continue
   let road=1e3,tree=1e3,gap=1e3
   for(const r of local){
    const a=r.profile||r.a,m=r.profile?3:2
    for(let i=m;i<a.length;i+=m){
     const U=a[i-m],V=a[i-m+1],dx=a[i]-U,dz=a[i+1]-V
     const k=clamp(((x-U)*dx+(z-V)*dz)/(dx*dx+dz*dz||1),0,1)
     const w=(m===3?mix(a[i-1],a[i+2],k):r.w)*.5
     road=min(road,hypot(x-U-k*dx,z-V-k*dz)-w)
    }
   }
   if(road<.51)continue
   for(const [X,Z] of trees)tree=min(tree,hypot(X-x,Z-z))
   if(tree<.84)continue
   for(const [X,Z] of accepted)if(abs(x-X)<2&&abs(z-Z)<2)gap=min(gap,hypot(X-x,Z-z))
   if(gap<.91)continue
   roadMin=min(roadMin,road);treeMin=min(treeMin,tree);separate=min(separate,gap)
   accepted.push([x,z]);row.push(x,z)
  }
  if(row.length>1)data.push(row)
 }
 const report={cpu,n,covered:data.length,passengers:accepted.length,roadMin,treeMin,separate}
 if(process.argv.includes('--emit')){console.error(report);console.log(JSON.stringify(data));return}
 assert.deepEqual(waitSlots34,data)
 // The opposite Desian stops moved from Mahan-ro to the new road.
 // Require the same seven people, on their own bus's right-hand side.
 for(const [id,count]of [['ISB555000019',4],['ISB555000020',3]]){
  const p=stopIndex29.get(id),group=waiters34.filter(t=>t.pole===p)
  assert.equal(group.length,count)
  for(const v of p.visits){
   const [x,z,road]=linePoint25(v.r,v.s)
   assert.equal(road,537)
   assert(!v.checkSide)
   for(const t of group)assert((t.z-z)*cos(p.a)-(t.x-x)*sin(p.a)>1.84,id)
  }
 }
 assert.equal(waiting33.length,3)
 assert.equal(new Set(poles.map(p=>p.id.slice(-4))).size,poles.length)
 assert.equal(waiters34.length,accepted.length)
 assert.equal(new Set(waiters34.map(t=>t.id)).size,accepted.length)
 assert.equal(new Set(waiters34.map(t=>t.kind)).size,6)
 assert(roadMin>.51&&separate>.91&&treeMin>.84&&accepted.length>1200)
 let alongMain=0
 for(const [i,t] of waiters34.entries()){
  assert.deepEqual([t.x,t.z],accepted[i])
  assert(t.id>=170000&&t.pole.numbers.size&&t.pole.form==='pole')
  assert(nearWait34(t.x,t.z,.08));assert(hypot(t.x-t.pole.x,t.z-t.pole.z)<4.7)
  if(nearestAlong(mainRoad,t.x,t.z)[1]<17)alongMain++
 }
 assert(alongMain>5)
 const keep=[person,showObject,cameraRows,minutes,scale]
 let seen
 function count(time){
  minutes=time;seen=new Set()
  queuePeople34()
  return seen.size
 }
 try{
  cameraRows=data=>data;showObject=()=>true;scale=4
  person=(x,z,a,d,col,size,jog,rest,kind,id,y,time)=>{
   const q=waiters34[id-170000]
   assert(!seen.has(id));seen.add(id)
   assert(q&&Number.isFinite(x+z+a+d+size+time)&&size>.8&&size<1.09)
   assert.equal(x,q.x);assert.equal(z,q.z);assert.equal(kind,q.kind);assert.equal(rest,.98)
  }
  const peak=count(480),day=count(870),evening=count(1280)
  assert(peak===accepted.length&&peak>day&&day>evening&&evening>0)
  assert.equal(count(320),0);assert.equal(count(1380),0)
  const t=waiters34[0]
  for(const bus of [true,false]){
   reserve26(accepted26,{x:t.x,z:t.z,a:0,bus})
   assert(count(480)<peak&&!seen.has(t.id))
   accepted26.clear()
  }
  Object.assign(report,{peak,day,evening,alongMain})
 }finally{[person,showObject,cameraRows,minutes,scale]=keep}
 const q=waiters34.find(t=>t.group===6)
 placeCar(rockCar34);cam.x=q.x;cam.z=q.z;cam.k=9;cam.e=.85;limit();prepareCamera();minutes=480
 ptr=0;movingPeople.length=0;queuePeople34()
 assert(ptr>0&&ptr<=buf.length&&buf.subarray(0,ptr).every(Number.isFinite))
 report.drawTriangles=ptr/27
 console.log(report)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,960));process.exitCode=1}
