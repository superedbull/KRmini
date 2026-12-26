'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {edge,nearby}=require('./audit.cjs'),apply=require('./seafood7.cjs')
const src=require('./data/district.json'),roofs=structuredClone(require('./data/roofs.json'))
const D={roads:structuredClone(src.roads),buildings:src.buildings},ST={},widths={}
const points=a=>Array.from({length:a.length/2},(_,j)=>a.slice(j*2,j*2+2))
apply(D,ST,widths,{},roofs)
test('Farm industrial park turn keeps the unloading apron separate from public streets',()=>{
 const line=i=>D.roads[i][2]
 assert.deepEqual(line(271).slice(0,2),line(509).slice(4,6))
 assert.deepEqual(line(271).slice(-2),src.roads[271][2].slice(-2))
 assert.deepEqual(line(509).slice(-2),line(2087).slice(0,2))
 assert.deepEqual(line(1994).slice(0,2),line(2087).slice(-2))
 assert.equal(roofs.palette[roofs.index[18671]],'a54f49')
 assert.throws(()=>apply(D,ST,widths,{},roofs))
})
test('Both sides of all three road surfaces clear the registered buildings',()=>{
 for(const i of [271,509,1994]){
  const a=points(D.roads[i][2]),edges=a.slice(1).map((p,j)=>edge(a[j],p))
  for(const [id,b] of D.buildings.entries()){
   if(b[2]<800||b[2]>1100||b[3]<2000||b[3]>2400)continue
   const p=points(b[8].slice(0,b[13]*2))
   const gap=nearby(edges,{p:b.slice(2,4),rim:p.map((q,j)=>edge(q,p[(j+1)%p.length]))}).gap
   assert(gap>widths[i]/2+.5,'R'+i+' B'+id+' margin '+(gap-widths[i]/2))
  }
 }
})
