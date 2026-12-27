// Run with node tests/pyeongdong.cjs after assembling the Iksan map.
const plan = require('../detail/iksan13.json')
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
 return {pyeongdong13,paintPyeongdong13,buf,cityTiers,D,ST,F,TREES,routes,traffic,along,vehicleClips,widthOf,retiredParts,roadReviewHolds,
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

// Preserve the original source and both farm roads' connections. R2934
// joins the same outer lane twice. A single line intersection is insufficient.
const {crc32}=require('node:zlib')
const links=[2956,2931,2932,2933,2934,2935,2936,2938,2943,2952,2953,2957,2958,2959,2896]
const lots=[32676,32704,32952,32954,32955,32956,32957,32958,32965,32966]
assert.equal(crc32(JSON.stringify(links.map(i=>D.roads[i][2]))),1832031133)
assert.equal(crc32(JSON.stringify(lots.map(i=>D.buildings[i].slice(0,9)))),2252126589)
for(const i of lots)assert(!retiredParts.has(i)&&!roadReviewHolds.has(i),'missing B'+i)
for(const id of [2931,2934])assert(plan.paths[id],'missing update R'+id)
for(const id of links){
  const r=roads.get(id),source=D.roads[id],edit=plan.paths[id]
  assert.deepEqual(r.a,edit?edit.after:source[2],'displayed R'+id)
  if(edit)assert.deepEqual(edit.before,source[2])
  assert.equal(r.w,edit?.w??widthOf(...source))
}
for(const [id,start,end] of [[2931,2952,2959],[2932,2933,2896],[2933,2931,2932],
                             [2934,2935,2935],[2938,2943,2934],[2953,2957,2931]]){
  assert(distance(axis(id)[0],spans(axis(start)))<.001,'broken start R'+id)
  assert(distance(axis(id).at(-1),spans(axis(end)))<.001,'broken end R'+id)
}
for(const [id,neighbor] of [[2931,2936],[2934,2953]]){
  assert(spans(axis(id)).some(a=>spans(axis(neighbor)).some(b=>separation(a,b)<.001)),
    'lost R'+id+' / R'+neighbor)
}
for(const id of links.filter(i=>plan.paths[i])){
  const route=spans(axis(id)), radius=roads.get(id).w/2
  for(const [i,b] of D.buildings.entries()){
    if(b[2]<-5800||b[2]>-4700||b[3]<2520||b[3]>3340||retiredParts.has(i)||roadReviewHolds.has(i))continue
    const ring=points(b[8].slice(0,b[13]*2))
    // R2959 only changes at the farm entrance. B32960 is on the remote
    // unchanged factory frontage and remains an open review case.
    if(id===2959&&i===32960&&touches(route,ring,radius)){
      assert.deepEqual(roads.get(id).a.slice(-8),D.roads[id][2].slice(-8))
      assert(!touches(route.slice(0,-3),ring,radius))
      continue
    }
    assert(!touches(route,ring,radius),'R'+id+' touches B'+i)
  }
  for(const [items,margin]of [[TREES,.2],[F.parking,2.7],[F.bays,2.86]]){
    for(const p of items)if(p[0]>-5780&&p[0]<-4720&&p[1]>2560&&p[1]<3300)
      assert(distance(p,route)>radius+margin,'object on R'+id+' at '+p)
  }
}
// Validate actual normalized paths, not just labels or source route IDs.
const neighbors=[716,776,784,785,815]
assert.equal(crc32(JSON.stringify(neighbors.map(id=>ST.routes[id]))),2559500555)
for(const id of neighbors){
  const path=routes[id],a=ST.routes[id][4]
  assert.equal(traffic.filter(t=>t.path.id===id).length,({716:3,776:4,784:3,785:3,815:11})[id])
  // Muwang-ro follows the surveyed high-resolution lane, not the ST chord.
  if(id===784||id===785){
    assert.equal(path.a.length,818)
    continue
  }
  assert.equal(path.a.length,a.length/2-1)
  for(const [j,s] of path.a.entries()){
    assert.deepEqual([s.x,s.z],a.slice(2*j,2*j+2))
    assert(Math.hypot(s.x+s.dx*s.l-a[j*2+2],s.z+s.dz*s.l-a[j*2+3])<.001)
  }
}
for(const id of [2931,2934]){
  const near=spans(axis(id))
  for(const v of routes){
    for(const a of v.a){
      const x=a.x+a.dx*a.l,z=a.z+a.dz*a.l
      if(Math.min(x,a.x)>-5100||Math.max(x,a.x)<-5750||Math.min(z,a.z)>3220||Math.max(z,a.z)<2800)continue
      assert(near.every(b=>separation([[a.x,a.z],[x,z]],b)>20),'unexpected traffic V'+v.id+' near R'+id)
    }
  }
}

// The infield has a filled west disk and a separate short spur to the north lane.
const {pyeongdong13:detail,paintPyeongdong13,cityTiers,buf}=model
assert(detail,'farm detail failed its geometry guards')
const {yard,walks,fence,white}=detail
assert.deepEqual(detail.road.a,roads.get(2931).a)
assert.deepEqual(yard.circle,roads.get(2956).a)
assert.deepEqual(axis(2956)[0],axis(2956).at(-1))
assert.deepEqual(axis(2956)[24],axis(2957)[0])
assert.deepEqual(axis(2957).at(-1),axis(2958)[0])
assert.deepEqual(axis(2958).at(-1),axis(2956)[0])
assert.deepEqual(axis(2936).at(-1),axis(2934)[3])
assert.deepEqual(axis(2938).at(-1),axis(2934)[2])
assert.deepEqual(axis(2953)[1],axis(2934)[4])
assert.deepEqual(axis(2953).at(-1),axis(2931)[6])
assert.deepEqual(points(yard.drive)[0],axis(2956)[36])
assert.deepEqual(points(yard.drive).at(-1),axis(2958)[1])
assert.deepEqual(points(yard.drive)[1],[-5450.8229,2945.1374])
const area=Math.abs(spans(axis(2956)).reduce((sum,[[x,z],[u,v]])=>sum+x*v-z*u,0))/2
assert(Math.abs(area-4971.75)<1)
assert.deepEqual(ST.points.filter(([k,x,z])=>k==='crossing'&&distance([x,z],spans(axis(2931)))<5),[])

function painted(near,density){
  const fill=[],stack=[]
  const g={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()}}
  paintPyeongdong13(g,near,(a,w,c,closed=false)=>fill.push({a,w,c,closed}),density)
  assert.equal(stack.length,0)
  assert.equal(g.globalAlpha,1)
  return fill
}
assert.deepEqual(painted(()=>false,5),[])
const circle=painted(o=>o===yard,5)
assert.equal(circle.length,4)
assert(circle.some(p=>p.closed&&p.a===yard.circle&&p.c==='#c3c4bc'))
assert(circle.some(p=>p.a===yard.drive&&p.w===yard.w))
const gatePaint=painted(o=>o===detail.road,5)
assert.equal(gatePaint.length,9)
assert.equal(gatePaint.filter(p=>walks.includes(p.a)&&p.w===1.5).length,2)
assert.equal(gatePaint.filter(p=>white.includes(p.a)&&p.c==='#faf9ef'&&p.w>.10&&p.w<.15).length,5)
assert.equal(painted(o=>o===detail.road,.2).length,4)
assert.equal(fence.length,2)
const main=spans(axis(2931)),entrance=spans(axis(2953)),cross=spans(axis(2936))
for(const [paths,offset] of [[white,1.595],[walks,2.565],[fence,3.455]]){
  for(const path of paths){
    for(const p of points(path))assert(Math.abs(distance(p,main)-offset)<.04,'incorrect edge offset')
    for(const a of spans(points(path))){
      assert(cross.every(b=>separation(a,b)>2.4),'blocked south intersection')
      if(path!==white.at(-1))assert(entrance.every(b=>separation(a,b)>2.4),'blocked gate')
    }
  }
}
assert(Math.abs(Math.hypot(fence[0].at(-2)-fence[1][0],fence[0].at(-1)-fence[1][1])-8)<.6)
// The actual 3D panels, including the two posts beside the opening, must
// stay outside the carriageway, perpendicular access and adjoining buildings.
const rails=fence.flatMap(p=>spans(points(p)))
let vertices=0
for(let i=cityTiers.bldEnd;i<cityTiers.propEnd;i+=9){
  const x=buf[i],z=buf[i+2]
  if(x< -5222||x> -5214||z<2950||z>3003)continue
  if(distance([x,z],rails)>.15)continue
  vertices++
  assert(distance([x,z],main)>3.3&&distance([x,z],entrance)>3.7)
}
assert(vertices>=1500,'missing 3D fence')
const check=[[spans(points(yard.drive)),yard.w/2],...walks.map(a=>[spans(points(a)),.79]),[rails,.14]]
for(const [i,b] of D.buildings.entries()){
  if(b[2]<-5810||b[2]>-5070||b[3]<2740||b[3]>3150||retiredParts.has(i)||roadReviewHolds.has(i))continue
  const ring=points(b[8].slice(0,b[13]*2))
  assert(!touches(spans([...ring,ring[0]]),axis(2956),0),'B'+i+' inside disk')
  for(const [line,r] of check)assert(!touches(line,ring,r),'B'+i+' crosses entrance detail')
}
console.log('Pyeongdong-ro 2-gil: track, markings, fence, walls, objects and route isolation passed')
