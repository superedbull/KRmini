// Run with node tests/madong16.cjs after assembling the Iksan map.
const plan = require('../detail/iksan16.json')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(__dirname+'/../dist/maps/iksan.js','utf8')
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

// Capture the same final centerlines as audit/geometry.cjs before the canvas pass.
assert(end>0)
const model = eval(engine.slice(0,end).replace('// Preserve the coverage of subpixel road paint at district scale.','return segments;')+`
 resize()
 city()
 const iter=streetPasses81(ctx,0,0,40000,true,1)
 let result
 do { result=iter.next() } while(!result.done)
 return {parkPath16,altitude,fineRoads,buf,cityTiers,D,ST,F,TREES,routes,traffic,along,vehicleClips,widthOf,retiredParts,roadReviewHolds,
         roads:new Map(result.value.map(r=>[r.id,r]))}
})()`)
const {D,ST,F,TREES,routes,traffic,along,vehicleClips,widthOf,retiredParts,roadReviewHolds,roads}=model

// Distances to finite segments include the circular ends of painted roads.
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2))
const spans=p=>p.slice(1).map((b,i)=>[p[i],b])
const axis=id=>points(roads.get(id).a)
function gap([x,z],[u,v],[a,b]){
  const dx=a-u,dz=b-v
  const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-u-t*dx,z-v-t*dz)
}
function distance(p,line){
  let d=Infinity
  for(const [a,b] of line)d=Math.min(d,gap(p,a,b))
  return d
}
function side([x,z],[u,v],[a,b]){return (u-x)*(b-z)-(v-z)*(a-x)}
function separation([a,b],[c,d]){
  if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return 0
  return Math.min(gap(a,c,d),gap(b,c,d),gap(c,a,b),gap(d,a,b))
}
function touches(line,ring,radius){
  const edges=spans([...ring,ring[0]])
  for(const seg of line)for(const edge of edges)if(separation(seg,edge)<=radius)return true
  // The complete centerline could also lie inside the polygon.
  const [x,z]=line[0][0]
  let inside=false
  for(const [[a,b],[u,v]] of edges)
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
  return inside
}

const scope=[1438,186,2008,1526,1509,1511,1517,1542]
function visibleSegments(road){
 const p=road.profile
 if(!p)return spans(points(road.a))
 let a=[]
 for(let i=3;i<p.length;i+=3)if(Math.min(p[i-1],p[i+2])>0)a.push([p.slice(i-3,i-1),p.slice(i,i+2)])
 return a
}
function gapToEdge(x,z,r){
 if(!r.profile)return r.w/2-distance([x,z],spans(points(r.a)))
 const p=r.profile
 let inside=-Infinity
 for(let i=3;i<p.length;i+=3){
  const lo=p[i-1],hi=p[i+2]
  if(!lo||!hi)continue
  const dx=p[i]-p[i-3],dz=p[i+1]-p[i-2],u=x-p[i-3],v=z-p[i-2]
  const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz)))
  inside=Math.max(inside,(lo+t*(hi-lo))*.5-Math.hypot(u-dx*t,v-dz*t))
 }
 return inside
}
const connected=(a,b)=>a.some(s=>b.some(t=>separation(s,t)<.001))
const restored=id=>plan.paths[id]?spans(points(plan.paths[id].before)):visibleSegments(roads.get(id))
for(const id of scope){
 if(!plan.paths[id])continue
 const current=visibleSegments(roads.get(id)),before=restored(id)
 for(const [peer,r] of roads){
  if(peer===id||typeof peer!=='number'||!r.a)continue
  const prior=connected(before,restored(peer)),after=connected(current,visibleSegments(r))
  assert.equal(after,prior,'R'+id+' connectivity with R'+peer)
 }
}
const targets={
 1438:[20127,20128,20129,20146,20149,20150,20718,20727],
 186:[102,103,111,20146],
 2008:[20129],
 1526:[17099,17101,17102,17105,17108,17109,17119,17132,17134,17136,17137,17139,17141,17161,17162,17163,17166,17168,17169,17172,17174,17179,17204,17205,17206,17207,17208,17209,17210,17213,17214,17216,17223,17224,17226,17229,17230,17233,17235,17282,17283,17288,17309,17310,17313,17314,17315,17317,17318,17319,17755,17757,17758,17761,17762,17763,17764,17765,17766,17767,17769,17771,17772,17782],
 1509:[17122,17145,17146,17147,17148,17149,17150,17238,17244,17247,17248,17254,17255,17262,17263,17265,17269,17289,17290,17297],
 1511:[17084,17106,17108,17129,17130,17131,17132,17143,17153,17155,17156,17157,17159,17249,17252,17260,17266,17269,17270,17271,17272,17274,17276,17755,17773,17774,17782,17783,17786,17787,17788,17791,17805],
 1542:[17097,17099,17119,17122,17123,17126,17161,17188,17192,17214,17340,17341,17342,17343,17344],
 1517:[17217,17232,17243,17250],
}
for(const [i,x,z] of [[102,-1525.81,2153.62],[103,-1533.54,2155.89]]){
 assert.deepEqual(D.buildings[i].slice(2,4),[x,z])
 assert.equal(D.buildings[i][14],'마동 54-3')
}
for(const id of scope)if(plan.paths[id]){
 const r=roads.get(id),path=visibleSegments(r)
 for(const i of targets[id]){
  const b=D.buildings[i]
  assert(!retiredParts.has(i)&&!roadReviewHolds.has(i),'Unexpectedly hidden registry B'+i)
  const ring=points(b[8].slice(0,2*b[13]))
  assert(!touches(path,ring,0),'Axis enters B'+i)
  for(const [[x,z],[u,v]]of spans([...ring,ring[0]])){
   const n=Math.ceil(Math.hypot(x-u,z-v)*30)
   for(let j=0;j<n;j++)assert(gapToEdge(x+(u-x)*j/n,z+(v-z)*j/n,r)<0,'Paving enters B'+i)
  }
 }
}

