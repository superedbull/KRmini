'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=require('./data/district.json'),street=require('./data/streets.json')
const {edge,nearby}=require('./audit.cjs'),fix=require('./central5.cjs')
const read=p=>require('node:fs').readFileSync(require('node:path').join(__dirname,p),'utf8')
const D={roads:structuredClone(source.roads),buildings:source.buildings,links:source.links}
const ST=structuredClone(street),widths={}
fix(D,ST,widths)
const {north,bank,rodeo,refs,links,old}=ST.central5
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2))
test('Five continuous routes share the 3, 4, 4 and 4 arms of the observed surface junctions',()=>{
 assert.equal(Object.keys(refs).length,5)
 const used=new Set(),arms=new Map()
 for(const [id,rr] of Object.entries(refs)){
  const p=ST.routes[id][4]
  assert.equal(p.length,rr.length*2+2)
  rr.forEach((ref,i)=>{
   const road=ref-1,seg=p.slice(2*i,2*i+4),line=D.roads[road][2]
   assert(line.some((_,j)=>j%2===0&&seg.every((x,k)=>line[j+k]===x)),road)
   assert(Math.hypot(seg[0]-seg[2],seg[1]-seg[3])>.1)
   used.add(road)
   for(const xy of points(seg))arms.set(String(xy),(arms.get(String(xy))||0)+1)
  })
 }
 assert(links.length===11&&links.every(id=>used.has(id)))
 assert.equal(arms.get(String(ST.central5.lot)),3) // fourth arm R1519 does not carry simulated traffic
 for(const [node,n] of [[north,3],[bank,4],[rodeo,4]]){
  assert.equal(arms.get(String(node)),n)
  assert(ST.points.some(([k,x,z])=>k==='traffic_signals'&&Math.hypot(node[0]-x,node[1]-z)<3))
 }
 assert.throws(()=>fix(D,ST,widths))
})
test('Only conflicting unnamed outlines are hidden and all 29 asphalt strips clear active footprints',()=>{
 const active=[...links,...Object.keys(widths).map(Number)]
 assert.equal(active.length,29)
 assert.equal(old.length,18)
 assert.deepEqual(D.retiredBuildings,old)
 const hit=new Set()
 const roads=active.map(id=>{
  const [, ,l,n,,raw]=D.roads[id],w=widths[id]??raw
  assert(n*(id===ST.central5.turn?3.2:3.5)<=w&&w<=raw)
  const p=points(l)
  return {id,edges:p.slice(1).map((q,j)=>edge(p[j],q)),radius:w/2}
 })
 D.buildings.forEach((b,i)=>{
  const p=points(b[8].slice(0,2*b[13])),xs=p.map(t=>t[0]),zs=p.map(t=>t[1])
  if(Math.max(...xs)<-330||Math.min(...xs)>275||Math.max(...zs)<-1210||Math.min(...zs)>-575)return
  const lot={p:b.slice(2,4),rim:p.map((q,j)=>edge(q,p[(j+1)%p.length]))}
  for(const {id,edges,radius} of roads){
   if(nearby(edges,lot).gap>=radius)continue
   assert(old.includes(i)&&id===934||old.includes(i)&&links.includes(id),'R'+id+' B'+i)
   assert(!D.links.includes(i)&&!b[1]&&!b[6])
   hit.add(i)
  }
 })
 assert.deepEqual(hit,new Set(old))
})
test('Rodeo gate has two visible faces, two raised signs and model-only school markings',()=>{
 for(const sourceWidths of [false,true]){
  const signs=[],mesh=[],marks=[]
  const layer=vm.runInNewContext(read('central5.js')+'\ncentral5Street',{D,ST,sourceWidths,
   roofs:{6857:15,6617:17},sectionOf:()=>({l:8}),surface(){},
   swatch:()=>1,altitude:(x,z)=>z*.01,
   box:(...p)=>mesh.push(...p),stroke3:(...p)=>mesh.push(...p.flat()),
   board:(e,u,y,w,h,d,tag)=>signs.push(tag.siteText)})
  layer.build()
  assert(mesh.every(Number.isFinite))
  assert.deepEqual(signs,sourceWidths?[]:['설악 Rodeo Street','설악 Rodeo Street','NEPA','T'])
  const g={save(){},restore(){},translate(){},rotate(){},fillRect(...p){marks.push(...p)}}
  layer.draw(g,()=>{},.55)
  assert.equal(marks.length,0)
  layer.draw(g,p=>marks.push(...p),2)
  assert(marks.every(Number.isFinite))
  assert(sourceWidths?!marks.length:marks.length>240)
 }
})
