'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {displayWidths,edge,nearby}=require('./audit.cjs')
const D=require('./data/district.json'),ST=require('./data/streets.json')
const F=require('./data/fronts.json'),roofs=require('./data/roofs.json')
const width=displayWidths(D),source=D.roads.map(r=>r.slice(3)),links=D.links.slice()
const add=require('./east10.cjs')
add(D,ST,width,F,roofs)
const {held,reserved,passage,entry,fork,bays,cars}=ST.east10
const pairs=a=>Array.from({length:a.length/2},(_,j)=>a.slice(2*j,2*j+2))
const route=i=>pairs(D.roads[i][2])
const edges=pts=>pts.slice(1).map((pt,j)=>edge(pts[j],pt))
const body=(p,pts)=>({p,rim:edges([...pts,pts[0]])})
const lot=b=>body(b.slice(2,4),pairs(b[8]).slice(0,b[13]))
const lane=i=>width[i]??D.roads[i][5]
test('Yeongnang loop closes at its north entrance, T junction has a shared vertex',()=>{
 assert.deepEqual(route(726)[0],entry)
 assert.deepEqual(route(726).at(-1),entry)
 assert.deepEqual(route(230)[0],entry)
 assert.deepEqual(route(2324).at(-1),fork)
 assert.deepEqual(route(2304)[1],fork)
 assert.deepEqual(route(2448)[0],route(2268).at(-1))
 assert.deepEqual(route(2448).at(-1),route(2269)[0])
 assert.deepEqual([2282,2407,2283].map(lane),[19.6,19.6,19.6])
 assert.deepEqual(D.roads.map(r=>r.slice(3)),source)
 assert.deepEqual(D.links,links)
 assert.deepEqual(held,[176,190,2592,2599])
 assert(held.every(i=>!links.includes(i)&&!D.buildings[i][6]&&!D.buildings[i][1]))
 assert.throws(()=>add(D,ST,width,F,roofs),/영랑로/)
})
test('Street adjustments retain the 13 documented footprints and clear their edges',()=>{
 const conflicts=[[726,232],[2348,314],[2304,1097],[2304,1099],[2143,1454],[2431,1482],
  [2448,1518],[2448,1519],[2324,1585],[2431,1851],[2407,2528],[2407,2529],[2407,2533],
  [2304,1577],[2143,1533],[2143,1023],[2448,1592],[2448,0],[726,218]]
 for(const [i,j] of conflicts){
  assert(!held.includes(j))
  assert(nearby(edges(route(i)),lot(D.buildings[j])).gap>lane(i)/2,'R'+i+' B'+j)
 }
 for(const i of Object.keys(reserved))assert(width[i]>=3*D.roads[i][3]&&width[i]<D.roads[i][5])
 for(const i of Object.keys(passage))assert(width[i]>=2.2&&D.roads[i][3]===0)
})
test('Mugunghwa parking remains west of the travel lane and outside both apartment blocks',()=>{
 assert.equal(bays.length,10);assert.equal(cars.length,6)
 const occupied=bays.map(i=>{
  const [x,z,a]=F.bays[i],c=Math.cos(a),s=Math.sin(a)
  return body([x,z],[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+1.285*c*u-2.39*s*v,z+1.285*s*u+2.39*c*v]))
 })
 for(const [j,p] of occupied.entries()){
  for(const other of occupied.slice(0,j))assert(nearby(other.rim,p).gap>.02)
  for(const id of [232,236])assert(nearby(p.rim,lot(D.buildings[id])).gap>.05)
  for(const id of [230,726])assert(nearby(edges(route(id)),p).gap>lane(id)/2)
 }
})