const registry={217:1438,539:2008,270:1511,271:1511,272:1511,291:1542,277:1517}
for(const [id,change]of Object.entries(plan.paths)){
 if(!scope.includes(+id))continue
 const x=roads.get(+id)
 assert.deepEqual(D.roads[+id][2],change.before)
 assert.deepEqual(x.a,change.after)
 assert.equal(x.w,change.w??change.oldWidth)
 if(change.profile)assert.deepEqual(x.profile,change.profile)
}
for(const id of Object.keys(plan.guides).map(Number)){
 if(!registry[id])continue
 const r=routes[id],surface=roads.get(registry[id]),guide=plan.guides[id]
 assert.deepEqual(ST.routes[id],plan.routes[id])
 assert.deepEqual(r.a.map(p=>p.bound),guide[1])
 const path=spans(points(surface.a))
 const cars=traffic.filter(t=>t.path.id===id)
 assert(cars.length)
 let min=Infinity,blocked=0,kinks=0,clips=0
 for(const side of [-Math.abs(cars[0].shift),Math.abs(cars[0].shift)]){
  for(const p of r.a.slice(1)){
   const [x,z,a]=along(r,p.s-.001,side,true),[u,v,b]=along(r,p.s+.001,side,true)
   if(Math.hypot(x-u,z-v)>.01||Math.cos(b-a)<.9999)kinks++
  }
  for(let s=0;s<r.len+.1;s+=.1){
   const [x,z,a,stop]=along(r,s,side,true)
   if(stop)blocked++
   if(vehicleClips(x,z,a,false,false))clips++
   for(const q of [-2.225,2.225])for(const u of [-.915,.915]){
    const xx=x+q*Math.cos(a)-u*Math.sin(a),zz=z+q*Math.sin(a)+u*Math.cos(a)
    min=Math.min(min,gapToEdge(xx,zz,surface))
   }
  }
 }
 console.log(id,cars.length,r.len.toFixed(1),min.toFixed(3),{blocked,kinks,clips})
 assert(min>0&&!blocked&&!kinks&&!clips)
}

// Do not leave a trunk, paired parking spot or a car in a renewed lane.
for(const id of scope){
 const r=roads.get(id)
 for(const [x,z]of TREES)if(x>=r.x-10&&x<=r.u+10&&z>=r.z-10&&z<=r.v+10)
  assert(gapToEdge(x,z,r)<-.14,'Tree trunk at '+[x,z]+' R'+id)
 for(const [list,w,d] of [[F.bays,1.335,2.52],[F.parking,2.4,.99]]){
  for(const [x,z,a] of list){
   if(x<r.x-12||x>r.u+12||z<r.z-12||z>r.v+12)continue
   for(const s of [-1,0,1])for(const t of [-1,0,1]){
    const u=x+w*s*Math.cos(a)-d*t*Math.sin(a),v=z+w*s*Math.sin(a)+d*t*Math.cos(a)
    assert(gapToEdge(u,v,r)<0,'Bay/car on R'+id+' '+[x,z])
   }
  }
 }
}
for(const id of [1526,1509]){
 const r=roads.get(id),a=axis(id)
 const k=a.findIndex(([x,z])=>distance([x,z],visibleSegments(roads.get(1668)))<.001)
 assert(k>1)
 const i=id===1526?k:k-1
 const [x,z]=a[i],angle=Math.atan2(z-a[i-1][1],x-a[i-1][0])
 const t=Math.hypot(x-a[k][0],z-a[k][1])
 for(const s of [8.73-t,12.27-t])for(const d of [-3.27,3.27]){
  const u=x-s*Math.cos(angle)-d*Math.sin(angle),v=z-s*Math.sin(angle)+d*Math.cos(angle)
  assert(gapToEdge(u,v,r)>.1,'Crosswalk off R'+id)
  assert(gapToEdge(u,v,roads.get(1668))<0,'Crosswalk enters R1668')
 }
}
// Shop planters and awnings must stay out of both narrow industrial roads.
// Check the actual prop triangles between the building and foliage passes.
for(const id of [1526,1542]){
 const r=roads.get(id),buf=model.buf
 for(let j=model.cityTiers.bldEnd;j<model.cityTiers.propEnd;j+=9){
  const x=buf[j],z=buf[j+2]
  if(x<r.x-6||x>r.u+6||z<r.z-6||z>r.v+6)continue
  if(gapToEdge(x,z,r)>0)assert(buf[j+1]-model.altitude(x,z)>4.8,'Low prop '+[x,z]+' on R'+id)
 }
}

// Keep both stone bollards on the pedestrian segment and all vehicle paths clear.
const footway16=model.parkPath16
assert.equal(footway16.caps.length,2)
const route16=spans(points(footway16.path))
for(const p of footway16.caps)assert(distance(p,route16)<1.12)
for(const [i,r]of routes.entries())for(const e of r.a){
 if(Math.max(e.x,e.x+e.dx*e.l)<-1505||Math.min(e.x,e.x+e.dx*e.l)>-1430)continue
 const arc=[[e.x,e.z],[e.x+e.dx*e.l,e.z+e.dz*e.l]]
 for(const s of route16)assert(separation(arc,s)>2.4,'Inspect park route '+i)
}
