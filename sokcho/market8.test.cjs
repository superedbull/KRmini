'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const raw=require('./data/district.json'),fix=require('./market8.cjs')
const D={...raw,roads:structuredClone(raw.roads),buildings:raw.buildings.slice()},ST={},widths={}
const F={parking:[],lanes:[],bays:[]}
fix(D,ST,widths,F)
const m=ST.market8
const code=fs.readFileSync(require.resolve('./parking8.js'),'utf8').split('const visitorParking=')[0]
const trip=vm.runInNewContext(code+'\nparkingTrip')(m)
test('Market gate retains two entries and one exit. The western bus access remains separate',()=>{
 const line=i=>D.roads[i][2]
 assert.deepEqual(line(2156).slice(0,2),line(2334).slice(-2))
 assert.deepEqual(line(2447).slice(-2),line(2452).slice(0,2))
 assert.deepEqual(line(2452).slice(-2),line(2156).slice(2,4))
 assert.deepEqual(line(950).slice(-2),line(2345).slice(0,2))
 assert.deepEqual(line(950).slice(0,2),F.lanes[0].slice(0,2))
 assert.equal(D.roads[950][3],3);assert.equal(D.roads[2345][3],3)
 assert.equal(F.bays.length,m.stalls)
 assert(m.old.every(i=>D.retiredBuildings.includes(i)&&!raw.links.includes(i)&&!raw.buildings[i][15]))
 for(const id of [6378,6455]){
  assert.notEqual(D.buildings[id][2],raw.buildings[id][2])
  assert.deepEqual(D.buildings[id].slice(9),raw.buildings[id].slice(9))
 }
 assert.throws(()=>fix(D,ST,widths,F),/재확인/)
})
test('Gate opens in front of the stopped car. Park, reverse and south exit keep the same heading at shifts',()=>{
 const car=trip.at(trip.park),wait=trip.at(trip.wait)
 assert(Math.hypot(wait.x-m.gate[0],wait.z-m.gate[1])>3.9)
 assert(Math.hypot(car.x-m.bay[0],car.z-m.bay[1])<.001)
 assert.equal(car.phase,'park');assert.equal(wait.phase,'gate')
 assert(Math.cos(car.a-m.bay[2])>.99)
 assert(F.parking.every(([x,z])=>Math.hypot(car.x-x,car.z-z)>2.6))
 let prev=trip.at(0)
 for(let t=.025;t<trip.leave;t+=.025){
  const q=trip.at(t)
  assert(Math.hypot(prev.x-q.x,prev.z-q.z)<.15)
  assert(Math.cos(q.a-prev.a)>.98)
  if(Math.hypot(q.x-m.gate[0],q.z-m.gate[1])<2.6)assert(q.raised>.999)
  prev=q
 }
 assert.equal(trip.at(trip.leave+1).phase,'away')
})
