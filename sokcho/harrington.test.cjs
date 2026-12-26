// node --test sokcho/harrington.test.cjs
'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {nearby,edge}=require('./audit.cjs'),apply=require('./harrington.cjs')
const [D,ST,F,ROOFS]=['district','streets','fronts','roofs'].map(f=>structuredClone(require('./data/'+f+'.json')))
const widths={},before=[D.buildings.length,D.roads.length]
const {ids,roads,west,east}=apply(D,ST,widths,F,ROOFS)
const points=(a,n=a.length/2)=>Array.from({length:n},(_,i)=>a.slice(2*i,2*i+2))
const line=pts=>pts.slice(1).map((p,i)=>edge(pts[i],p))
const lot=pts=>({p:pts[0],rim:line([...pts,pts[0]])})
const tower=ids.map(i=>lot(points(D.buildings[i][8],D.buildings[i][13])))
test('Six roof fans, unchanged source IDs, registration and roof alignment',()=>{
 const source=require('./data/district.json')
 assert.deepEqual(D.buildings.slice(0,before[0]),source.buildings)
 assert.deepEqual(D.roads.slice(0,before[1]),source.roads)
 assert.deepEqual(D.retiredBuildings,[14563,14564,14596])
 assert.deepEqual(D.retiredRoads,[243,283,387,751,753,755,758])
 assert.deepEqual(widths,{})
 assert.deepEqual(ids.map(i=>D.buildings[i][5]),[21,29,25,22,28,22])
 assert.equal(D.buildings[ids[1]][4],80.5)
 for(const a of [ROOFS.index,ROOFS.form,F.roofs])assert.equal(a.length,D.buildings.length)
 for(const [j,i] of ids.entries()){
  const b=D.buildings[i],P=points(b[8]),t=b[9]
  assert(b[1].endsWith((101+j)+'동')&&b[14]==='조양동 1582')
  assert(ROOFS.palette[ROOFS.index[i]]&&ROOFS.form[i]===0)
  assert.equal(t.length,b[13]*3)
  for(let k=0;k<t.length;k+=3){
   const [[x,z],[u,v],[a,c]]=t.slice(k,k+3).map(l=>P[l])
   assert((u-x)*(c-z)-(v-z)*(a-x)<0,'upward triangle')
  }
 }
 assert.throws(()=>apply(D,ST,widths,F,ROOFS))
})
test('Gates meet 750 and 833, driveways and parking clear all six footprints',()=>{
 for(const [p,id,k] of [[west,750,0],[east,833,1]]){
  const [x,z,X,Z]=D.roads[id][2].slice(2*k,2*k+4)
  assert(Math.abs((p[0]-x)*(Z-z)-(p[1]-z)*(X-x))<1e-7)
  assert(roads.some(i=>points(D.roads[i][2]).some(([u,v])=>u===p[0]&&v===p[1])))
 }
 const parking=F.bays.map(([x,z])=>lot([[x-1.285,z-2.39],[x+1.285,z-2.39],[x+1.285,z+2.39],[x-1.285,z+2.39]]))
 assert(parking.length>0&&F.parking.length>0&&F.parking.length<parking.length)
 const live=D.roads.flatMap((r,i)=>{
  if(D.retiredRoads.includes(i))return []
  const legs=line(points(r[2])).filter(e=>Math.min(e.a[0],e.b[0])< -420&&Math.max(e.a[0],e.b[0])> -850&&
   Math.min(e.a[1],e.b[1])<1020&&Math.max(e.a[1],e.b[1])>605)
  return legs.length?[{legs,radius:r[5]/2}]:[]
 })
 for(const [i,l] of tower.entries()){
  for(const other of tower.slice(i+1))assert(nearby(l.rim,other).gap>13)
  for(const p of parking)assert(nearby(p.rim,l).gap>1)
  for(const {legs,radius} of live)assert(nearby(legs,l).gap>radius+1)
 }
 for(const p of parking)for(const {legs,radius} of live)assert(nearby(legs,p).gap>=radius)
})
test('R752 retaining wall and pavement use ground height, estimates identified',()=>{
 const mesh=[],paint=[],estatePlans=new Map()
 const env={D,estatePlans,estate:key=>estatePlans.set(key,{}),extents:a=>({a}),
  roadWidths:new Map(D.roads.map(r=>[r[2],r[5]])),roadAsphalt:'#565d62',
  esc:t=>t,swatch:t=>parseInt(t,16),sin:Math.sin,hypot:Math.hypot,PI:Math.PI,
  clamp:(t,a,b)=>Math.min(b,Math.max(a,t)),mix:(a,b,t)=>a+(b-a)*t,
  altitude:(x,z)=>.03*z,quad:(...args)=>mesh.push(...args.flat())}
 const api=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'harrington.js'),'utf8')+'\nharringtonStreet',env)
 api.fixtures()
 assert(mesh.length&&mesh.every(Number.isFinite))
 api.draw({save(){},restore(){}},(a,o,w,c)=>{assert(a.every(Number.isFinite)&&w>0);paint.push(c)},2)
 assert(paint.includes('#a96155')&&paint.includes('#fac236'))
 for(const id of ids)assert(api.sourceInfo(id).includes('추정'))
})
