// Run with node tests/dongsan.cjs after assembling the Iksan map.
const plan = require('../detail/dongsan14.json')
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
 return {sourcesI26,paveI27,fineRoads,buf,cityTiers,D,ST,F,TREES,routes,traffic,along,vehicleClips,widthOf,retiredParts,roadReviewHolds,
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

// Keep the 13th release source geometry, widths, lots, and street connectivity.
// Fixed structures are validated from the generated vertices and the live tree list.
const {sourcesI26,paveI27,buf,cityTiers}=model
const keys=Object.keys(plan.paths).map(Number)
const lots=new Map()
for(const [id,b] of D.buildings.entries()){
 if(b[2]< -3210||b[2]> -1200||b[3]<3320||b[3]>5620||retiredParts.has(id)||roadReviewHolds.has(id))continue
 const ring=points(b[8].slice(0,b[13]*2))
 if(b[0]==='apartments'&&b[17]?.length)lots.set(id,b[17].filter(a=>a[0]===0).map(a=>points(a[2])))
 else lots.set(id,[ring])
}
for(const id of keys){
 const edit=plan.paths[id],source=D.roads[id],display=roads.get(id)
 assert.deepEqual(source[2],edit.before)
 const prior=id===1835?sourcesI26.find(t=>t.id===id):display
 assert.deepEqual(prior.a,edit.after)
 assert.deepEqual(display.a,paveI27(prior).a)
 assert.equal(source[1],edit.oldName)
 assert.equal(widthOf(...source),edit.oldWidth)
 assert.equal(display.w,id===2510?3:id===1376?9.08:edit.oldWidth)
 assert(id===2510?edit.w===3:id===1376?edit.w===9.08:!edit.w)
 if(id===1376){
   assert.deepEqual(display.profile,points(edit.after).flatMap(([x,z],j)=>[x,z,j<=12?5.68:9.08]))
   assert.equal(display.n,3)
   assert(TREES.some(([x,z,r])=>x===-1862.07&&z===3894.62&&r===2.41))
 }
 const next=spans(points(display.a)),prev=spans(points(edit.before))
 for(const [b,outlines] of lots){
  const ringHits=outlines.filter(ring=>next.some((seg,j)=>touches([seg],ring,id===1376&&j<12?2.84:display.w/2)))
  if(!ringHits.length)continue
  assert(ringHits.every(ring=>touches(prev,ring,edit.oldWidth/2)),'new conflict R'+id+' B'+b)
 }
 for(const [peer,r] of roads){
  if(peer===id||typeof peer!=='number'||!r.a)continue
  const companions=spans(points(plan.paths[peer]?.before||r.a))
  const current=spans(points(r.a))
  const connects=(a,b)=>a.some(e=>b.some(f=>separation(e,f)<.001))
  assert.equal(connects(next,current),connects(prev,companions),'connectivity R'+id+' R'+peer)
 }
}
const targets={2510:[30994,31001,31002,31004,31006,31010,31015],1835:[30913,30921,30931,30933,30934,30942,30943],2086:[31142,31153,31156,31158],1376:[18702,18703,18732,18733],2486:[31159,31160],2088:[19014],2093:[31193]}
for(const [id,ids] of Object.entries(targets)){
 if(!plan.paths[id])continue
 const a=spans(axis(+id)),w=roads.get(+id).w
 for(const i of ids){
  assert(lots.has(i),'missing B'+i)
  for(const ring of lots.get(i))assert(!touches(a,ring,w/2),'residual R'+id+' B'+i)
 }
}
if(plan.paths[1376]){
 const alignment=spans(axis(1376))
 assert(engine.includes('terraceAxis(dongAxis14)'))
 assert(engine.includes('lane(13,()=>1.51,white)'))
 assert.deepEqual(axis(1376).at(-1),points(D.roads[1376][2]).at(-1))
 assert.equal(traffic.filter(t=>t.path.id===176).length,5)
 let mesh=0
 for(let i=cityTiers.bldEnd;i<cityTiers.propEnd;i+=9){
   const x=buf[i],z=buf[i+2]
   if(x< -1890||x> -1800||z<3770||z>3898)continue
   assert(distance([x,z],alignment)>4.54,'new fence on R1376')
   mesh++
 }
 assert(mesh>250,'missing waterfront detail')
 for(const [x,z,r] of TREES){
   if(x< -1890||x> -1800||z<3770||z>3898)continue
   assert(distance([x,z],alignment)>4.54+r,'tree on R1376')
 }
}
assert.deepEqual(Object.keys(plan.routes),Object.keys(plan.guides))
const byRoute={467:1835,564:2086,565:2086,567:2088,570:2093,571:2093,574:2094,654:2486,176:1376,381:1667,662:2508}
for(const id of Object.keys(plan.guides).map(Number)){
 const route=routes[id],r=byRoute[id],cars=traffic.filter(v=>v.path.id===id),[guide,width]=plan.guides[id]
 assert.deepEqual(plan.routes[id],ST.routes[id])
 assert(cars.length)
 assert.equal(width.length,route.a.length)
 assert.equal(guide.length,2+2*width.length)
 const path=spans(axis(r))
 for(const [j,seg] of route.a.entries()){
  assert.deepEqual([seg.x,seg.z],guide.slice(2*j,2*j+2))
  assert.equal(seg.bound,width[j])
  assert(seg.bound>0)
  assert(distance([seg.x,seg.z],path)<.02)
  if(id===176&&j===14){
   for(const shift of [-1.35,1.35]){
    const [x,z]=along(route,seg.s+8,shift,true)
    assert(Math.abs(distance([x,z],path)-3)<.001)
   }
  }
  if(j>0)for(const shift of [-1.35,1.35]){
   const [x,z]=along(route,seg.s-.001,shift,true),[u,v]=along(route,seg.s+.001,shift,true)
   assert(Math.hypot(x-u,z-v)<.01,'jump on V'+id)
  }
 }
 for(const shift of new Set(cars.map(t=>t.shift))){
  let failures=[]
  for(let s=0;s<=route.len+.49;s+=.5){
   const [x,z,a,blocked]=along(route,s,shift,true)
   assert(!blocked&&distance([x,z],path)<roads.get(r).w/2-.95,'V'+id+' leaves R'+r)
   if(vehicleClips(x,z,a,false,false))failures.push([s,x,z])
  }
  assert(!failures.length,'V'+id+' clips walls '+JSON.stringify(failures.slice(0,3)))
 }
}
console.log('Dongsan: source, width, junction, walls, waterfront, vehicles passed')
