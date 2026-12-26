'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {edge,nearby}=require('./audit.cjs'),fix=require('./daepo9.cjs')
const D=require('./data/district.json'),F=require('./data/fronts.json'),R=require('./data/roofs.json')
const ST={routes:structuredClone(require('./data/streets.json').routes)},W={},count=D.buildings.length,nroads=D.roads.length,links=structuredClone(D.links)
const oldShops=structuredClone(F.shops[18776]),west=D.roads[2606][2].slice(),south=D.roads[2572][2].slice()
const npark=F.parking.length,nbay=F.bays.length
fix(D,ST,W,F,R)
const A=ST.daepo9
const pairs=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2))
const edges=p=>p.slice(1).map((q,i)=>edge(p[i],q))
const loop=p=>({p:p[0],rim:edges([...p,p[0]])})
const lot=id=>loop(pairs(D.buildings[id][8].slice(0,D.buildings[id][13]*2)))
const rect=(x,y,z,w,d,a=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
 [x+(u*w*Math.cos(a)-v*d*Math.sin(a))/2,y,z+(u*w*Math.sin(a)+v*d*Math.cos(a))/2])
const shape=(x,z,w,d,a)=>loop(rect(x,0,z,w,d,a).map(([x,y,z])=>[x,z]))
test('Both Daepo lot entrances are on the registered median nodes. All eight aisles communicate.',()=>{
 assert.deepEqual(D.roads[2606][2],west);assert.deepEqual(D.roads[2572][2].slice(4),south.slice(4))
 assert.deepEqual(A.reserved[2592],[3,0,14]);assert.deepEqual(W,{2572:7.5,2592:9.5,2606:9.5})
 assert.equal(A.links.length,8)
 const seen=new Set([String(A.west)])
 for(let i=0;i<A.links.length;i++)for(const id of A.links){
  const pts=pairs(D.roads[id][2]).map(String)
  if(pts.some(p=>seen.has(p)))for(const p of pts)seen.add(p)
 }
 assert(seen.has(String(A.south)))
 for(const [k,id] of A.links.entries()){
  assert.equal(id,nroads+k)
  assert(pairs(D.roads[id][2]).every(p=>seen.has(String(p))))
 }
 assert.throws(()=>fix(D,ST,W,F,R),/재확인/)
})
test('Shifted market bends preserve lane counts, both driving paths and all six original footprints',()=>{
 for(const [id,n,ids] of [[2606,3,[17922]],[1718,1,[18609,18638,18694]],[2572,2,[18750,18838]],[2592,3,[18776]]]){
  assert.equal(D.roads[id][3],n)
  const rim=edges(pairs(D.roads[id][2])),w=W[id]??D.roads[id][5]
  for(const i of ids)assert(nearby(rim,lot(i)).gap>w/2+.17,'R'+id+' B'+i)
 }
 assert.deepEqual(ST.routes[132][4].slice(0,10),D.roads[1718][2].slice(0,10))
 assert.deepEqual(ST.routes[162][4].slice(10),D.roads[2572][2])
 const traffic=fs.readFileSync(require.resolve('./traffic.cjs'),'utf8').split('function laneOffset')[0]
 const lanes=vm.runInNewContext(traffic+'\nindexTrafficLanes(D,ST)',{D,ST})
 assert(lanes[132].slice(0,4).every(i=>i===1719))
 assert(lanes[162].slice(5).every(i=>i===2573))
 // Even the opposite face of the eastern arc stays outside the shops.
 assert(nearby(edges(pairs(D.roads[1718][2].slice(0,10))),lot(18664)).gap>3)
})
test('Supplemental hotel volumes preserve registered addresses, panel owners and roof alignment',()=>{
 assert.equal(A.ramada,18776);assert.deepEqual(F.shops[A.ramada],oldShops)
 assert.deepEqual(D.links,links)
 assert.deepEqual(A.ids,[count,count+1,count+2])
 for(const a of [R.form,R.index,F.roofs])assert.equal(a.length,D.buildings.length)
 for(const id of A.ids)assert.equal(D.buildings[id][14],'대포동 937')
})
test('Car and stall footprints clear each other, walls and circulation aisles. R2592 clears the west lobby.',()=>{
 const spaces=A.bays.map(([x,z,a])=>shape(x,z,4.9,2.62,a))
 const near=D.buildings.flatMap((b,id)=>b[2]>1915&&b[2]<2280&&b[3]>1934&&b[3]<2391?[id]:[])
 const buildings=near.map(lot)
 assert.equal(spaces.length,132);assert.equal(F.bays.length-nbay,spaces.length)
 assert.equal(A.cars.length,48);assert.equal(F.parking.length-npark,A.cars.length)
 for(const [j,i] of A.cars.entries())assert.deepEqual(F.parking[npark+j].slice(0,2),A.bays[i].slice(0,2))
 for(const [i,v] of spaces.entries()){
  for(const w of spaces.slice(0,i))assert(nearby(w.rim,v).gap>0)
  for(const w of buildings)assert(nearby(w.rim,v).gap>0)
 }
 const core=[A.ramada,...A.ids].map(lot)
 core.push(shape(2117,2153,10.9,12.8,-.56))
 for(const id of [2606,2608,2614,2572,2592,2607,104,...A.links]){
  const [,,path,,,width]=D.roads[id],line=edges(pairs(path)),w=(W[id]??width)/2
  for(const shape of [...spaces,...core])assert(nearby(line,shape).gap>w,'R'+id+' at '+shape.p)
  if(A.links.includes(id))for(const b of buildings)assert(nearby(line,b).gap>w,'R'+id+' at '+b.p)
 }
})
test('Four dedicated shells, podium signs and terrain equipment emit finite geometry',()=>{
 let boxes=0,fronts=0,labels=[]
 const check=(...vals)=>assert(vals.flat(2).every(Number.isFinite))
 const fn=(file,start,end)=>{
  const text=fs.readFileSync(require.resolve('../web/'+file+'.js'),'utf8')
  assert(text.indexOf(end)>text.indexOf(start))
  return text.slice(text.indexOf(start),text.indexOf(end))
 }
 const TREES=structuredClone(require('./data/trees.json'))
 const scene=vm.runInNewContext(fn('frontage','function sectionOf','function surface')+
  fn('retail','function facadeKit','function storeShell')+
  fs.readFileSync(require.resolve('./daepo9.js'),'utf8')+'\ndaepo9Street',{
   D,ST,F,TREES,roofs:D.buildings.map(b=>b[4]+2),altitude:()=>2,hypot:Math.hypot,rect,swatch:v=>v,
   silverPaint:'aabbcc',segmentPanel:(e,u,y,w,h,c,out)=>check(u,y,w,h,out),
   normalStrip:(e,u,y,w,h,d)=>check(u,y,w,h,d),box:(x,y,z,w,h,d)=>{check(x,y,z,w,h,d);boxes++},
   join:(a,b)=>check(a,b),tri:(a,b,c)=>check(a,b,c),
   board:(e,u,y,w,h,o,meta)=>labels.push(meta.siteText),businessFronts:()=>fronts++
  })
 scene.ground({save(){},restore(){},beginPath(){},moveTo:check,lineTo:check,fill(){},closePath(){}})
 for(const [x,z,r] of TREES)if(x>2179&&x<2223&&z>2195&&z<2236)
  assert(nearby(lot(A.ids[2]).rim,shape(x,z,r*2,r*2,0)).gap>0)
 scene.build()
 for(const i of [...A.ids,A.ramada])assert.equal(scene.shell(i),true)
 assert.equal(scene.shell(18775),false);assert.equal(fronts,1)
 assert(labels.includes('CASSIA')&&labels.includes('RAMADA')&&boxes>50)
})
