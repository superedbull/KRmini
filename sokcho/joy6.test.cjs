'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=require('./data/district.json'),street=require('./data/streets.json')
const {edge,nearby}=require('./audit.cjs'),fix=require('./joy6.cjs')
function distance({a,dir,L2},p){
 const x=p[0]-a[0],z=p[1]-a[1]
 const t=Math.max(0,Math.min(1,(x*dir[0]+z*dir[1])/L2))
 return Math.hypot(x-dir[0]*t,z-dir[1]*t)
}
const D={roads:structuredClone(source.roads),buildings:source.buildings,links:source.links}
const ST=structuredClone(street),widths={}
fix(D,ST,widths)
const {link,lane,signal,refs,reserved,trees}=ST.joy6
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2))
test('Joyang-ro passes two distinct side mouths and all route samples match the carriageway',()=>{
 const p=ST.routes[92][4]
 assert.deepEqual(ST.joy6.merged,[123])
 assert.equal(refs[92].length,p.length/2-1)
 assert.deepEqual(p.slice(-street.routes[92][4].length),street.routes[92][4])
 assert.deepEqual(p.slice(-2),ST.routes[153][4].slice(0,2))
 refs[92].forEach((r,i)=>{
  const [,,line,n]=D.roads[r-1],seg=p.slice(i*2,i*2+4)
  assert.equal(n,4)
  assert(line.some((_,j)=>j%2===0&&seg.every((x,k)=>line[j+k]===x)))
 })
 assert.deepEqual(D.roads[890][2].slice(-2),lane)
 assert.deepEqual(D.roads[863][2].slice(-2),signal)
 assert.deepEqual(D.roads[link][2],[...lane,...signal])
 const len=Math.hypot(signal[0]-lane[0],signal[1]-lane[1])
 assert(len>21.8&&len<22)
 assert.equal(ST.points.filter(([k,x,z])=>k==='traffic_signals'&&Math.hypot(signal[0]-x,signal[1]-z)<25).length,1)
 assert.throws(()=>fix(D,ST,widths))
})
test('The four corrected sections and new road clear buildings and street trees',()=>{
 const roads=[...Object.keys(reserved).map(Number),link].map(i=>{
  const [,,line,n,,raw]=D.roads[i],w=widths[i]??raw,p=points(line)
  assert(3.5*n<=w&&w<=raw)
  return {i,edges:p.slice(1).map((q,j)=>edge(p[j],q)),radius:w/2}
 })
 D.buildings.forEach((b,i)=>{
  const p=points(b[8].slice(0,2*b[13])),xs=p.map(t=>t[0]),zs=p.map(t=>t[1])
  if(Math.max(...xs)<-192||Math.min(...xs)>390||Math.max(...zs)<575||Math.min(...zs)>897)return
  const lot={p:b.slice(2,4),rim:p.map((q,j)=>edge(q,p[(j+1)%p.length]))}
  for(const road of roads)assert(nearby(road.edges,lot).gap>=road.radius,'R'+road.i+' B'+i)
 })
 assert.equal(trees.length,18)
 for(const p of trees)for(const road of roads)for(const e of road.edges)assert(distance(e,p)>road.radius+.25)
})
test('One mainline zebra, estate wall and school zone markings are confined to display mode',()=>{
 const js=require('node:fs').readFileSync(require('node:path').join(__dirname,'joy6.js'),'utf8')
 for(const sourceWidths of [false,true]){
  const signs=[],mesh=[],rects=[],texts=[]
  const layer=vm.runInNewContext(js+'\njoy6Street',{D,ST,sourceWidths,
   roofs:D.buildings.map(b=>b[4]),roadAsphalt:'#565d62',swatch:()=>1,altitude:(x,z)=>x*.005,
   sectionOf:(face,j)=>({l:Math.hypot(...face[j].map((v,k)=>v-face[(j+1)%face.length][k]))}),
   surface:(e,...p)=>mesh.push(...p),box:(...p)=>mesh.push(...p),
   board:(e,u,y,w,h,d,tag)=>{signs.push(tag.siteText);mesh.push(u,y,w,h,d)}})
  layer.build()
  assert(mesh.every(Number.isFinite))
  assert.deepEqual(signs,sourceWidths?[]:['부영2단지','201','KIM SU JUNG','온누리공인중개사'])
  const g={save(){},restore(){},translate(){},rotate(){},fillRect(...p){rects.push(p)},fillText(t){texts.push(t)}}
  const stroke=(p,d,w)=>mesh.push(...p,d,w)
  layer.draw(g,stroke,.55)
  assert.equal(rects.length,0)
  layer.draw(g,stroke,2)
  assert(mesh.every(Number.isFinite))
  assert.equal(rects.filter(r=>r[2]===3.84).length,sourceWidths?0:13)
  assert.equal(texts.length,sourceWidths?0:2)
 }
})
