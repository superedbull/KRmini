// Run with node tests/hanaro17.cjs after assembling the Iksan map.
const plan = require('../detail/iksan17.json')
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
const restore=process.argv.includes('--original')
const location={hash:'',search:restore?'?footprints=1':''}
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
 return {hanaroInk17,alongRail,railAt,altitude,fineRoads,buf,cityTiers,D,ST,F,TREES,routes,traffic,along,vehicleClips,widthOf,retiredParts,roadReviewHolds,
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

const scope=[1614,2076]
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
const records=require('../audit/iksan17-hanaro.json')
for(const [key,sig] of Object.entries(records)){
 const b=D.buildings[key],i=+key
 assert(!retiredParts.has(i))
 assert.equal(roadReviewHolds.has(i),!restore,'Original view of B'+key)
 assert.deepEqual([0,1,2,3,5,7,8,13,14,15,16].map(n=>b[n]),sig)
}
const {hanaroInk17,alongRail,railAt,altitude}=model
const targets={1614:[30822,30832],2076:[18284,30619,30621,30628]}
for(const id of scope){
 const r=roads.get(id),path=visibleSegments(r)
 for(const i of targets[id]){
  const b=D.buildings[i],ring=points(b[8].slice(0,2*b[13]))
  assert(!touches(path,ring,0),'Axis enters B'+i)
  if(i===30822)continue // Historical outline remains in the audit.
  assert(!touches(path,ring,r.w*.5),'Paving enters B'+i)
 }
 const rail=alongRail(r.a),d=r.w*.5
 const heights=[]
 let grade=0,cross=0,breakMax=0
 for(let i=0;i<=Math.floor(rail.len*4);i++){
  const [x,z,u,v]=railAt(rail,i*.25)
  const y=altitude(x,z);heights.push(y)
  const l=altitude(x-v*d,z+u*d),b=altitude(x+v*d,z-u*d)
  if(i>=20)grade=Math.max(grade,Math.abs(y-heights[i-20])/5)
  if(i>=16)breakMax=Math.max(breakMax,Math.abs(y-2*heights[i-8]+heights[i-16]))
  cross=Math.max(cross,Math.abs(l-b)/r.w)
 }
 console.log('R'+id,{grade,cross,breakMax})
 assert(grade<.15&&cross<.04&&breakMax<(id===1614?.10:.16))
}
assert(Math.abs(altitude(-1203.527,3418.607)-22.27)<.025,'29#604F')
assert.equal(hanaroInk17.zebras.length,5)
for(const [i,[x,z,c,s]]of hanaroInk17.zebras.entries()){
 const r=roads.get([1903,1625,1614,1614,2076][i])
 for(const a of [-1.44,1.44])for(const b of [-2.295,2.295])
  assert(gapToEdge(x+c*a-s*b,z+s*a+c*b,r)>0,'Crossing off R'+r.id)
}
assert(Math.abs(hanaroInk17.stop[1]-3452.689)<.01)
const registry={349:1614,563:2076}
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
