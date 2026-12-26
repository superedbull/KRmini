'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const raw=require('./data/district.json'),fix=require('./mirinae5.cjs')
const copy=()=>({buildings:raw.buildings,roads:structuredClone(raw.roads)})
test('Both Mirinae southern stretches share exact junctions and preserve northern runs',()=>{
 const D=copy(),n=D.roads.length,r=i=>D.roads[i][2]
 fix(D,{},{});assert.equal(D.roads.length,n+2)
 for(const [id,part] of [[1953,n],[1837,n+1]]){
  assert.deepEqual(r(id),raw.roads[id][2].slice(2))
  assert.deepEqual(r(part).slice(-2),r(id).slice(0,2))
 }
 assert.deepEqual(r(n).slice(-4,-2),r(1957).slice(2,4))
 assert.deepEqual(r(n).slice(0,2),r(2119).slice(-2))
 assert.deepEqual(r(1957).slice(-2),r(1960).slice(0,2))
 assert.deepEqual(r(1957).slice(0,2),r(1959).slice(-2))
 assert.deepEqual(r(1960).slice(-2),r(2108).slice(0,2))
 assert.deepEqual(r(n+1).slice(0,2),r(1919).slice(2,4))
 assert.deepEqual(r(n+1).slice(-2),r(2108).slice(-2))
 assert.throws(()=>fix(D,{},{}))
})
test('Hotel, burger shop, opposite storefront and two eastern outlines clear these road strokes',()=>{
 const D=copy(),n=D.roads.length
 fix(D,{},{});assert(!D.retiredBuildings)
 for(const [id,parts] of [[17415,[n,1957,1960]],[17487,[n]],[16797,[n,1957,1959]],
                          [16819,[n+1]],[16823,[1919]]]){
  const b=D.buildings[id]
  for(const part of parts){
   const [,,coords,,,w]=D.roads[part]
   for(let j=2;j<coords.length;j+=2){
    const [x,z,X,Z]=coords.slice(j-2,j+2),u=X-x,v=Z-z
    for(let k=0;k<b[13];k++){
     const dx=b[8][2*k]-x,dz=b[8][2*k+1]-z
     const t=Math.min(1,Math.max(0,(dx*u+dz*v)/(u*u+v*v)))
     assert(Math.hypot(dx-u*t,dz-v*t)>w/2+.4,'B'+id+' / R'+part)
    }
   }
  }
 }
})
