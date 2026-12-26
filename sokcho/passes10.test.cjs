'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const D=require('./data/district.json'),ST=require('./data/streets.json')
const F=require('./data/fronts.json'),roofs=require('./data/roofs.json'),widths={}
const raw=D.roads.map(r=>r.slice(3)),stores=D.links.slice()
D.retiredBuildings=[]
require('./passes10.cjs')(D,ST,widths)
const line=i=>D.roads[i][2]
test('All four gap repairs meet the original endpoints and run on the joined traffic route',()=>{
 const ids=ST.passes10.links
 assert.equal(ids.length,4)
 for(const [j,[a,b,route]] of [[214,144,69],[144,145,69],[682,683,10],[1658,1657,121]].entries()){
  const link=line(ids[j])
  assert.deepEqual(link,[...line(a).slice(-2),...line(b).slice(0,2)])
  assert(ST.routes[route][4].join(',').includes(link.join(',')))
  assert.equal(D.roads[ids[j]][3],2)
 }
 assert.deepEqual(line(891).slice(-2),D.roads.at(-1)[2].slice(0,2))
 assert.deepEqual(D.roads.slice(0,raw.length).map(r=>r.slice(3)),raw)
 assert.deepEqual(D.links,stores)
 assert.deepEqual(D.retiredBuildings,[17922])
 assert.throws(()=>require('./passes10.cjs')(D,ST,widths))
})
test('Cheongdae-ro ramp keeps separate walk heights for the deck and the local street',()=>{
 const source=fs.readFileSync(__dirname+'/passes10.js','utf8')
 const ctx={D,smooth:x=>x*x*(3-2*x),sourceWidths:false}
 const {lift,walk,deckLine}=vm.runInNewContext(source+';passes10Street',ctx)
 const low={},high={}
 assert.equal(deckLine.length,6)
 for(const x of [547,671])assert.equal(lift(x,1204),0)
 for(let z=1183;z<=1224;z+=.25)assert.equal(walk(608.04+(1226.55-z)*14.71/45.45,z,low),0)
 for(let x=550;x<670;x+=.5)assert.equal(walk(x,1203,high),lift(x,1203))
 assert.equal(walk(616,1203,high),5.15)
 ctx.sourceWidths=true
 assert.equal(walk(616,1203,high),0)
})
test('Port demonstration cars stop in unoccupied ordinary bays and reverse without spinning',()=>{
 for(const area of ['harbor9','daepo9'])require('./'+area+'.cjs')(D,ST,widths,F,roofs)
 require('./visitors10.cjs')(ST)
 const code=fs.readFileSync(__dirname+'/parking8.js','utf8').split('const visitorParking=')[0]
 const trip=vm.runInNewContext(code+';parkingTrip')
 assert.equal(ST.visitors10.length,2)
 for(const [j,m] of ST.visitors10.entries()){
  const lot=j?ST.daepo9:ST.harbor9
  assert(!lot.cars.includes(m.index)&&!lot.special?.includes(m.index))
  assert.deepEqual(m.bay,lot.bays[m.index])
  const t=trip(m),parked=t.at(t.park)
  assert.equal(parked.phase,'park')
  assert.equal(t.at(t.wait).phase,'gate')
  assert(Math.hypot(parked.x-m.bay[0],parked.z-m.bay[1])<.001)
  let prev=t.at(0)
  for(let k=.04;k<t.leave;k+=.04){
   const p=t.at(k)
   assert(Math.hypot(p.x-prev.x,p.z-prev.z)<.21)
   assert(Math.cos(p.a-prev.a)>.95,'heading '+j+' '+k)
   prev=p
  }
 }
})
