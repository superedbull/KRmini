'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {edge,nearby}=require('./audit.cjs'),fix=require('./beach8.cjs')
const raw=require('./data/district.json'),street=require('./data/streets.json')
const D={...raw,roads:structuredClone(raw.roads)},ST={points:[],routes:structuredClone(street.routes)}
const F={parking:[],shops:require('./data/fronts.json').shops},W={}
fix(D,ST,W,F)
const area=ST.beach8
const {first,second,exit,east,entry,outer,inner,aisle,run,arch,west,front,bays,links,approach,depart,bay,gate,reverse}=area
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(2*i,2*i+2))
const line=i=>points(D.roads[i][2]),edges=p=>p.slice(1).map((q,i)=>edge(p[i],q))
const loop=p=>({p:p[0],rim:edges([...p,p[0]])})
function rectangle(x,z,a,w=2.45,d=1.31){
 const c=Math.cos(a),s=Math.sin(a)
 return loop([[-w,-d],[-w,d],[w,d],[w,-d]].map(([u,v])=>[x+c*u-s*v,z+s*u+c*v]))
}
const lots=D.buildings.flatMap((b,id)=>b[2]<1320||b[2]>1645||b[3]<282||b[3]>685?[]:
 [{id,...loop(points(b[8].slice(0,b[13]*2)))}])
test('Both entrances, exit and outer aisles meet real road nodes without moving any business',()=>{
 assert.deepEqual(D.links,raw.links)
 assert.deepEqual(D.buildings,raw.buildings)
 assert.deepEqual(Object.keys(W),['1872','1904'])
 assert(links.every((id,i)=>id===raw.roads.length+i))
 for(const [p,ids] of [[first,[1852,arch]],[second,[1852,entry]],[east,[1858,front]],[exit,[1824,run]]])
  for(const i of ids)assert(line(i).some(q=>String(q)===String(p)),'R'+i)
 for(const path of [[99,1872,1904,1858],[1852,arch,west,1872],[west,front,1858],[entry,outer,aisle,inner,run,1824]])
  for(let i=1;i<path.length;i++)assert(line(path[i-1]).some(p=>line(path[i]).some(q=>String(q)===String(p))))
 assert.deepEqual(ST.routes[83][4].slice(0,6),D.roads[1877][2].slice(4,10))
 assert.equal(ST.routes.length,street.routes.length)
 assert.throws(()=>fix(D,ST,W,F),/재확인/)
})
test('Parking bays, approach widths and repaired restaurant exit clear the registered walls and one another',()=>{
 const parked=bays.map(([x,z,a],i)=>rectangle(x,z,a,2.45,area.special.includes(i)?1.77:1.31))
 const roads=[99,1852,1858,1872,1904,1877,1899,1824,2026,2115,...links]
 for(const i of roads){
  const rim=edges(line(i)),w=(W[i]??D.roads[i][5])/2
  for(const pt of area.trees)assert(nearby(rim,rectangle(...pt,0,.13,.13)).gap>w,'tree R'+i)
  for(const b of lots)assert(nearby(rim,b).gap>=w,'R'+i+' B'+b.id)
  for(const [k,b] of parked.entries())assert(nearby(rim,b).gap>=w,'R'+i+' bay '+k)
 }
 for(const [k,space] of parked.entries()){
  for(const b of lots)assert(nearby(space.rim,b).gap>0,'bay '+k+' B'+b.id)
  for(let i=0;i<k;i++)assert(nearby(space.rim,parked[i]).gap>0,'bay '+k+' overlaps '+i)
 }
 assert(area.cars.length===F.parking.length&&area.cars.length<bays.length)
 for(const [j,i] of area.cars.entries()){
  assert.deepEqual(F.parking[j].slice(0,2),bays[i].slice(0,2))
  assert(!area.special.includes(i))
 }
})
test('The car waits at the gate, occupies a reserved bay and leaves along the same curve without collisions',()=>{
 assert(approach.some(p=>String(p)===String(gate)))
 assert.deepEqual(approach.at(-1),bay.slice(0,2))
 assert.deepEqual(depart.slice(0,reverse+1),approach.slice(-reverse-1).reverse())
 assert(bays.some(p=>String(p.slice(0,2))===String(bay.slice(0,2))&&Math.abs(Math.sin(p[2]-bay[2]))<.001))
 assert(!F.parking.some(p=>String(p.slice(0,2))===String(bay.slice(0,2))))
 const code=fs.readFileSync(require.resolve('./parking8.js'),'utf8')
 const trip=vm.runInNewContext(code.split('const visitorParking=')[0]+'\nparkingTrip')(area)
 const phases=new Set(),obstacles=F.parking.map(([x,z,a])=>rectangle(x,z,a,2.3,.99))
 let prev
 for(let t=0;t<trip.leave;t+=.05){
  const v=trip.at(t),car=rectangle(v.x,v.z,v.a,2.33,1)
  phases.add(v.phase)
  if(prev&&prev.phase==='reverse'&&v.phase==='depart')assert(Math.cos(v.a-prev.a)>.99)
  prev=v
  for(const o of obstacles)if(Math.hypot(o.p[0]-v.x,o.p[1]-v.z)<9)assert(nearby(car.rim,o).gap>0,'parked car at '+t)
  for(const o of lots)if(Math.hypot(o.p[0]-v.x,o.p[1]-v.z)<80)assert(nearby(car.rim,o).gap>0,'building '+o.id)
  if(Math.hypot(v.x-gate[0],v.z-gate[1])<2.55)assert(v.raised>.99)
 }
 assert.deepEqual([...phases],['approach','gate','enter','park','reverse','depart'])
 const v=trip.at(trip.park)
 assert(Math.hypot(v.x-bay[0],v.z-bay[1])<.002&&Math.cos(v.a-bay[2])>.995)
})
test('The canopy, ramps and façades use finite terrain coordinates and the same store registration',()=>{
 const geometry=[],labels=[],shops=[],add=(...args)=>geometry.push(...args.flat(3))
 const scene=vm.runInNewContext(fs.readFileSync(require.resolve('./beach8.js'),'utf8')+'\nbeach8Street',{
  D,ST,F,sourceWidths:false,swatch:()=>2,altitude:(x,z)=>z/100,roofs:D.buildings.map(b=>b[4]+4),
  box:add,stroke3:add,quad:add,tri:add,join:add,sectionOf:()=>({l:6}),facadeKit:()=>[add,add,add,add],
  board:(e,u,y,w,h,d,m)=>labels.push(m.siteText),businessFronts:(p,r,i)=>shops.push(i)
 })
 for(const id of [13573,15888])assert(scene.shell(id))
 assert(!scene.shell(15879))
 assert.deepEqual(shops,[15888])
 assert(labels.includes('속초항아리물회')&&labels.includes('화장실'))
 scene.build()
 let depth=0
 const g={save(){depth++},restore(){depth--},fillRect:add,translate:add,rotate:add,beginPath(){},closePath(){},
  fillText(){},moveTo:add,lineTo:add,fill(){}}
 scene.ground(g)
 for(const density of [.5,1.1])scene.draw(g,(line,d,w)=>add(line,d,w),density)
 assert.equal(depth,0)
 assert(geometry.length>1000&&geometry.every(Number.isFinite))
})
