'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=require('./data/district.json'),street=require('./data/streets.json')
const {edge,nearby}=require('./audit.cjs'),fix=require('./north6.cjs')
const read=p=>require('node:fs').readFileSync(require('node:path').join(__dirname,p),'utf8')
const D={roads:structuredClone(source.roads),buildings:source.buildings,links:source.links}
const ST=structuredClone(street),widths={},F={parking:[]}
fix(D,ST,widths,F)
const {refs,merged,links,stadium,cross,dongmyeong,central,arm,bays}=ST.north6
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(2*i,2*i+2))
const edges=p=>p.slice(1).map((q,j)=>edge(p[j],q))
test('Signed traffic segments follow both existing bends, the reverse stub and the T rather than a stadium shortcut',()=>{
 assert.deepEqual(merged,[86,116,125])
 assert.deepEqual(links,[central,arm])
 assert.deepEqual(D.roads[2142],source.roads[2142])
 assert.deepEqual(D.roads[2171],source.roads[2171])
 assert(refs[159].includes(-2143)&&refs[98].includes(-arm-1)&&refs[103].includes(central+1))
 for(const [id,rr] of Object.entries(refs)){
  const a=points(ST.routes[id][4])
  assert.equal(a.length,rr.length+1)
  rr.forEach((ref,k)=>{
   const p=points(D.roads[Math.abs(ref)-1][2])
   if(ref<0)p.reverse()
   assert(p.some((q,j)=>String(q)===String(a[k])&&String(p[j+1])===String(a[k+1])),id+' '+ref)
   assert(edge(a[k],a[k+1]).len>.2)
  })
 }
 const trunk=points(ST.routes[159][4]).map(String)
 for(const p of [stadium,[240.45,-1579.57],[259.9,-1601.96],[309.07,-1698.3],dongmyeong])assert(trunk.includes(String(p)))
 assert.deepEqual(D.roads[central][2].slice(0,2),D.roads[1653][2].slice(-2))
 assert.deepEqual(D.roads[central][2].slice(-2),D.roads[1652][2].slice(0,2))
 assert.equal(D.roads[central][3],4)
 assert.throws(()=>fix(D,ST,widths,F))
})
test('Actual junction finder recognises the stadium, Dongmyeong and Yeongnang signals',()=>{
 const fineRoads=D.roads.map(([kind,name,a,n,one,w],i)=>({name,a,n,one,w:widths[i]??w}))
 const src=read('../web/junctions.js').split('function signalState')[0]
 const found=vm.runInNewContext(src+'\nlocateJunctions();crossings6',{ST,fineRoads,paint:x=>x,pilotArm:()=>null,
  ...Object.fromEntries(['abs','sin','cos','hypot','round','max'].map(k=>[k,Math[k]]))})
 for(const [[x,z],count] of [[stadium,5],[dongmyeong,4],[cross,3]]){
  const r=found.find(t=>t.x===x&&t.z===z)
  assert(r?.mark,[x,z].join())
  assert.equal(r.arms.length,count)
 }
})
test('Asphalt clears every registered footprint without removing homes, stores or the west bus shelter',()=>{
 assert(!D.retiredBuildings)
 const strips=[...links,...Object.keys(widths).map(Number),2477].map(id=>{
  const [,,a,n,,raw]=D.roads[id],w=widths[id]??raw,p=points(a)
  assert(w<=raw&&w>=3.5*n)
  return {id,parts:edges(p),w,x:Math.min(...p.map(t=>t[0])),u:Math.max(...p.map(t=>t[0])),
   z:Math.min(...p.map(t=>t[1])),v:Math.max(...p.map(t=>t[1]))}
 })
 let min=Infinity
 D.buildings.forEach((b,i)=>{
  const p=points(b[8].slice(0,2*b[13])),xs=p.map(t=>t[0]),zs=p.map(t=>t[1])
  const x=Math.min(...xs),u=Math.max(...xs),z=Math.min(...zs),v=Math.max(...zs)
  if(u<0||x>800||v< -3390||z> -1190)return
  const lot={p:b.slice(2,4),rim:edges([...p,p[0]])}
  for(const r of strips){
   if(r.x>u+15||r.u<x-15||r.z>v+15||r.v<z-15)continue
   const gap=nearby(r.parts,lot).gap-r.w/2
   assert(gap>=0,'B'+i+' R'+r.id+' '+gap)
   if(r.id!==2477)min=Math.min(min,gap)
  }
  if(u<510||x>580||v< -2746||z> -2660)return
  for(const [cx,cz,a] of bays){
   const c=Math.cos(a),s=Math.sin(a)
   const corners=[[-2.43,-1.31],[-2.43,1.31],[2.43,1.31],[2.43,-1.31],[-2.43,-1.31]]
   assert(nearby(edges(corners.map(([d,k])=>[cx+c*d-s*k,cz+s*d+c*k])),lot).gap>0,'parking B'+i)
  }
 })
 assert(min>=.3)
 assert.equal(bays.length,32)
 assert(F.parking.length>0&&F.parking.length<bays.length)
})
test('Checked frontage signs use the existing buildings; surface markings and posts respect source width mode',()=>{
 for(const sourceWidths of [false,true]){
  const signs=[],mesh=[],paint=[],collect=(...p)=>mesh.push(...p.flat(3))
  const lib=read('../web/frontage.js'),section=lib.slice(lib.indexOf('function sectionOf('),lib.indexOf('function surface('))
  const layer=vm.runInNewContext(section+read('north6.js')+'\nnorth6Street',{D,ST,sourceWidths,roadAsphalt:'#565d62',
   roofs:D.buildings.map(b=>b[4]+3),swatch:()=>1,altitude:()=>3,hypot:Math.hypot,
   box:collect,stroke3:collect,join:collect,tri:collect,surface:()=>{},facadeKit:()=>[collect,collect,null,collect],
   board:(e,u,y,w,h,out,tag)=>signs.push([tag.index,tag.siteText])})
  const g={save(){},restore(){},translate(){},rotate(){},fillRect(...p){paint.push(...p)}}
  layer.draw(g,a=>paint.push(...a),.55)
  assert.equal(paint.length,0)
  layer.draw(g,a=>paint.push(...a),2)
  layer.build()
  assert(sourceWidths?!paint.length&&!mesh.length:paint.length>200&&mesh.length>300)
  for(const i of [1311,1559,3616,3666])assert(layer.shell(i))
  assert(!layer.shell(3609))
  assert(mesh.every(Number.isFinite)&&paint.every(Number.isFinite))
  for(const [id,name] of [[1311,'버스정류장'],[1559,'bhc'],[3616,'순복음제일교회']])assert(signs.some(([i,text])=>i===id&&text===name))
 }
})
