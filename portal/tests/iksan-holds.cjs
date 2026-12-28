// Exercise both views of the generated Iksan map without a browser or network.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
if (!process.argv[2]) {
  for (const view of ['map', 'original']) {
    execFileSync(process.execPath, [__filename, view], {stdio:'inherit'})
  }
  process.exit(0)
}
const restoreLots = process.argv[2] === 'original'
const heldIds = new Set(JSON.parse(fs.readFileSync(__dirname+'/../audit/iksan.holds')).map(row=>row[0]))
const railIds=Object.keys(require('../audit/iksan18-rail.json')).map(Number)
const mohyeonIds=Object.keys(require('../audit/iksan19-mohyeon.json')).map(Number)
assert.deepEqual(mohyeonIds,[25416,25432,25441,27099,27100])
assert.deepEqual(railIds,[12524,13768])
const seonhwa28=[31655,31657,31662,32288,32291]
const seonhwa35=[31596,31597,31598,31599,31600]
for(const id of seonhwa35)assert(heldIds.has(id))
assert(heldIds.has(20277))
const shared37={4159:4158,10050:10049,19903:19902,26540:26541,35878:35877}
for(const i of Object.keys(shared37))assert(heldIds.has(+i))
assert.equal(heldIds.size,5+1+seonhwa35.length+53+3+railIds.length+mohyeonIds.length+seonhwa28.length+1)
assert(heldIds.has(31586))
for(const id of seonhwa28)assert(heldIds.has(id))
for(const id of mohyeonIds)assert(heldIds.has(id))
assert(!heldIds.has(28069))
assert(!heldIds.has(23389))
for(const i of [13969,13970,13971])assert(heldIds.has(i))
for(const id of railIds)assert(heldIds.has(id))
for(const i of [34040,34492,34811])assert(!heldIds.has(i))
assert.ok(!heldIds.has(25372))
for(const i of [25383,25384,25388])assert(heldIds.has(i))
assert.ok(!heldIds.has(20127) && !heldIds.has(27871) && !heldIds.has(34169))
for(const i of [31160,31162,19014,30822,30832])assert(heldIds.has(i))
const roads13 = require('../detail/iksan13.json')
const roads12 = require('../detail/iksan12.json')
const reviewedRoads9 = require('../detail/iksan9.json')
const moh10 = require('../detail/iksan10.json')
const reviewed = require('../detail/iksan8.json')
const engine = fs.readFileSync(__dirname+'/../dist/maps/iksan.js','utf8')
const end = engine.lastIndexOf('})();')
assert(end > 0)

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
const location={hash:'',search:restoreLots?'?footprints=1':''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks = String.raw`
{
  resize()
  city()
  assert.equal(hashText(JSON.stringify(gunikSource12)),2390896486)
  const lot12=D.buildings[31303]
  assert.equal(lot12===gunikSource12,restoreLots)
  if(!restoreLots){
    for(const [j,v] of gunikSource12[8].entries())
      assert(Math.abs(v-lot12[8][j]-(j%2?12.30:1.48))<1e-6)
    assert.deepEqual(lot12[9],gunikSource12[9])
    assert(occupiedLots.get(Math.floor(lot12[2]/32)*1024+Math.floor(lot12[3]/32)).some(o=>o.v===lot12[8]))
  }
  const stalls9=koatStalls9(Math.atan2(25,103))
  assert(stalls9.length>0 && stalls9.length<56,'parking clearance')
  console.log('east parking stalls',stalls9.length)
  const roads8=new Map(paintedRoads52.map(r=>[r.id,r]))
  for(const [id,p] of Object.entries({...reviewed.paths,...reviewedRoads9,...moh10.paths,...roads12.paths,...roads13.paths})){
    const r=roads8.get(+id)
    assert.deepEqual(D.roads[id][2],p.before)
    if(roads13.extends[id])assert.deepEqual(roads13.extends[id].before,p.after)
    const prev=roads13.extends[id]?.after??p.after
    if(!restoreLots&&(id==='1396'||id==='1869')){
      const amended=sindong19.paths[id]
      assert.deepEqual(amended.before,prev)
      assert.deepEqual(r.a,amended.after)
    }else if(id==='2747'||id==='3180'){
      assert.deepEqual(r.a,paveLane29({id:+id,a:prev}).a)
    }else if(id==='2903'){
      // The reviewed junction moved in v32. Only X at Z=1738.99 may
      // change and the new point must lie exactly on the paved R2745.
      const k=prev.findIndex((x,i)=>i%2&&Math.abs(x-1738.99)<.001)
      assert(k>0)
      const expected=prev.slice()
      expected[k-1]=-4696.1889648739
      assert.deepEqual(r.a,expected)
      assert(axisDistance8(r.a[k-1],r.a[k],roads8.get(2745))<.001)
    }else if(id==='3178'){
      assert.deepEqual(r.a.slice(0,-2),prev)
      assert.deepEqual(r.a.slice(-2),[-4745.702930127723,1835])
      assert(axisDistance8(...r.a.slice(-2),roads8.get(2745))<.001)
    }else assert.deepEqual(r.a,prev)
    assert.equal(r.w,p.w??p.oldWidth)
    assert.equal(r.name,p.name??p.oldName)
  }
  assert.equal(iksanPaint8.length,3)
  assert.equal(iksanPaint8.flatMap(r=>r.symbols).filter(s=>!s.diamond).length,6)
  function axisDistance8(x,z,r){
    let best=Infinity
    for(let i=2;i<r.a.length;i+=2){
      const u=r.a[i-2],v=r.a[i-1],dx=r.a[i]-u,dz=r.a[i+1]-v
      const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
      best=min(best,hypot(x-u-t*dx,z-v-t*dz))
    }
    return best
  }
  for(const [,,radius,x,z] of reviewed.yardTrees){
    assert(TREES.some(t=>t[0]===x&&t[1]===z&&t[2]===radius))
    assert(!hitsLot(x,z,radius))
    assert(axisDistance8(x,z,roads8.get(3178))>radius+2.84)
  }
  for(const [key,start,dx,dz,points]of reviewed.moves){
    const set=key==='trees'?TREES:F[key]
    for(const [u,v] of points){
      const x=u+dx,z=v+dz,pt=set.find(row=>row[0]===x&&row[1]===z)
      assert(pt,key+' '+start)
      assert(!(key==='trees'?hitsLot(x,z,.15):vehicleClips(x,z,pt[2]+(key==='bays'?PI/2:0),false,false)))
    }
  }
  // Both rotated grid crossings and both arterial ends must still meet.
  // An endpoint may lie between vertices on the unchanged target road.
  const joins10 = [
    [1701,[1705,2246,2246,2018,2256,1699,1695]],
    [2250,[2246,2246,2018]], [2247,[2018,1699]], [2256,[1701,1715]]
  ]
  for(const [id,joins] of joins10){
    const a=roads8.get(id).a
    assert.equal(a.length,joins.length*2)
    joins.forEach((target,n)=>{
      const d=axisDistance8(a[2*n],a[2*n+1],roads8.get(target))
      assert(d<.001,'R'+id+' joint '+n+' to R'+target+' gap '+d)
    })
  }
  const loop10=roads8.get(2246).a
  assert.deepEqual(loop10.slice(0,2),loop10.slice(-2))
  for(const [id,source] of Object.entries(moh10.routes)){
    const [points,limits]=moh10.guides[id]
    assert.deepEqual(ST.routes[id],source)
    assert.equal(limits.length,points.length/2-1)
    assert.equal(routes[id].a.length,limits.length)
    assert(limits.every(v=>v===1.17))
    routes[id].a.forEach((s,n)=>{
      assert.equal(s.bound,limits[n])
      assert.deepEqual([s.x,s.z],points.slice(2*n,2*n+2))
      assert(hypot(s.x+s.l*s.dx-points[2*n+2],s.z+s.l*s.dz-points[2*n+3])<.001)
      // Check both the lateral offset and the heading just across a joint.
      if(n)for(const side of [-1.35,1.35]){
        const [x,z,a]=along(routes[id],s.s-.001,side,true)
        const [X,Z,A]=along(routes[id],s.s+.001,side,true)
        assert(hypot(x-X,z-Z)<.01 && cos(a-A)>.9999,'V'+id+' kink '+n)
      }
    })
  }
  // Use the low-detail car rectangle in both directions, including the
  // outer corners that previously swung off the road at tight turns.
  for(const [id,rid] of [[767,2750],[819,2912],[400,1699],[545,2018]]){
    const route=routes[id],surface=roads8.get(rid)
    for(const side of [-1.35,1.35])for(let i=0;i<=ceil(route.len*10);i++){
      const s=min(i/10,route.len),[x,z,a,blocked]=along(route,s,side,true)
      assert(!blocked&&!vehicleClips(x,z,a,false,false))
      assert(axisDistance8(...along(route,s).slice(0,2),surface)<.001)
      for(const q of [-2.225,2.225])for(const u of [-.915,.915]){
        const d=axisDistance8(x+q*cos(a)-u*sin(a),z+q*sin(a)+u*cos(a),surface)
        assert(d<=surface.w/2,'V'+id+' at '+s)
      }
    }
  }
  // Original endpoints inside GIS footprints, and opposite junctions intact.
  for(const [id,foot,tail,drop] of [[2304,28227,1,0],[2578,27117,1,0],
    [2585,26710,1,1],[2628,33150,1,0],[2682,34281,1,0],[2909,32101,0,0]]){
    const src=D.roads[id][2], {a,w}=fineRoads.find(r=>r.id===id)
    assert.equal(w,widthOf(...D.roads[id]))
    const keep=2*(drop+1)
    assert.deepEqual(tail?a.slice(0,-2):a.slice(2),tail?src.slice(0,-keep):src.slice(keep))
    const [x,z]=tail?a.slice(-2):a.slice(0,2)
    const [u,v,m,n]=tail?src.slice(-keep-2,src.length-2*drop):src.slice(2*drop,2*drop+4)
    const dx=m-u,dz=n-v,len=Math.hypot(dx,dz)
    assert(Math.abs((x-u)*dz-(z-v)*dx)/len<1e-7)
    const t=((x-u)*dx+(z-v)*dz)/(len*len)
    assert(t>0&&t<1)
    const b=D.buildings[foot],q=b[8].slice(0,b[13]*2)
    let gap=Infinity
    for(let j=0;j<q.length;j+=2){
      const ax=q[j],az=q[j+1],dx=q[(j+2)%q.length]-ax,dz=q[(j+3)%q.length]-az
      const s=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)))
      gap=Math.min(gap,Math.hypot(x-ax-s*dx,z-az-s*dz))
    }
    assert(Math.abs(gap-w/2-.05)<1e-6,'cap R'+id)
  }
  assert.equal(roadReviewHolds.size, restoreLots ? 0 : heldIds.size)
  const visible = new Set(registry.map(p=>p.b))
  const stops = new Set(frontageRuns.flat().map(([i])=>i))
  const rows = facadeRows.filter(r=>heldIds.has(r.i))
  // Some lots have two facades and B34492 has none in the original map.
  // A global count would miss one extra facade masking another that vanished.
  const multiple=new Set([19014,31160,25565,26210,26239,26243,32103,30822,32288,32291,31598,26540])
  for (const i of heldIds) {
    const expected=!restoreLots||i===34492 ? 0 : multiple.has(i) ? 2 : 1
    assert.equal(rows.filter(r=>r.i===i).length,expected,'facade B'+i)
    const b=D.buildings[i], x=b[2], z=b[3]
    assert(!oldFootprints.has(b), 'Audit must keep original B'+i)
    assert.equal(heldOutlines.has(b),!restoreLots,'outline B'+i)
    assert.equal(visible.has(i),restoreLots,'search B'+i)
    assert.equal(stops.has(i),restoreLots,'walk B'+i)
    assert.equal(!!roadByBuilding[i],restoreLots,'frontage B'+i)
    // Replaced lots can share their old center with a new model or D.
    const lotCells=occupiedLots.get(Math.floor(x/32)*1024+Math.floor(z/32))||[]
    assert.equal(lotCells.some(lot=>lot.v===b[8]),restoreLots,'collision shape B'+i)
    if(shared37[i]){
      assert(hitsLot(x,z,.5),'retained host B'+shared37[i])
      if(!restoreLots)assert(lotCells.some(o=>o.v===D.buildings[shared37[i]][8]))
    }else if(i===20277){
      assert(hitsLot(x,z,.5),'one shared 76-14 kitchen remains')
      if(!restoreLots)assert(lotCells.some(o=>o.v===D.buildings[20276][8]))
    }else if(!koatRegistry9[i]||restoreLots)assert.equal(hitsLot(x,z,.5),restoreLots,'collision B'+i)
    cam={x,z,a:0,e:1.55,k:calcScale(64),px:0,py:0,lift:0}
    prepareCamera()
    const [px,py]=project(x,roofs[i],z)
    if(shared37[i]){
      const owner=buildingAt(px,py)
      if(restoreLots)assert([shared37[i],i].includes(owner))
      else assert.equal(owner,shared37[i])
    }else if(i===20277){
      const owner=buildingAt(px,py)
      if(restoreLots)assert([20276,20277].includes(owner))
      else assert.equal(owner,20276)
    }else if(i===32611){
      // D's taller, current roof covers the old shed center in both views.
      assert.equal(buildingAt(px,py),32588,'D roof over the historical outbuilding')
    }else assert.equal(buildingAt(px,py)===i,restoreLots,'pick B'+i)
  }
  if(!restoreLots)for(const [key,v] of Object.entries(koatWalls9)){
    if(key.startsWith('link'))continue
    assert(hitsLot((v[0]+v[4])/2,(v[1]+v[5])/2,.4),'campus '+key)
  }
  // A filtered stop must not silently redirect an existing road URL to another lot.
  sourceRuns.forEach((run,arg)=>{
    if(!run.some(([i])=>heldIds.has(i)))return
    run.forEach((row,j)=>{
      const key='road-'+arg+'-'+j
      const mapped=mapRoadStep(key,sourceRuns,frontageRuns)
      const index=Number(mapped.slice(('road-'+arg+'-').length))
      if(!restoreLots && heldIds.has(row[0]))assert.equal(index,-1)
      else {
        assert.equal(frontageRuns[arg][index],row)
        assert.equal(mapRoadStep(mapped,frontageRuns,sourceRuns),key)
      }
    })
  })
  console.log('Iksan',process.argv[2], 'lots',heldIds.size, 'facades',rows.length, 'visibility and road links passed')
}
`
try { eval(engine.slice(0,end)+checks+'\n})();') }
catch(err) { console.error(err.stack.slice(0,800)); process.exitCode=1 }
