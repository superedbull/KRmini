'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {edge,nearby}=require('./audit.cjs'),fix=require('./terminal7.cjs')
const D=structuredClone(require('./data/district.json')),F=require('./data/fronts.json')
const ST={routes:[]},widths={},before=D.buildings[1649],oldLine=[...D.roads[2228][2]]
const edges=a=>Array.from({length:a.length/2-1},(_,i)=>edge(a.slice(i*2,i*2+2),a.slice(i*2+2,i*2+4)))
const lot=b=>({p:b.slice(2,4),rim:edges([...b[8].slice(0,2*b[13]),...b[8].slice(0,2)])})
fix(D,ST,widths,F)
test('Yeongnang-ro alley retains both ends and a shared crossing without a vehicle route',()=>{
 const [a,b]=[2228,2346].map(i=>D.roads[i][2])
 assert.deepEqual([...a.slice(0,6),...a.slice(8)],oldLine)
 assert.deepEqual(a.slice(6,8),b.slice(2,4))
 assert.equal(D.roads[2228][3],0);assert.equal(D.roads[2228][5],4)
 assert.deepEqual(ST.routes,[])
 assert.throws(()=>fix(D,ST,widths,F))
})
test('S3622 keeps its wall and shape while the alley clears both building rows',()=>{
 const b=D.buildings[1649],shop=lot(b),road=edges(D.roads[2228][2])
 assert.equal(nearby(edges(oldLine),lot(before)).gap,0)
 assert.equal(D.links[3622],1649)
 assert.equal(require('./data/stores.json')[3622][6],b[14])
 assert.deepEqual(F.shops[1649],[[2,1,3622]])
 assert.deepEqual(b.slice(9),before.slice(9))
 b[8].forEach((v,j)=>assert(Math.abs(v-before[8][j]-(j%2?1.2:4))<1e-6))
 D.buildings.forEach((c,i)=>{
  if(c[2]<425||c[2]>605||c[3]<-2240||c[3]>-1940)return
  assert(nearby(road,lot(c)).gap>widths[2228]/2+.1,'R2228 B'+i)
  if(i!==1649)assert(nearby(shop.rim,lot(c)).gap>.9,'B1649 B'+i)
 })
 for(const [i,r] of D.roads.entries()){
  if(r[2].some((x,j)=>j%2===0&&Math.hypot(x-b[2],r[2][j+1]-b[3])<100))
   assert(nearby(edges(r[2]),shop).gap>(widths[i]??r[5])/2+.1,'B1649 R'+i)
 }
})
