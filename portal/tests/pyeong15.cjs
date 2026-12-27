// Run with node tests/pyeong15.cjs after assembling the Iksan map.
const plan = require('../detail/iksan15.json')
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
 buildCity14()
 const iter=streetPasses81(ctx,0,0,40000,true,1)
 let result
 do { result=iter.next() } while(!result.done)
 return {fineRoads,buf,cityTiers,D,ST,F,TREES,routes,traffic,along,vehicleClips,widthOf,retiredParts,roadReviewHolds,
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

const scope=[2272,2274,2402,2567,2625,2627,3247]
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
  if(id===2274&&peer===1489){
   assert(prior&&!after,'The east alley should meet Iksan-daero north of Iksan-daero 8-gil')
   assert(connected(current,visibleSegments(roads.get(2118))))
   assert(connected(visibleSegments(r),visibleSegments(roads.get(2118))))
  }else assert.equal(after,prior,'R'+id+' connectivity with R'+peer)
 }
}
if(plan.paths[2274]){
 const a=roads.get(2274),side=visibleSegments(a)
 const [east,west]=a.profile.map((v,j,p)=>j%3===2&&v===0?p.slice(j-2,j):null).filter(Boolean)
 assert(Math.hypot(east[0]-west[0],east[1]-west[1])>20)
 for(const point of [east,west])assert(distance(point,visibleSegments(roads.get(2272)))<.0001)
 assert(distance([(east[0]+west[0])/2,(east[1]+west[1])/2],side)>9,'false direct connection')
}
const targets={
 2272:[13734,13735,13745,13748,12379,12380,12383,12390,12398,12409,12415,12416,12417,12419,12451,12454,12466,12473,12474,12475,12477,12483,12484,12523,12525,12558,12690],
 2274:[12397,12398,12399,12400,12401,12402,12438,12462,12470,12499,12506],
 2402:[12689,12690],2567:[12389,12494],2625:[33258,33304,33305,33702,33741],
 2627:[33174,33293,33297,33298,33299,33300,33302,33304],3247:[33270]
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

const registry={698:2625,699:2625,700:2627}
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
 for(const side of [-1.35,1.35]){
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
