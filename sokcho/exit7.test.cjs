'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const raw=require('./data/district.json'),streets=require('./data/streets.json'),fix=require('./exit7.cjs')
function fixture(){
 const D={roads:structuredClone(raw.roads),buildings:raw.buildings.slice(),links:raw.links.slice(),retiredBuildings:[6815]}
 const ST={routes:[...streets.routes]},widths={}
 return {D,ST,widths}
}
function corrected(){
 const f=fixture()
 fix(f.D,f.ST,f.widths)
 return f
}
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2))
function dist([x,z],[a,b],[u,v]){
 const dx=u-a,dz=v-b
 const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
 return Math.hypot(x-a-dx*t,z-b-dz*t)
}
function cross([x,z],[u,v],[a,b]){
 return (u-x)*(b-z)-(v-z)*(a-x)
}
function distance(a,b,c,d){
 if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return 0
 return Math.min(dist(a,c,d),dist(b,c,d),dist(c,a,b),dist(d,a,b))
}
test('All three storefronts and six store links stay intact, with sidewalk clearance',()=>{
 const {D,widths}=corrected()
 assert.deepEqual(D.buildings,raw.buildings)
 assert.deepEqual(D.links,raw.links)
 assert.deepEqual(D.retiredBuildings,[6815])
 assert.equal(widths[813],14)
 assert.deepEqual(D.roads[813].slice(3),[4,0,19])
 const q=points(D.roads[813][2])
 for(const id of [10974,11025,11031,11341,10851]){
  const b=D.buildings[id],p=points(b[8].slice(0,2*b[13]))
  for(let j=1;j<q.length;j++)for(let k=0;k<p.length;k++)
   assert(distance(q[j-1],q[j],p[k],p[(k+1)%p.length])>=widths[813]/2+1.7,'B'+id)
 }
})
test('Car route 56 and both side streets align exactly, retaining the Expo-ro endpoint',()=>{
 const {D,ST}=corrected(),q=D.roads[813][2]
 assert.deepEqual(q.slice(0,2),D.roads[1504][2].slice(-2))
 assert.deepEqual(q.slice(8,10),D.roads[867][2].slice(-2))
 assert.deepEqual(q.slice(8,10),D.roads[976][2].slice(0,2))
 assert.deepEqual(q.slice(12),raw.roads[813][2].slice(6))
 assert.deepEqual(ST.routes[56][4].slice(0,-2),q.slice(0,-6))
 assert.deepEqual(ST.routes[56][4].slice(-2),streets.routes[56][4].slice(-2))
 assert.throws(()=>fix(D,ST,{}),/재확인/)
 const f=fixture()
 f.D.links[1967]=-1
 assert.throws(()=>fix(f.D,f.ST,f.widths),/재확인/)
 assert.deepEqual(f.D.roads[813],raw.roads[813])
})
