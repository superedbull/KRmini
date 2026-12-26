'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {edge,nearby}=require('./audit.cjs')
const D=require('./data/district.json'),ST=require('./data/streets.json'),F=require('./data/fronts.json')
const ROOFS=require('./data/roofs.json'),widths={}
const count=D.buildings.length,base=D.roads.length,stores=D.links.slice(),routes=structuredClone(ST.routes)
const add=require('./harbor9.cjs'),parking=F.parking.length
add(D,ST,widths,F,ROOFS)
const {entry,bypass,pier,loop,fish,links,bays,cars,ids,special,reserved,passage}=ST.harbor9
const pairs=p=>Array.from({length:p.length/2},(_,k)=>p.slice(k*2,k*2+2))
const route=i=>pairs(D.roads[i][2])
const sides=p=>p.slice(1).map((q,k)=>edge(p[k],q))
const footprint=(p,a)=>({p,rim:sides([...a,a[0]])})
function building(b){return footprint(b.slice(2,4),pairs(b[8]).slice(0,b[13]))}
function stall([x,z],j){
 const w=special.includes(j)?1.74:1.26
 return footprint([x,z],[[x-w,z-2.46],[x+w,z-2.46],[x+w,z+2.46],[x-w,z+2.46]])
}
test('A single junction feeds the return aisle, market apron and east stub',()=>{
 assert.deepEqual(links,[0,1,2,3,4].map(k=>base+k))
 for(const [a,b] of [[2242,entry],[2233,entry],[entry,loop],[entry,bypass],[bypass,pier],[loop,pier],[pier,fish],
   [pier,2426],[2426,698],[2312,2276],[2312,2384],[2276,2218],[2384,2294]]){
  assert(route(a).some(p=>route(b).some(q=>String(q)===String(p))),a+' '+b)
 }
 assert.deepEqual(ST.routes,routes)
 for(const id of links)assert.equal(D.roads[id][3],0)
 assert.throws(()=>add(D,ST,widths,F,ROOFS),/동명항/)
})
test('Two display volumes retain all original lots, shop links and roof indices',()=>{
 assert.deepEqual(ids,[count,count+1])
 assert.deepEqual(D.links,stores)
 assert.equal(stores.filter(i=>i===3506).length,19)
 for(const a of [F.roofs,ROOFS.form,ROOFS.index])assert.equal(a.length,count+2)
 for(const id of ids){
  const b=D.buildings[id]
  assert.equal(b[16],'')
  for(const [j,c] of D.buildings.entries())if(j!==id&&Math.hypot(c[2]-b[2],c[3]-b[3])<100){
   assert(nearby(building(b).rim,building(c)).gap>.5,'B'+j)
  }
 }
})
test('Parking stalls clear the island, neighbouring stalls, aisles and buildings',()=>{
 assert.equal(bays.length,86);assert.equal(cars.length,31);assert.equal(F.parking.length-parking,cars.length)
 assert.equal(special.length,3)
 assert(cars.every(k=>!special.includes(k)))
 const island=footprint([1401.18,-1861.8],[[1400.18,-1865.8],[1402.18,-1865.8],[1402.18,-1857.8],[1400.18,-1857.8]])
 const rows=bays.map(stall)
 const roads=[...links,698,2426,2242,2233].map(i=>[i,sides(route(i)),(widths[i]??D.roads[i][5])/2])
 for(const [k,row] of rows.entries()){
  for(const other of rows.slice(0,k))assert(nearby(row.rim,other).gap>.015,'bay '+k)
  assert(nearby(island.rim,row).gap>1.5)
  for(const [i,r,w] of roads)assert(nearby(r,row).gap>w,'R'+i+' bay '+k)
 }
 D.buildings.forEach((b,k)=>{
  if(b[2]<1240||b[2]>1560||b[3]<-1950||b[3]>-1660)return
  const lot=building(b)
  for(const row of rows)assert(nearby(row.rim,lot).gap>.1,'bay B'+k)
  for(const [i,r,w] of roads.slice(0,7))assert(nearby(r,lot).gap>w,'R'+i+' B'+k)
 })
})
test('New alley offsets clear opposite walls and do not lower lane count',()=>{
 for(const i of Object.keys(reserved))assert(widths[i]>=3*D.roads[i][3])
 for(const i of Object.keys(passage))assert(widths[i]>=2.2)
 for(const [i,ids] of [[2218,[3068,3075,3076,3110,3114,3120]],[1183,[2672,2675,2676,3650]]]){
  const edges=sides(route(i))
  for(const j of ids){
   const d=nearby(edges,building(D.buildings[j])).gap
   assert(d>widths[i]/2&&d<D.roads[i][5]/2,'R'+i+' B'+j)
  }
 }
 for(const i of [2312,2276,2384,2349,2353]){
  const edges=sides(route(i))
  D.buildings.forEach((b,j)=>{
   if(edges.some(e=>Math.hypot(e.a[0]-b[2],e.a[1]-b[3])<e.len+60))
    assert(nearby(edges,building(b)).gap>widths[i]/2,'R'+i+' B'+j)
  })
 }
})
test('Six site shells, high detail paint and raw-width mode',()=>{
 const read=f=>fs.readFileSync(require.resolve(f),'utf8')
 const part=(f,a,b)=>{const src=read(f);return src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))}
 const marks=[],signs=[],noop=()=>{},put=(...v)=>marks.push(...v.flat(3))
 const env={D,ST,F,sourceWidths:false,swatch:()=>1,hypot:Math.hypot,altitude:()=>1,roofs:D.buildings.map(b=>b[4]+1),
  box:put,tri:put,quad:put,join:put,stroke3:put,silverPaint:1,board:(e,u,y,w,h,d,m)=>signs.push(m.index),businessFronts:noop}
 const code=part('../web/frontage.js','function sectionOf','function surface')+
  part('../web/architecture.js','function normalStrip','function styleFor')+
  part('../web/retail.js','function facadeKit','function storeShell')+read('./harbor9.js')
 const model=vm.runInNewContext(code+'\nharbor9Street',env)
 const g=new Proxy({},{get:(p,k)=>k==='fillRect'?put:noop})
 model.ground(g);model.draw(g,noop,1);model.build()
 for(const k of [...ids,3506,3653,2743,3672])assert.equal(model.shell(k),true)
 assert.equal(model.shell(2744),false)
 assert.deepEqual(signs,[3506,3653,3672])
 assert(marks.length>2000&&marks.every(Number.isFinite))
 marks.length=0;env.sourceWidths=true
 model.ground(g);model.build();model.draw(g,noop,1)
 assert.equal(marks.length,0)
})
