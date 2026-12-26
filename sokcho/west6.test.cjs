'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=require('./data/district.json'),street=require('./data/streets.json')
const {edge,nearby}=require('./audit.cjs'),fix=require('./west6.cjs')
const read=p=>require('node:fs').readFileSync(require('node:path').join(__dirname,p),'utf8')
const D={roads:structuredClone(source.roads),buildings:source.buildings.slice(),links:source.links}
for(const i of [10794,9122])D.buildings[i]=structuredClone(D.buildings[i])
const ST=structuredClone(street),widths={}
require('./central5.cjs')(D,ST,widths)
const previous=[53,115].map(id=>[id,ST.routes[id][4],ST.central5.refs[id]])
fix(D,ST,widths)
const {links,old,shifts,reserved,refs,cross,fork,merge,merged}=ST.west6
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2))
test('Gyodong junctions share vertices and retain the v5 Beonyeong / Subok routes',()=>{
 assert.deepEqual(merged,[99,196])
 assert.equal(links.length,4)
 const used=new Set(),arms=new Map()
 for(const [id,rr] of Object.entries(refs)){
  const p=ST.routes[id][4]
  assert.equal(p.length,rr.length*2+2)
  rr.forEach((ref,i)=>{
   const r=ref-1,seg=p.slice(2*i,2*i+4),line=D.roads[r][2]
   assert(line.some((_,j)=>j%2===0&&seg.every((x,k)=>line[j+k]===x)),r)
   assert(Math.hypot(seg[0]-seg[2],seg[1]-seg[3])>.1)
   used.add(r)
   for(const xy of points(seg))arms.set(String(xy),(arms.get(String(xy))||0)+1)
  })
 }
 for(const [id,p,rr] of previous){
  assert.deepEqual(ST.routes[id][4].slice(-p.length),p)
  assert.deepEqual(refs[id].slice(-rr.length),rr)
  assert.deepEqual(refs[id],ST.central5.refs[id])
 }
 assert(links.every(id=>used.has(id)))
 for(const [node,n] of [[cross,4],[fork,3]]){
  assert.equal(arms.get(String(node)),n)
  assert(ST.points.some(([k,x,z])=>k==='traffic_signals'&&x===node[0]&&z===node[1]))
 }
 const slip=D.roads[1575]
 assert.deepEqual(slip.slice(3,5),[1,1])
 assert.deepEqual(slip[2].slice(-2),merge)
 assert.equal(arms.get(String(slip[2].slice(0,2))),2)
 assert.equal(arms.get(String(merge)),2)
 assert(!used.has(1575))
 assert.throws(()=>fix(D,ST,widths))
})
test('21 model carriageways clear registered shapes and the 103 alley preserves both building footprints',()=>{
 assert.equal(old.length,16)
 assert.equal(D.buildings.length,source.buildings.length)
 for(const [id,lot,x,z] of shifts){
  const b=D.buildings[id],orig=source.buildings[id]
  assert.equal(b[14],lot)
  assert.deepEqual(b[9],orig[9])
  assert(Math.hypot(x,z)<2)
  b[8].forEach((p,j)=>assert(Math.abs(p-orig[8][j]-(j%2?z:x))<1e-5))
 }
 for(const i of old){
  assert(D.retiredBuildings.includes(i)&&!D.links.includes(i))
  assert(!D.buildings[i][1]&&!D.buildings[i][6])
 }
 const hit=new Set()
 const roads=[...links,...Object.keys(reserved).map(Number)].map(id=>{
  const [,,line,n,,raw]=D.roads[id],w=widths[id]??raw,p=points(line)
  assert(w>=3*n&&w<=raw)
  return {id,edges:p.slice(1).map((q,j)=>edge(p[j],q)),radius:w/2}
 })
 assert.equal(roads.length,21)
 D.buildings.forEach((b,i)=>{
  const p=points(b[8].slice(0,2*b[13])),xs=p.map(t=>t[0]),zs=p.map(t=>t[1])
  if(Math.max(...xs)<-615||Math.min(...xs)>-260||Math.max(...zs)<-950||Math.min(...zs)>-455)return
  const lot={p:b.slice(2,4),rim:p.map((q,j)=>edge(q,p[(j+1)%p.length]))}
  for(const {id,edges,radius} of roads){
   if(nearby(edges,lot).gap>=radius)continue
   assert(old.includes(i)||ST.central5.old.includes(i),'R'+id+' B'+i)
   if(old.includes(i))hit.add(i)
  }
 })
 assert.deepEqual(hit,new Set(old))
})
test('Five surveyed frontages, the slip crossing and both guidance colours render at detailed scale only',()=>{
 for(const sourceWidths of [false,true]){
  const signs=[],mesh=[],marks=[],colors=new Set()
  const layer=vm.runInNewContext(read('west6.js')+'\nwest6Street',{D,ST,sourceWidths,
   roofs:D.buildings.map(b=>b[4]),roadAsphalt:'#565d62',swatch:()=>1,
   sectionOf:(face,j)=>({l:Math.hypot(...face[j].map((v,k)=>v-face[(j+1)%face.length][k]))}),
   surface:(e,...p)=>mesh.push(...p),
   board:(e,u,y,w,h,d,tag)=>{signs.push(tag.index);mesh.push(u,y,w,h,d)}})
  layer.build()
  assert(mesh.every(Number.isFinite))
  assert.deepEqual(new Set(signs),new Set(sourceWidths?[]:[9093,10751,11238,11310,11086]))
  const g={save(){},restore(){},translate(){},rotate(){},fillRect(...p){marks.push(...p)},fillText(){}}
  const stroke=(p,d,w,col)=>{marks.push(...p,d,w);colors.add(col)}
  layer.draw(g,stroke,.55)
  assert.equal(marks.length,0)
  layer.draw(g,stroke,2)
  assert(marks.every(Number.isFinite))
  assert(sourceWidths?!marks.length:colors.has('#85c19b')&&colors.has('#da88a2'))
 }
})
