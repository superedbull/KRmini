// Run with node tests/seonhwa9.cjs after assembling the Iksan map.
const plan = require('../detail/iksan12.json')
const version19=require('../detail/mohyeon19.json').paths
const baesan20=require('../detail/mohyeon18.json').paths[2009]
const seonhwa23=require('../detail/extra18.json').paths[1450]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const extensions=require('../detail/iksan13.json').extends
assert.deepEqual(Object.keys(extensions).map(Number),[1878,2288])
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'?{}:null,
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
 return {paveLane29,seonhwa12,paintSeonhwa12,crossings6,buf,cityTiers,D,ST,F,TREES,routes,traffic,along,vehicleClips,widthOf,retiredParts,roadReviewHolds,
         roads:new Map(result.value.map(r=>[r.id,r]))}
})()`)
const {D,ST,F,TREES,routes,traffic,along,vehicleClips,widthOf,retiredParts,roadReviewHolds,roads}=model

const edited = [1454,2011,2293,2294]
const reviewedRoads=[1454,1864,1866,1868,1875,1876,1877,1878,1879,2011,2288,2293,2294,2427,2747,2902,2974,3180]
assert.deepEqual(Object.keys(plan.paths).map(Number),reviewedRoads)
for(const list of [plan.guides,plan.routes])assert.deepEqual(Object.keys(list).map(Number),[224,225,766,818])
for(const id of reviewedRoads){
  const p=plan.paths[id]
  assert.deepEqual(D.roads[id][2],p.before)
  if(extensions[id])assert.deepEqual(extensions[id].before,p.after)
  assert.deepEqual(roads.get(id).a,model.paveLane29({id,a:extensions[id]?.after??p.after}).a)
  assert.equal(roads.get(id).w,p.w??p.oldWidth)
}
for(const [id,source] of Object.entries(plan.routes)){
  assert.deepEqual(ST.routes[id],source)
  const [a,limits]=plan.guides[id]
  assert.equal(limits.length,a.length/2-1)
  assert.equal(routes[id].a.length,limits.length)
  for(const [i,seg] of routes[id].a.entries()){
    assert.deepEqual([seg.x,seg.z],a.slice(2*i,2*i+2))
    assert.equal(seg.bound,limits[i])
  }
}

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

for(const id of edited){
  const {oldName,oldWidth,name}=plan.paths[id],r=roads.get(id),source=D.roads[id]
  assert.equal(source[1],oldName)
  assert.equal(widthOf(...source),oldWidth)
  assert.equal(r.name,name??oldName)
  assert(!r.profile&&!r.trail)
  assert.equal(r.w,id===2011?3.53:5.68)
  for(const [[x,z],[u,v]] of spans(axis(id))){
    assert(v>z&&(id===2011?u<x:u>x),'reversed span on R'+id)
    if(id===2293||id===2294)assert(Math.abs(Math.atan2(v-z,u-x)-.316)<.06,'east-west bend R'+id)
  }
}
// Keep the north end, the existing Seonhwa-ro 11-gil crossing and the
// outer ends of the arterial. The relocated three-way node is shared exactly.
assert.deepEqual(axis(2011)[0],[-3559.66,1209.15])
assert(axis(2011).some(([x,z])=>x===-3612.73&&z===1264.5))
assert.deepEqual(axis(2293)[0],[-3865.96,1248.73])
assert.deepEqual(axis(2294).at(-1),[-3484.59,1373.36])
assert.deepEqual(axis(2293).at(-1),axis(2294)[0])
const [junctionX,junctionZ]=axis(2294)[0]
assert(axis(2011).some(([x,z])=>x===junctionX&&z===junctionZ))
assert.deepEqual(axis(1454)[0],[-3897.98,1388.58])
assert.deepEqual(roads.get(1454).a.slice(-10),D.roads[1454][2].slice(-10))
assert(distance(axis(2011).at(-1),spans(axis(1454)))<.001)
for(const [id,neighbors] of [
  [2011,[1450,1453,1454,1455,1456,1623,1704]],
  [2293,[1451,1452,2009,2292]], [2294,[1450,1623,1644,2296]],
  [1454,[1450,1451,2019,2295]]
]){
  for(const other of neighbors){
    assert(spans(axis(id)).some(s=>spans(axis(other)).some(t=>separation(s,t)<.001)),
      'gap between R'+id+' and R'+other)
    if(!edited.includes(other)){
      const r=roads.get(other),source=D.roads[other]
      if([1644,2295,2296].includes(other)){
        const v=version19[other]
        assert.deepEqual(source[2],v.before,'original R'+other)
        assert.equal(widthOf(...source),v.oldWidth)
        assert.equal(source[1],v.oldName)
        assert.deepEqual(r.a,v.after,'edition 19 R'+other)
        assert.deepEqual(r.profile??null,v.profile??null)
        assert.equal(r.w,v.w)
        assert.equal(r.name,v.oldName)
        continue
      }
      if(other===2009){
        assert.deepEqual(source[2],baesan20.before,'original Baesan-ro 20-gil')
        assert.equal(widthOf(...source),baesan20.oldWidth)
        assert.equal(source[1],baesan20.oldName)
        assert.deepEqual(r.a,baesan20.after,'edition 18 Baesan-ro 20-gil')
        assert.deepEqual(r.profile,baesan20.profile)
        assert.equal(r.w,baesan20.w)
        assert.equal(r.name,baesan20.oldName)
        continue
      }
      if(other===1450){
        assert.deepEqual(source[2],seonhwa23.before,'original Seonhwa-ro 23-gil')
        assert.deepEqual(r.a,seonhwa23.after,'edition 17 Seonhwa-ro 23-gil')
      }else assert.deepEqual(r.a,source[2],'unrelated road R'+other)
      assert(!r.profile)
      assert.equal(r.w,widthOf(...source))
      assert.equal(r.name,source[1])
    }
  }
}

// Some unchanged roads share the actual source array. Compare with the last
// release, too, so an accidental in-place edit cannot pass both comparisons.
const nearby=[1450,1451,1452,1453,1455,1456,1623,1644,1704,2009,2019,2292,2295,2296]
const snapshot=nearby.map(id=>{const {name,a,w}=roads.get(id);return [id,name,[1450,2009,1644,2295,2296].includes(id)?D.roads[id][2]:a,[2009,1644,2295,2296].includes(id)?widthOf(...D.roads[id]):w]})
assert.equal(require('node:zlib').crc32(JSON.stringify(snapshot)),3789002480,'nearby roads changed')

// Screen the whole road, including line crossings between widely spaced
// vertices. The unchanged east end of R1454 has five known, separate cases.
const known=[25460,25621,25673,25674,25675]
// Excluding an unverified building must never make a crossing pass.
const reviewed=new Set([25560,25565,26209,26210,26239,26243,26244,26245,26246])
for(const i of [26268,26278,26272,26277,26327,26236]){
  assert(!roadReviewHolds.has(i)&&!retiredParts.has(i),'missing original building B'+i)
}
const candidates=D.buildings.flatMap((b,i)=>
  b[2]>-4000&&b[2]<-3300&&b[3]>1100&&b[3]<1650&&!retiredParts.has(i)
    ? [[i,points(b[8].slice(0,b[13]*2))]] : [])
const props=[]
const {buf,cityTiers}=model
for(let j=cityTiers.bldEnd;j<cityTiers.propEnd;j+=27){
  if(buf[j]<-3940||buf[j]>-3370||buf[j+2]<1170||buf[j+2]>1580)continue
  props.push([0,9,18].map(k=>[buf[j+k],buf[j+k+2]]))
}
for(const id of edited){
  const line=spans(axis(id)),radius=roads.get(id).w/2
  const contacts=candidates.filter(([,ring])=>touches(line,ring,radius)).map(([i])=>i)
  const hits=contacts.filter(i=>!roadReviewHolds.has(i))
  for(const i of contacts)if(roadReviewHolds.has(i)){
    assert((id===2293||id===2294)&&reviewed.has(i),'unexpected hold R'+id+' B'+i)
  }
  assert.deepEqual(hits,id===1454?known:[],'visible footprints on R'+id)
  if(id===2293)assert(roadReviewHolds.has(26239),'the 2010 record overlaps the garden and curb')
  for(const t of props)assert(!touches(line,t,radius),'fixed mesh on R'+id+' at '+t[0])
  for(const [items,pad] of [[TREES,.2],[F.parking,2.7],[F.bays,2.86]]){
    for(const p of items)if(p[0]>-3920&&p[0]<-3390&&p[1]>1190&&p[1]<1560)
      assert(distance(p,line)>radius+pad,'fixed object on R'+id+' at '+p)
  }
}

// Both lane directions and every corner must fit even where the path turns.
// Adjacent traffic must retain the source geometry if it has no new guide.
for(const id of [223,224,225,226]){
  const path=routes[id],road=id===223?1453:1454,line=spans(axis(road))
  const [a,limits]=plan.guides[id]||[ST.routes[id][4],null]
  if(limits){
    assert.deepEqual(limits,Array(a.length/2-1).fill(1.17))
  }
  const pts=points(a)
  assert.equal(path.a.length,pts.length-1)
  assert.deepEqual(traffic.filter(t=>t.path.id===id).map(t=>[t.sign,t.shift]),[[-1,-1.35]])
  for(const [j,s] of path.a.entries()){
    assert.deepEqual([s.x,s.z],pts[j])
    assert(Math.hypot(s.x+s.dx*s.l-pts[j+1][0],s.z+s.dz*s.l-pts[j+1][1])<.001)
    assert.equal(s.bound,limits?limits[j]:Infinity)
    assert(id===223?s.dx<0:s.dx>0)
    if(limits&&j)for(const side of [-1.35,1.35]){
      const [x,z,a]=along(path,s.s-.001,side,true),[X,Z,A]=along(path,s.s+.001,side,true)
      assert(Math.hypot(x-X,z-Z)<.01&&Math.cos(a-A)>.9999,'discontinuous turn V'+id)
    }
  }
  for(let j=0;j<=Math.ceil(path.len*20);j++){
    const s=Math.min(path.len,j/20)
    const center=along(path,s)
    assert(distance(center,line)<(limits ? .001 : .005),'axis V'+id)
    for(const side of [-1.35,1.35]){
      const [x,z,a,blocked]=along(path,s,side,true),c=Math.cos(a),d=Math.sin(a)
      assert((-(x-center[0])*d+(z-center[1])*c)*side>0,'wrong lane V'+id)
      assert(!blocked&&!vehicleClips(x,z,a,false,false),'blocked V'+id+' at '+s)
      for(const u of [-2.225,2.225])for(const v of [-.915,.915])
        assert(distance([x+u*c-v*d,z+u*d+v*c],line)<=roads.get(road).w/2,'off road V'+id+' at '+s)
    }
  }
}
// Test the actual generated coordinates, independently projecting the symbols
// into the tangent and right-hand normal of each junction approach.
const {seonhwa12,paintSeonhwa12,crossings6}=model
assert(seonhwa12,'missing R2293/2294 paint')
assert(!crossings6.some(p=>Math.hypot(p.x-junctionX,p.z-junctionZ)<10))
assert(!ST.points.some(([k,x,z])=>k==='crossing'&&Math.hypot(x-junctionX,z-junctionZ)<10))
const {markings}=seonhwa12
for(const id of [2293,2294]){
  const west=id===2293
  const items=markings.filter(m=>m.road.id===id)
  const of=kind=>items.filter(m=>m.kind===kind)
  const [[x,z],[u,v]]=west?axis(id).slice(-2):axis(id).slice(0,2)
  const len=Math.hypot(u-x,v-z),c=(u-x)/len,d=(v-z)/len
  const local=m=>points(m.path).map(([X,Z])=>[
    (X-junctionX)*c+(Z-junctionZ)*d,(Z-junctionZ)*c-(X-junctionX)*d])
  assert.equal(of('center').length,1); assert.equal(of('edge').length,2)
  assert.equal(of('stop').length,1); assert.equal(of('arrow').length,1)
  assert.equal(of('cross').length,west?0:5)
  const corner=candidates.find(([i])=>i===26236)[1]
  for(const item of items){
    assert.deepEqual(item.road.a,roads.get(id).a)
    assert(!touches(spans(points(item.path)),corner,.11),'paint hits B26236')
    for(const [a,t] of local(item)){
      assert(Math.abs(a)<len&&Math.abs(t)+item.width/2<2.84)
      assert(west?a< -2.9:a>2.99)
      if(item.kind==='edge')assert(Math.abs(Math.abs(t)-2.56)<.001)
      if(item.kind==='center')assert(Math.abs(t)<.001)
      if(item.kind==='arrow')assert(t>0,'both straight arrows belong to the eastbound lane')
      if(item.kind==='stop')assert((west?t>0:t<0)&&Math.abs(a-(west?-3.3:7.5))<.001)
      if(!west&&item.kind!=='cross')assert(a>6.6)
    }
  }
  const arrow=local(of('arrow')[0])
  assert(arrow.slice(1).every(([a])=>a<arrow[0][0]),'arrow must point east')
  for(const [j,bar] of of('cross').entries()){
    const corners=local(bar)
    assert.equal(corners.length,4)
    assert(Math.abs(corners[0][0]-3)<.001&&Math.abs(corners[1][0]-6.4)<.001)
    assert(Math.abs((corners[0][1]+corners[2][1])/2-(j-2)*.97)<.001)
  }
}
const colors=markings.filter(m=>m.kind==='center').map(m=>m.color)
assert.notEqual(colors[0],colors[1],'the western line is faded')
for(const density of [.2,.7,1.5,4]){
  for(const id of [2293,2294,1454]){
    const calls=[],stack=[]
    const g={lineCap:'round',globalAlpha:1,save(){stack.push([this.lineCap,this.globalAlpha])},
      restore(){[this.lineCap,this.globalAlpha]=stack.pop()}}
    paintSeonhwa12(g,r=>r.id===id,(path,w,color,fill)=>{
      assert(g.globalAlpha>0&&g.globalAlpha<=1)
      assert.equal(g.lineCap,'butt'); assert.equal(fill,w===0)
      calls.push(path)
    },density)
    assert.equal(stack.length,0); assert.equal(g.lineCap,'round'); assert.equal(g.globalAlpha,1)
    assert.deepEqual(calls,density<=.22?[]:markings.filter(m=>m.road.id===id).map(m=>m.path))
  }
}
console.log('Seonhwa-ro 9-gil: junctions, footprints, V223–226 and both paint directions passed')
