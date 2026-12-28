#!/usr/bin/env node
// node tests/line37.cjs dist/maps/iksan.js [--cpu]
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
 resize()
 const fast=process.argv.includes('--fast'),fine=process.argv.includes('--fine')
 if(!fast)buildCity14()
 indexStops29()
 const parts=byNumber25.get('31')
 const list=[...byNumber25.values()].flat()
 const pole=id=>stopIndex29.get('ISB30800'+id)
 const roads=paintedRoads52.filter(r=>[1901,2108,2114].includes(r.id))
 assert.deepEqual(parts.map(r=>[r.stops[0][3],r.stops.at(-1)[3]]),[[8,24],[25,41],[44,45]])
 assert.equal(new Set(liveFleet25.map(t=>t.id)).size,liveFleet25.length)
 assert.equal(gap25,1500)
 console.log({visits:list.reduce((n,r)=>n+r.stops.length,0),legs:list.reduce((n,r)=>n+r.clock.length,0),runs:list.length,pool:liveFleet25.length})
 const raw=registry25.find(q=>q.id==='ISB308000310')
 assert.equal(raw.stops.length,49)
 assert.equal(roads.length,3)
 for(const id of ['0159','0893','0320','0322']){
  const p=pole(id)
  const a=p.visits.filter(v=>v.no==='31')
  assert.equal(a.length,1)
  const v=a[0]
  assert(!v.checkSide)
  const [x,z]=linePoint25(v.r,v.s)
  assert(abs((p.z-z)*cos(p.a)-(p.x-x)*sin(p.a)-2.26)<.025)
  assert.equal(Boolean(v.leg),id!=='0159')
  assert.equal(Boolean(v.prev),id!=='0893')
 }
 assert.equal(departure29(pole('0159').visits.find(v=>v.no==='31')),null)
 for(const no of ['25','31']){
  assert(!byNumber25.get(no).some(r=>r.stops.some((p,i)=>p[2]===pole('0159').id&&r.stops[i+1]?.[2]===pole('0893').id)))

 }
 assert(!rideSection32('termin','25'))
 assert(!rideSection32('termout','25'))
 const props=[...stopIndex29.values()].filter(p=>p.form!=='pin'&&p.x> -3910&&p.x< -3470&&p.z>3150&&p.z<3540)
 const trees=TREES.filter(([x,z])=>x> -3910&&x< -3470&&z>3150&&z<3540)
 // Include mirrors, lamps and bumper overhang.
 const slices=fine?Array.from({length:33},(_,i)=>-5.2+10.4*i/32):[-5.2,-2.6,0,2.6,5.2]
 function paved(x,z,only){
  let best=1e3,sign=0,road
  for(const r of roads){
   if(only&&r.id!==only||x<r.x-11||x>r.u+11||z<r.z-11||z>r.v+11)continue
   const a=r.profile||r.a,n=r.profile?3:2
   for(let j=n;j<a.length;j+=n){
    const U=a[j-n],V=a[j-n+1],dx=a[j]-U,dz=a[j+1]-V
    const L=hypot(dx,dz),k=clamp(((x-U)*dx+(z-V)*dz)/(L*L),0,1)
    const w=(n===3?mix(a[j-1],a[j+2],k):r.w)*.5
    const d=hypot(x-U-k*dx,z-V-k*dz)-w
    if(d<best){best=d;sign=(dx*(z-V)-dz*(x-U))/L;road=r.id}
   }
  }
  return {best,sign,road}
 }
 const checks=[['termin',23,'0320','0159',418.491,85078,[2114,1901]],['termout',25,'0893','0322',497.003,85079,[2108,1901,2114]]]
 let total=0,iterations=0,frames=0
 for(const [name,seq,from,to,len,vehicle,expected]of checks){
  const v=pole(from).visits.find(v=>v.no==='31')
  const {r,leg}=v
  assert.equal(v.seq,seq)
  assert.equal(v.next[2],pole(to).id)
  assert.equal(r.id,raw.id)
  assert.equal(r.pool.length,1)
  assert.equal(r.pool[0].id,vehicle)
  assert(r.pool[0].r===r)
  const {a,b,start,stop}=r.line37
  assert.equal(start,leg.from);assert.equal(stop,leg.to)
  assert(abs(stop-start-len)<.0006)
  assert(abs(leg.arrive-leg.depart-(stop-start)/9.25-5)<.0001)
  assert.equal(r.stops.length-1,r.clock.length)
  assert.equal(r.duration,r.clock.at(-1).arrive+8)
  for(let j=0;j<r.clock.length;j++){
   const e=r.clock[j]
   const s=r.stops[j]
   assert.deepEqual(raw.stops[s[3]-1],[s[2],s[1]])
   assert.equal(e.from,s[0])
   assert.equal(e.to,r.stops[j+1][0])
   assert.equal(e.next,r.stops[j+1][1])
   assert.equal(s[3]+1,r.stops[j+1][3])
   if(j)assert(abs(e.depart-r.clock[j-1].arrive-8)<1e-6)
  }
  const prev=a||b
  const legshift=a?0:1
  for(let i=0;i<prev.clock.length;i++){
   const u=prev.clock[i],w=r.clock[i+legshift]
   assert(abs(u.depart-prev.phase-w.depart+r.phase)<1e-6&&abs(u.arrive-prev.phase-w.arrive+r.phase)<1e-6)
   assert(abs((u.to-u.from)-(w.to-w.from))<.00001)
   for(let d=u.from;d<=u.to;d+=1.5){
    const p=linePoint25(prev,d),q=linePoint25(r,d+(a?0:stop))
    assert(hypot(p[0]-q[0],p[1]-q[1])<.00001&&p[2]===q[2])
   }
  }
  let minWidth=1e3,poleGap=1e3,treeGap=1e3,turn=0,step=0,lot=0,wrong=0,count=0
  let nearGround=1e3,maxRaise=-1e3,lowest=1e3,highest=-1e3,highGrade=0,highBank=0,off=0,forward=1e3
  let last,prevOff,wheelLo=1e3,wheelHi=-1e3,lowBody=1e3
  const path=[],n=Math.ceil((stop-start)/(fine?.1:.5))
  for(let i=-12;i<=n+12;i++){
   const s=start+(stop-start)*i/n
   if(s<0||s>r.length)continue
   const [x,z,id]=linePoint25(r,s),p=linePoint25(r,s-4.7),q=linePoint25(r,s+4.7)
   if(path.at(-1)!==id)path.push(id)
   const angle=Math.atan2(q[1]-p[1],q[0]-p[0]),c=cos(angle),v=sin(angle),h={}
   placeBusFloor26(h,r,s,x,z,id)
   const deck=(u,k)=>{const X=x+c*u-v*k,Z=z+v*u+c*k;return altitude(X,Z)+overpassRise(X,Z,id)}
   const grade=clamp(h.slope??((deck(3.2,0)-deck(-3.2,0))/6.4),-.25,.25)
   const bank=h.slope!=null?0:clamp((deck(0,.9)-deck(0,-.9))/1.8,-.08,.08)
   highGrade=max(highGrade,abs(grade));highBank=max(highBank,abs(bank))
   nearGround=min(nearGround,h.y-altitude(x,z))
   maxRaise=max(maxRaise,h.y-altitude(x,z))
   if(last){
    turn=max(turn,abs(Math.atan2(sin(angle-last.a),cos(angle-last.a))))
    step=max(step,hypot(x-last.x,z-last.z,h.y-last.y))
   }
   last={x,z,y:h.y,a:angle,s}
   if(hypot(x+3713.54,z-3198.02)>20&&hypot(x+3840.70,z-3442.25)>20){
    const side=paved(x,z,id).sign*(id===2108?1:id===2114?(a?1:-1):(a?1:-1))
    forward=min(forward,side)
    if(side<1.25)wrong++
   }
   const ca=1/sqrt(1+grade*grade),sa=ca*grade,cb=1/sqrt(1+bank*bank),sb=cb*bank
   function raised(u,k,y){
    const V=cb*k-sb*y,Y=cb*y+sb*k,U=ca*u-sa*Y
    return h.y+sa*u+ca*Y-deck(U,V)
   }
   for(const u of [-3.267,3.193])for(const k of [-1.246,1.246]){
    const contact=raised(u,k,.004)
    wheelLo=min(wheelLo,contact);wheelHi=max(wheelHi,contact)
   }
   for(const u of slices)for(const k of [-1.5,0,1.5]){
    const X=x+c*u-v*k,Z=z+v*u+c*k
    const {best}=paved(X,Z),hit=hitsLot(X,Z,.025)
    if((best>0||hit)&&(!prevOff||s-prevOff>1)){prevOff=s;console.log(best>0?'off':'lot',id,+(s-start).toFixed(2),+X.toFixed(3),+Z.toFixed(3),+best.toFixed(3),u,k)}
    minWidth=min(minWidth,-best)
    off+=+(best>0);lot+=+hit;count++
    const gap=h.y+u*grade+k*bank-deck(u,k)
    lowBody=min(lowBody,raised(u,k,.193))
    lowest=min(lowest,gap)
    highest=max(highest,gap)
   }
   function clearance(X,Z){
    const dx=X-x,dz=Z-z
    return hypot(max(0,abs(c*dx+v*dz)-5.2),max(0,abs(c*dz-v*dx)-1.5))
   }
   for(const [u,w]of trees)treeGap=min(treeGap,clearance(u,w))
   for(const p of props)poleGap=min(poleGap,clearance(p.x,p.z))
  }
  total+=count
  console.log({name,path,len:stop-start,depart:leg.depart-r.phase,arrive:leg.arrive-r.phase,minWidth,poleGap,treeGap,turn,step,lot,off,wrong,forward,count,nearGround,maxRaise,lowest,highest,highGrade,highBank,wheelLo,wheelHi,lowBody})
  assert.deepEqual(path,expected)
  assert.equal(lot+off+wrong,0)
  assert(minWidth>.08&&poleGap>.7&&treeGap>1.5&&forward>1.6)
  assert(step<(fine?.106:.525)&&turn<(fine?.012:.054))
  assert(nearGround>.0339&&maxRaise<.0341)
  assert(highGrade<.115&&highBank<.04&&wheelLo>0&&wheelHi<.08&&lowBody>.15)
  const t=r.pool[0]
  for(let u=leg.depart+.001;u<leg.arrive+7.99;u+=.1){
   assert(busPose25(t,u-r.phase))
   assert(t.s>=leg.from-.001&&t.s<=leg.to+.001&&t.next===v.next[1])
   iterations++
  }
  if(fast)continue
  simTime=110
  assert(boardStop29(v));assert(mode==='ride'&&focusCar.routeNo25==='31')
  assert(abs(focusCar.s-leg.from)<.005)
  location.hash='#section-'+name+'_31'
  openingView()
  assert(mode==='ride'&&focusCar.routeNo25==='31'&&focusCar.playback25)
  assert(abs(focusCar.s-leg.from)<.005)
  const bus=focusCar
  eye.e=.187
  let old
  for(let k=0;k<(leg.arrive-leg.depart+7.9)*10;k++){
   simTime=leg.depart+k/10-bus.r.phase
   assert(followVehicle25(bus,k?.1:0))
   assert(bus.y>=altitude(bus.x,bus.z))
   if(old)assert(hypot(bus.x-old[0],bus.z-old[1])<1.3)
   old=[bus.x,bus.z]
   prepareCamera();busesNow26.length=0;busesNow26.push(bus);ptr=0;buses25()
   assert(ptr>0&&ptr<=buf.length)
   const [u,w]=project(bus.x,bus.y+1.65,bus.z)
   assert(u>0&&u<width&&w>0&&w<heightPx)
   frames++
  }
  simTime=leg.arrive+8.01-bus.r.phase
  // No automatic transfer, looping back or teleporting between the terminal platforms.
  if(a){
   assert(!followVehicle25(bus,.1))
   assert.equal(bus.next,pole('0159').title)
   assert(abs(bus.s-leg.to)<.001)
  }else{
   assert(followVehicle25(bus,.1))
   assert.equal(bus.next,r.stops[2][1])
   assert(abs(bus.s-leg.to)<.001)
  }
 }
 // Check that neighbouring services keep their original stopping points and
 // follow the same graded surface. They retain their original centrelines.
 let shared=0
 for(const [no,id,n]of [['1','0159',39],['25','0159',18],['1','0893',1],['25','0893',19],['109-1','0893',9]]){
  const {r,s:station}=pole(id).visits.find(v=>v.no===no&&v.seq===n)
  const [x,z]=linePoint25(r,station)
  const [X,Z]=id==='0893'?[-3849.686,3484.371]:[-3835.253,3416.903]
  assert(hypot(x-X,z-Z)<.004)
  let last
  for(let s=max(0,station-425);s<=min(r.length,station+425);s+=.25){
   const [u,v,road]=linePoint25(r,s)
   if(![1901,2108].includes(road)||v<3230||v>3520)continue
   const h={}
   placeBusFloor26(h,r,s,u,v,road)
   assert(abs(h.y-altitude(u,v)-.034)<.0001)
   if(last&&s-last.s<.26){
    assert(hypot(u-last.u,v-last.v,h.y-last.y)<.31)
    assert(abs(h.y-last.y)<.029)
   }
   last={u,v,y:h.y,s};shared++
  }
 }
 // The new departure leg on route 1 shifts the 25 cm sampling grid by a fraction of a step.
 assert.equal(shared,5315)
 let simultaneous=0
 for(let time=0;time<gap25;time+=.1){
  const a=parts[0].pool[0],b=parts[1].pool[0]
  if(!busPose25(a,time)||!busPose25(b,time)||a.s<parts[0].line37.start||b.s>parts[1].line37.stop)continue
  simultaneous++
  assert(!intersects26(a,b))
 }
 assert(simultaneous>400)
 console.log({cpu,total,frames,iterations,simultaneous,shared})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
