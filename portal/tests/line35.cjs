#!/usr/bin/env node
// node tests/line35.cjs dist/maps/iksan.js [--cpu]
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
 const roads=paintedRoads52.filter(r=>[0,1130,461,18,442,10].includes(r.id))
 const fine=process.argv.includes('--fine')
 const slices=fine?Array.from({length:33},(_,i)=>-5.16+10.32*i/32):[-5.16,-2.58,0,2.58,5.16]
 const road=id=>roads.find(r=>r.id===id)
 assert.equal(roads.length,6)
 const pole=id=>stopIndex29.get('ISB30800'+id)
 const checks=[
  ['0887','1005',['108']],
  ['0897','0393',['41-7']]
 ]
 assert.equal(pilotSite.arms.south.lanes.at(-1)[1],'L')
 assert.equal(pilotSite.arms.south.lanes.at(-1)[0],2.94)
 for(const id of [0,1130,18,442,461,10]){
  assert.deepEqual(road(id).a,sourcesI26.find(r=>r.id===id).a)
  if(id===18||id===442)assert(road(id).profile)
 }
 const targets=[],records=[],seen=new Set()
 const area=(x,z)=>x> -622&&x< -210&&z>311&&z<824||x> -2440&&x< -2050&&z> -260&&z<290
 const props=[...stopIndex29.values()].filter(p=>p.form!=='pin'&&area(p.x,p.z))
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
 let minWidth=1000,minPole=1e3,turn=0,step=0,off=0,lot=0,wrong=0,count=0,distance=0,near,forward=100
 const trees=TREES.filter(([x,z])=>area(x,z))
 let treeGap=1000,frames=0,leftLane=0,frontStep=0,edgeStep=0
 const closeTrees=new Set()
 assert.equal(new Set(liveFleet25.map(t=>t.id)).size,liveFleet25.length)
 assert.equal(gap25,1500)
 for(const [from,to,numbers] of checks)for(const no of numbers){
  const v=pole(from).visits.find(q=>q.no===no&&q.next?.[2]==='ISB30800'+to)
  assert(v?.leg,no+' '+from)
  const {leg,r}=v
  assert(!v.checkSide)
  if(no==='41-7'){
   assert(r.link28?.a.line35&&r.link28.portal>leg.to)
   for(const sibling of ['41-6','41-8','41-9']){
    const z=registry25.find(t=>t.no===sibling).stops
    const j=z.findIndex(q=>q[0]===pole(from).id)
    assert.deepEqual(z.slice(j-2,j+4).map(q=>q[0]),r.stops.filter(q=>q[3]>=48&&q[3]<=53).map(q=>q[2]))
   }
  }else assert(r.gunik32&&r.line35&&r.gunik32.stop<leg.from)
  const raw=registry25.find(q=>q.id===r.id)
  assert.deepEqual(raw.stops[v.seq-1],[pole(from).id,pole(from).title])
  assert.deepEqual(raw.stops[v.seq],[pole(to).id,pole(to).title])
  assert.equal(r.clock.length,r.stops.length-1)
  assert.equal(r.pool.length,Math.ceil(r.duration/1500))
  assert(r.stops.at(-1)[3]>v.seq+1)
  for(let j=0;j<r.clock.length;j++){
   const l=r.clock[j]
   assert.equal(l.from,r.stops[j][0])
   assert.equal(l.to,r.stops[j+1][0])
   if(j)assert(abs(l.depart-r.clock[j-1].arrive-8)<1e-6)
  }
  const start=leg.from,end=leg.to
  records.push([no,r.id,v.seq,from,to,+(end-start).toFixed(3),+(leg.depart-r.phase).toFixed(2)])
  targets.push({r,start,end,no,from})
  distance+=end-start
  const t=r.pool[0]
  for(let u=leg.depart+.001;u<leg.arrive+7.99;u+=.2){
   assert(busPose25(t,u-r.phase))
   assert(t.s>=start-.001&&t.s<=end+.001&&t.next===v.next[1])
  }
  let last,detail=0
  const path=[]
  for(let s=start-6;s<=min(end+6,r.length);s+=fine?.1:.5){
   const [x,z,id]=linePoint25(r,s),p=linePoint25(r,s-4.7),q=linePoint25(r,s+4.7)
   if(path.at(-1)!==id)path.push(id)
   const a=Math.atan2(q[1]-p[1],q[0]-p[0]),c=cos(a),v=sin(a),h={}
   placeBusFloor26(h,r,s,x,z,id)
   if(last){
    turn=max(turn,abs(Math.atan2(sin(a-last.a),cos(a-last.a))))
    const ds=hypot(x-last.x,z-last.z,h.y-last.y)
    step=max(step,ds)
    // New links use chord length. Prior sections use surveyed chainage
    // with a lateral offset; measure their two six-metre seams separately.
    const ds2=hypot(x-last.x,z-last.z)
    if(last.s>=start&&s<=end)frontStep=max(frontStep,ds2)
    else edgeStep=max(edgeStep,ds2)
    assert(abs(h.y-last.y)<.25)
   }
   last={x,z,y:h.y,a,s}
   if(id===0&&z>421||id===1130&&x< -420||id===10&&z>157||id===461&&x< -2172){
    const side=paved(x,z,id).sign*(id===1130||id===0?1:-1)
    forward=min(forward,side)
    if(side<1.25)wrong++
   }
   if(id===0&&z>401&&z<406){
    const [X,Z]=pilotSite.arms.south.node,c=pilotSite.x-X,d=pilotSite.z-Z
    assert(abs(((z-Z)*c-(x-X)*d)/hypot(c,d)-1.47)<.001)
    assert(paved(x,z,0).sign>1.25&&paved(x,z,0).sign<2.94-1.05)
    leftLane++
   }
   for(const u of slices)for(const k of [-1.25,0,1.25]){
    const X=x+c*u-v*k,Z=z+v*u+c*k
    const {best}=paved(X,Z),hit=hitsLot(X,Z,.025)
    if((best>0||hit)&&!seen.has(from)&&detail++<20)console.log(best>0?'off':'lot',no,id,+(s-start).toFixed(2),+X.toFixed(3),+Z.toFixed(3),+best.toFixed(3),u,k)
    minWidth=min(minWidth,-best)
    off+=+(best>0);lot+=+hit;count++
   }
   for(const [u,w] of trees){
    if(abs(u-x)>9||abs(w-z)>9)continue
    const dx=u-x,dz=w-z
    const clear=hypot(max(0,abs(c*dx+v*dz)-5.16),max(0,abs(c*dz-v*dx)-1.25))
    treeGap=min(treeGap,clear)
    if(clear<.33)closeTrees.add([u,w].join())
   }
   for(const p of props){
    const dx=p.x-x,dz=p.z-z
    const clear=hypot(max(0,abs(c*dx+v*dz)-5.16),max(0,abs(c*dz-v*dx)-1.25))
    if(clear<minPole){minPole=clear;near=[p.id,no,x,z]}
   }
  }
  console.log('visit',no,path,minWidth,minPole,treeGap)
  assert.deepEqual(path,from==='0887'?[0,1130]:[461,18,442,10])
  const vehicle={...r.pool[0],playback25:true,path:{},delay26:0,elapsed:undefined}
  mode='ride';focusCar=vehicle;eye={a:0,e:.187,zoom:1};rideDist=21;vehicleLook=0
  for(let k=0;k<(leg.arrive-leg.depart+7.9)*10;k++){
   simTime=leg.depart+k/10-r.phase
   assert(followVehicle25(vehicle,k?.1:0))
   assert(vehicle.y>=altitude(vehicle.x,vehicle.z))
   prepareCamera();busesNow26.length=0;busesNow26.push(vehicle);ptr=0;buses25()
   assert(ptr>0&&ptr<=buf.length)
   const [u,w]=project(vehicle.x,vehicle.y+1.65,vehicle.z)
   assert(u>0&&u<width&&w>0&&w<heightPx)
   frames++
  }
  seen.add(from)
 }
 const clashes=[]
 for(let time=0;time<1500;time+=.25){
  const group=[]
  for(const {r,start,end,no} of targets)for(const t of r.pool){
   if(!busPose25(t,time)||t.s<start-6||t.s>end+6)continue
   for(const q of group)if(intersects26(t,q))clashes.push([time,no,q.r.no,Math.round(t.x),Math.round(t.z)])
   group.push(t)
  }
 }
 console.log({treeGap,frames,closeTrees:[...closeTrees]})
 console.table(records)
 console.log({cpu,minWidth,minPole,near,step,turn,count,distance,off,lot,wrong,forward,clashes:clashes.length,pool:liveFleet25.length,runs:all.length})
 if(clashes.length)console.log('clashes',clashes.slice(0,4))
 assert.equal(off+lot+wrong+clashes.length,0)
 assert(turn<.08&&minWidth>.05&&leftLane>0)
 console.log({frontStep,edgeStep,leftLane})
 assert(frontStep<=(fine?.100001:.500001))
 assert(edgeStep<=(fine?.102:.51))
 assert(minPole>.90&&step<.54)
 assert(abs(distance-1197.072)<.003)
 assert.equal(records.length,2)
 assert(frames>1500&&treeGap>1)

}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
