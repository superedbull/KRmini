'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const {edge,nearby}=require('./audit.cjs'),raw=require('./data/district.json')
const D=structuredClone(raw),ST=structuredClone(require('./data/streets.json')),F={parking:[]},widths={}
require('./align.cjs')(D,ST,widths)
const before=structuredClone(ST.routes),retired=D.retiredBuildings.slice(),fix=require('./north8.cjs')
fix(D,ST,widths,F)
const {bays,west,main,garage,court,rear,gate,links,reserved,passage}=ST.north8
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(2*i,2*i+2))
const path=i=>points(D.roads[i][2])
const segments=p=>p.slice(1).map((q,i)=>edge(p[i],q))
const rim=p=>segments([...p,p[0]])
function lot(i){
 const b=D.buildings[i]
 return {p:b.slice(2,4),rim:rim(points(b[8]).slice(0,b[13]))}
}
function bay([x,z,a]){
 const c=Math.cos(a),s=Math.sin(a)
 return {p:[x,z],rim:rim([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+2.45*u*c-1.23*v*s,z+2.45*u*s+1.23*v*c]))}
}
test('Terminal west connection, café branch, two separate driveways and alley junctions',()=>{
 for(const [i,j] of [[2439,west],[2291,west],[west,2286],[west,2294],[2294,2287],[2331,2286],[2286,2332],[2332,2393],
   [1512,2322],[2377,2322],[2322,2378],[2378,2323],[2323,2146],[491,303],[2433,rear],[main,garage],[main,court]]){
  assert(path(i).some(p=>path(j).some(q=>String(q)===String(p))),i+' '+j)
 }
 assert.deepEqual(path(main).at(-1),gate)
 assert(nearby(segments(path(main)),{p:path(2209)[0],rim:segments(path(2209))}).gap<.01)
 for(const id of [rear,main,garage,court])assert.equal(D.roads[id][3],0)
 assert.deepEqual(ST.routes,before)
 assert.throws(()=>fix(D,ST,widths,F),/재확인/)
})
test('Translated two outlines without removing a lot, changing the register or detaching a shop',()=>{
 assert.deepEqual(D.retiredBuildings,retired)
 assert.deepEqual(D.links,raw.links)
 assert.equal(raw.buildings.length,D.buildings.length)
 for(const [i,dx,dz] of [[3640,4.4,1.22],[3685,4.5,2.53]]){
  const a=raw.buildings[i],b=D.buildings[i]
  assert.deepEqual(a.slice(9),b.slice(9))
  b[8].forEach((v,j)=>assert(Math.abs(v-a[8][j]-(j%2?dz:dx))<1e-6))
  for(let k=0;k<D.buildings.length;k++){
   const c=D.buildings[k]
   if(i!==k&&Math.hypot(c[2]-b[2],c[3]-b[3])<80)assert(nearby(lot(i).rim,lot(k)).gap>.5,i+' '+k)
  }
 }
})
test('Display strips and 24 parking bays clear walls, one another and the driving lanes',()=>{
 const cars=bays.map(bay)
 assert.equal(cars.length,24);assert.equal(F.parking.length,19)
 const roads=[...Object.keys(reserved),...Object.keys(passage),...links,303].map(i=>[i,segments(path(i)),(widths[i]??D.roads[i][5])/2])
 D.buildings.forEach((b,i)=>{
  if(b[2]<-100||b[2]>820||b[3]<-2100||b[3]>-1420||retired.includes(i))return
  const bld=lot(i)
  for(const [id,edges,r] of roads){
   if(edges.some(e=>Math.hypot(e.a[0]-b[2],e.a[1]-b[3])<e.len+70))assert(nearby(edges,bld).gap>r,'R'+id+' B'+i)
  }
  if(Math.hypot(b[2]-600,b[3]+1884)<110)for(const car of cars)assert(nearby(car.rim,bld).gap>.05,'B'+i)
 })
 for(const [j,car] of cars.entries()){
  for(const other of cars.slice(0,j))assert(nearby(car.rim,other).gap>.05)
  for(const [id,edges,r] of roads)assert(nearby(edges,car).gap>r,'R'+id+' bay '+j)
 }
})
test('The parking and street overlays respect detail level, source mode and wall assignments',()=>{
 const code=fs.readFileSync(require.resolve('./north8.js'),'utf8')
 const front=fs.readFileSync(require.resolve('../web/frontage.js'),'utf8')
 const faces=front.slice(front.indexOf('function sectionOf'),front.indexOf('function board'))
 const marks=[],signs=[],boxes=[],noop=()=>{}
 const env={D,ST,sourceWidths:false,swatch:()=>1,hypot:Math.hypot,quad:(a,b,c,d)=>marks.push(...a,...b,...c,...d),
  roofs:D.buildings.map(b=>b[4]+1),altitude:()=>1,box:(...v)=>boxes.push(v),board:(e,u,y,w,h,t,m)=>signs.push(m.index)}
 const area=vm.runInNewContext(faces+code+'\nnorth8Street',env)
 const g={save:noop,restore:noop,translate:noop,rotate:noop,fillRect:(...p)=>marks.push(...p)}
 area.draw(g,noop,.55);assert.equal(marks.length,0)
 area.draw(g,noop,1);area.build()
 assert.deepEqual(signs,[3705,1696,3650]);assert.equal(boxes.length,bays.length)
 assert(marks.length>500&&marks.every(Number.isFinite))
 marks.length=0;env.sourceWidths=true
 area.draw(g,noop,1);area.build();assert.equal(marks.length,0)
})
