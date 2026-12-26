'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const data=require('./data/district.json'),streets=require('./data/streets.json')
const {nearby,edge}=require('./audit.cjs')
const fix=require('./west10.cjs')
const D={buildings:data.buildings.slice(),roads:structuredClone(data.roads),links:data.links}
for(const i of [9044,9049,10789])D.buildings[i]=structuredClone(data.buildings[i])
const ST={routes:structuredClone(streets.routes)},w={}
fix(D,ST,w)
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(2*i,2*i+2))
const edges=a=>points(a).slice(1).map((p,i)=>edge(a.slice(2*i,2*i+2),p))
test('Gyodong maintains source widths, labels and building outlines, preserving the shared turns',()=>{
 for(const [k,v] of Object.entries(w)){
  assert.deepEqual(D.roads[k].slice(3),data.roads[k].slice(3))
  assert(v>=3*D.roads[k][3]&&v<D.roads[k][5])
 }
 assert.equal(Object.keys(w).length,12)
 assert.equal(D.retiredBuildings,undefined)
 assert.equal(D.retiredRoads,undefined)
 for(const [i,lot,x,z] of ST.west10.shifts){
  assert(Math.hypot(x,z)<2.8)
  const b=D.buildings[i],old=data.buildings[i]
  assert.deepEqual(b[9],old[9])
  assert.equal(b[14],lot)
  assert(!D.links.includes(i))
  const lengths=b=>points(b[8]).map(([x,z],j,p)=>Math.hypot(x-p.at(j-1)[0],z-p.at(j-1)[1]))
  const prev=lengths(old)
  lengths(b).forEach((v,j)=>assert(Math.abs(v-prev[j])<.02))
 }
 const line=i=>D.roads[i][2]
 assert.deepEqual(line(1343).slice(0,2),line(1574).slice(-2))
 assert.deepEqual(line(1343).slice(0,2),line(1138).slice(0,2))
 assert.deepEqual(ST.routes[205][4],line(1343))
 assert.equal(ST.routes[205][2],w[1343])
 assert(points(line(1321)).some(p=>String(p)===String(line(1566).slice(0,2))))
 assert(points(line(1354)).some(p=>String(p)===String(line(1338).slice(-2))))
 assert.throws(()=>fix(D,ST,w))
})
test('All 19 retained blocks clear the adjusted carriageways at the western review sites',()=>{
 for(const i of [8968,8999,9009,9035,9044,9049,9089,9720,9966,10009,10010,10613,10789,10981,11044,11123,11212,11258,11264]){
  const b=D.buildings[i],lot={p:b.slice(2,4),rim:edges([...b[8],...b[8].slice(0,2)])}
  for(const [k,width] of Object.entries(w)){
   const gap=nearby(edges(D.roads[k][2]),lot).gap
   assert(gap>=width/2,'B'+i+' R'+k+' '+gap)
  }
 }
})
test('Five distinct frontage treatments and an entry crossing, disabled in source-width view',()=>{
 const signs=[],walls=new Set(),draws=[]
 const env={sourceWidths:false,D,roofs:D.buildings.map(b=>b[4]),swatch:x=>x,
  sectionOf:(p,i)=>({l:Math.hypot(...p[i].map((x,k)=>x-p[(i+1)%p.length][k]))}),
  surface:(e,u,y,W,h,m)=>{assert(W>0&&W<=e.l+.01&&Number.isFinite(y)&&h>0);walls.add(m)},
  board:(e,u,y,W,h,d,o)=>signs.push(o)}
 const code=fs.readFileSync(path.join(__dirname,'west10.js'),'utf8')
 const a=vm.runInNewContext(code+'\nwest10Street',env)
 const context={save(){},restore(){},translate(){},rotate(){},fillRect(...r){draws.push(r)}}
 a.build();a.draw(context,null,1)
 assert.deepEqual(signs.map(o=>o.index),[10613,10613,11044])
 assert(walls.size>=8);assert.equal(draws.length,7)
 env.sourceWidths=true
 a.build();a.draw(context,null,1)
 assert.equal(signs.length,3);assert.equal(draws.length,7)
})
