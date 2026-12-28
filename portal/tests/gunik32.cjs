#!/usr/bin/env node
// node tests/gunik32.cjs dist/maps/iksan.js [--cpu]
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
 const all=[...byNumber25.values()].flat()
 const runs=all.filter(r=>r.gunik32||r.link28?.a.gunik32||r.link28?.b.gunik32)
 function each(r){if(r.gunik32)return r.gunik32;if(r.link28.a.gunik32)return r.link28.a.gunik32;const p=r.link28.b.gunik32;return {...p,start:p.start+r.link28.stop,stop:p.stop+r.link28.stop}}
 const roads=paintedRoads52.filter(r=>[2753,2745,2721,2901].includes(r.id))
 const props=[...stopIndex29.values()].filter(p=>p.form!=='pin'&&p.x< -4600&&p.x> -5100&&p.z>1640&&p.z<2000)
 // A tree in the lane can hide the bus even when its body and camera
 // clear every footprint. Keep the same eight mature trees on verges.
 for(const [x,z,r] of [[-4715.25, 1751.07, 2.02], [-4720.02, 1766.88, 2.15], [-4728.29, 1782.68, 1.55], [-4739.06, 1798.48, 1.69], [-4724.33, 1814.28, 2.17], [-4761.92, 1865.41, 2.1], [-4767.74, 1889.73, 2.33], [-4771.15, 1899.85, 2.24]]){
  assert(TREES.some(t=>t[0]===x&&t[1]===z&&t[2]===r))
  assert(!hitsLot(x,z,.74)&&!gunikHit79(x,z,1.55*r),[x,z].join())
  assert(!props.some(p=>hypot(p.x-x,p.z-z)<3))
  for(const {a,w,k,x:X,z:Z,u,v}of paintedRoads52){
   if(['path','steps','footway','cycleway','pedestrian'].includes(k)||x<X-24||x>u+24||z<Z-24||z>v+24)continue
   for(let i=2;i<a.length;i+=2){
    const dx=a[i]-a[i-2],dz=a[i+1]-a[i-1],u=x-a[i-2],v=z-a[i-1]
    const t=clamp((u*dx+v*dz)/(dx*dx+dz*dz||1),0,1)
    assert(hypot(u-t*dx,v-t*dz)>w*.5+1.55*r,'tree over road '+[x,z])
   }
  }
 }
 const log=[],clashes=[],seen=new Set()
 assert.equal(runs.length,15)
 assert.equal(new Set(runs.map(r=>r.no)).size,10)
 assert.equal(runs.filter(r=>each(r).merge).length,12)
 assert.equal(runs.filter(r=>each(r).extend).length,1)
 assert.equal(new Set(liveFleet25.map(v=>v.id)).size,liveFleet25.length)
 assert.equal(gap25,1500)
 for(const [id,n]of [['1049',12],['1052',11]]){
  const pole=stopIndex29.get('ISB30800'+id)
  assert.equal(pole.visits.length,n)
  assert(!gunikHit79(pole.x,pole.z,.38))
  for(const v of pole.visits){
   assert(!v.checkSide)
   const [x,z]=linePoint25(v.r,v.s),target=sectionGunik32(id==='1049'?856:857,id==='1049'?-11.85:11.85)
   assert(hypot(x-target[0],z-target[1])<.01)
  }
 }
 const back=byNumber25.get('108').find(r=>r.stops.some(v=>v[2]==='ISB308000904'))
 const ref=back.stops.find(q=>q[2]==='ISB308000904')[0]
 let south=1e3,north=1e3,reverse=0
 function side(x,z){
  const a=roads.find(r=>r.id===2745).a
  let dist=Infinity,side=0
  for(let i=2;i<a.length;i+=2){
   const u=x-a[i-2],v=z-a[i-1],dx=a[i]-a[i-2],dz=a[i+1]-a[i-1]
   const k=clamp((u*dx+v*dz)/(dx*dx+dz*dz),0,1)
   const d=hypot(u-dx*k,v-dz*k)
   if(d<dist){dist=d;side=(u*dz-v*dx)/hypot(dx,dz)}
  }
  return side
 }
 for(let s=ref-66;s<=ref;s+=.2){
  const [x,z,id]=linePoint25(back,s)
  if(id===2745&&z>1730&&z<1777)south=min(south,-side(x,z))
  if(z>1725&&z<1785){
   const p=linePoint25(back,s-4.7),q=linePoint25(back,s+4.7)
   const a=Math.atan2(q[1]-p[1],q[0]-p[0]),c=cos(a),v=sin(a)
   for(const u of [-5.16,-2.58,0,2.58,5.16])for(const k of [-1.25,0,1.25]){
    const X=x+c*u-v*k,Z=z+v*u+c*k
    assert(!hitsLot(X,Z,.025)&&paved(X,Z),'108 '+X+' '+Z)
    reverse++
   }
  }
 }
 let crossingLo=Infinity,crossingHi=-Infinity,delta=0
 let samples=0,off=0,cross=0,lots=0,closest=1000,near,step=0,bend=0,count=0
 function paved(x,z){
  if(gunikHit79(x,z))return true
  for(const r of roads){
   if(x<r.x-9||x>r.u+9||z<r.z-9||z>r.v+9)continue
   const a=r.a
   for(let i=2;i<a.length;i+=2){
    const A=a[i-2],B=a[i-1],dx=a[i]-A,dz=a[i+1]-B
    const k=clamp(((x-A)*dx+(z-B)*dz)/(dx*dx+dz*dz),0,1)
    if(hypot(x-A-dx*k,z-B-dz*k)<r.w/2)return true
   }
  }
  return false
 }
 function median(x,z){
  for(const {p,q,dx,dz,inv} of gunik79.grid.get(floor(x/32))||[]){
   if(gunik79.breaks.some(([t,w])=>abs((p.t+q.t)/2-t)<w))continue
   const u=x-p.x,v=z-p.z,k=clamp((u*dx+v*dz)*inv,0,1)
   if(hypot(u-k*dx,v-k*dz)<mix(p.med,q.med,k))return true
  }
  return false
 }
 for(const r of runs){
  const {a,b,east,start,stop,oldEnd,leg,merge,extend}=each(r)
  const raw=registry25.find(q=>q.id===r.id)
  const change=stop-start-(merge||extend?0:oldEnd-start)
  delta+=change
  log.push([r.no,r.id,east?'1049→0215':'1194→1052',+(stop-start).toFixed(3),+change.toFixed(3),merge?-1:0,extend?1:0])
  assert.equal(r.clock.length,r.stops.length-1)
  for(const [i,[s,name,id,seq]]of r.stops.entries()){
   assert.deepEqual([id,name],raw.stops[seq-1])
   if(i)assert(seq===r.stops[i-1][3]+1&&s>r.stops[i-1][0])
   if(i>0){
    const q=r.clock[i-1]
    assert(q.to===s&&q.from===r.stops[i-1][0])
    assert(busPose25(r.pool[0],q.arrive+1-r.phase))
    assert(abs(r.pool[0].s-s)<.001&&r.pool[0].next===name)
   }
  }
  assert.equal(r.pool.length,Math.ceil(r.duration/1500))
  const clock=r.clock.find(q=>abs(q.from-start)<.01)
  assert(abs(clock.to-stop)<.01)
  for(let time=clock.depart+.01;time<clock.arrive+7.99;time+=.1){
   const t=r.pool[0]
   assert(busPose25(t,time-r.phase))
   assert(t.s>=start-.001&&t.s<=stop+.001&&t.next===clock.next)
  }
  if(east)assert(each(r).ids.every(id=>id!==2923&&id!==2750))
  let old,pFail=0
  for(let s=max(0,start-(east?36:5));s<stop+(east?8:56);s+=.5){
   const [x,z,id]=linePoint25(r,s),p=linePoint25(r,s-4.7),q=linePoint25(r,s+4.7)
   const a=Math.atan2(q[1]-p[1],q[0]-p[0]),c=cos(a),v=sin(a),t={}
   placeBusFloor26(t,r,s,x,z,id)
   if(id===2745&&z>1730&&z<1777)north=min(north,side(x,z))
   if(east&&x>-4790&&x< -4740&&z>1908){
    const nearest=gunik79.rows.reduce((a,b)=>hypot(x-a.x,z-a.z)<hypot(x-b.x,z-b.z)?a:b)
    const u=x-nearest.x,v=z-nearest.z
    if(abs(nearest.nx*u+nearest.nz*v)<.32){
     const pos=nearest.t+u*nearest.nz-v*nearest.nx
     crossingLo=min(crossingLo,pos);crossingHi=max(crossingHi,pos)
    }
   }
   if(old){
    const shift=hypot(x-old.x,z-old.z,t.y-old.y),angle=abs(Math.atan2(sin(a-old.a),cos(a-old.a)))
    if(!seen.has(east)&&(shift>.72||angle>.093))console.log('sharp',r.no,s-start,shift,angle,x,z)
    step=max(step,shift);bend=max(bend,angle)
   }
   old={x,z,y:t.y,a}
   for(const u of [-5.16,-2.58,0,2.58,5.16])for(const k of [-1.25,0,1.25]){
    const X=x+c*u-v*k,Z=z+v*u+c*k
    const out=!paved(X,Z),med=median(X,Z),building=hitsLot(X,Z,.025)
    if((out||med||building)&&!seen.has(east)&&pFail++<30)console.log(out?'off':med?'median':'lot',r.no,(s-start).toFixed(2),X.toFixed(2),Z.toFixed(2),u,k)
    off+=+out;lots+=+building;cross+=+med;samples++
   }
   for(const p of props){
    const dx=p.x-x,dz=p.z-z
    const clear=hypot(max(0,abs(c*dx+v*dz)-5.16),max(0,abs(c*dz-v*dx)-1.25))
    if(clear<closest){closest=clear;near=[p.id,r.no,x,z]}
   }
   count++
  }
  seen.add(east)
 }
 for(let time=0;time<1500;time+=.25){
  const group=[]
  for(const r of runs)for(const t of r.pool){
   if(!busPose25(t,time)||t.s<each(r).start-30||t.s>each(r).stop+45)continue
   for(const q of group)if(intersects26(t,q))clashes.push([time,t.r.no,q.r.no,Math.round(t.x),Math.round(t.z)])
   group.push(t)
  }
 }
 const file=__dirname+'/../audit/gunik32.json'
 if(process.argv.includes('--write'))fs.writeFileSync(file,JSON.stringify(log,null,1)+'\n')
 else assert.deepEqual(log,JSON.parse(fs.readFileSync(file)))
 console.log({cpu,north,south,reverse,crossingLo,crossingHi,delta})
 console.table(log)
 console.log({count,samples,lots,off,cross,closest,near,step,bend,clashes:clashes.length,pool:liveFleet25.length,runs:all.length})
 assert.equal(off+cross+lots+clashes.length,0)
 assert(crossingLo<=crossingHi&&crossingLo>573&&crossingHi<608)
 assert(closest>.65&&step<.54&&bend<.105)
 assert(north>1.3&&south>1.3)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
