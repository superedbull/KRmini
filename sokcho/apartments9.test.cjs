'use strict'
const assert=require('node:assert/strict'),test=require('node:test')
const homes=require('./apartments9.json'),{tower}=require('./apartments9.cjs')
const raw=require('./data/district.json'),yards=require('./courts9.json')
const sum=f=>homes.reduce((n,p)=>n+f(p),0)
test('29 apartment complexes, 144 buildings, 18 off-map and 8 planned',()=>{
 assert.equal(new Set(homes.map(p=>p.key)).size,29)
 assert.equal(sum(p=>p.units),10849)
 assert.equal(sum(p=>p.blocks),144)
 assert.equal(sum(p=>p.plan==='지도 밖'?p.blocks:0),18)
 assert.equal(sum(p=>p.plan==='입주 예정'?p.blocks:0),8)
 assert.equal(sum(p=>!p.plan?p.towers.length:0),102)
 assert.equal(sum(p=>p.ids.length),16)
 for(const p of homes){
  assert.equal(p.towers.length+p.ids.length,p.blocks)
  assert(p.towers.every(t=>t.length===6&&t.every(Number.isFinite)&&t[5]>0))
  if(p.plan==='지도 밖')assert(p.towers.every(t=>t[0]<raw.start[0]))
 }
})
test('Supplemental housing does not reuse registered indices or change point order',()=>{
 const held=homes.flatMap(p=>p.held)
 assert.equal(new Set(held).size,held.length)
 assert(!held.some(i=>[5009,5010,4201].includes(i)))
 for(const p of homes){
  for(const j of p.towers.keys()){
   const b=tower(p,j),[x,z,u,v,m,n]=b[8]
   assert((u-x)*(n-z)-(v-z)*(m-x)>0)
   assert.deepEqual(b[9],[0,2,1,0,3,2])
   assert.equal(b[14],p.lot)
   assert.equal(b[6],9)
  }
 }
})
test('Yard components use real coordinates and a private loop at IPark',()=>{
 assert(yards.lanes.every(p=>p.length>=5&&p.length%2===1&&p[0]>=2&&p.every(Number.isFinite)))
 assert.deepEqual(yards.lanes[1].slice(1,3),yards.lanes[1].slice(-2))
 assert.equal(yards.bays.length,123)
 assert.equal(yards.trees.length,100)
})
test('City hall connects to the public road and resort has independent parking',()=>{
 const D=structuredClone(raw),ST={},F={parking:[]}
 const join=require('./campus9.cjs')
 join(D,ST,{},F)
 const {links,division,bays,tower,entrance}=ST.campus9
 assert.equal(links.length,4)
 assert.equal(division,64)
 assert.equal(bays.length-division,60)
 assert.deepEqual(D.roads[tower][2].slice(0,2),D.roads[1604][2].slice(-2))
 assert.deepEqual(D.roads[entrance][2].slice(-2),D.roads[2376][2].slice(2,4))
 assert.throws(()=>join(D,ST,{},F))
})
