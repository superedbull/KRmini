'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {edge,nearby}=require('./audit.cjs')
const source=require('./data/district.json')
const D={roads:structuredClone(source.roads),buildings:source.buildings,links:source.links}
const ST=structuredClone(require('./data/streets.json')),w={},F={parking:[]}
require('./central5.cjs')(D,ST,w)
require('./lake6.cjs')(D,ST,w,F)
const hotel=ST.routes[55][4].slice(),prior=D.retiredBuildings.slice()
const fix=require('./east6.cjs')
fix(D,ST,w)
const {cross,shore,reserved,old}=ST.east6
const points=a=>Array.from({length:a.length/2},(_,j)=>a.slice(j*2,j*2+2))
const edges=p=>p.slice(1).map((q,j)=>edge(p[j],q))
test('차량 경로 55·110이 기존 서쪽 수정과 호안 굴곡을 보존하고 같은 교차점을 통과한다',()=>{
 assert.deepEqual(ST.routes[55][4].slice(0,hotel.length),hotel)
 for(const id of [55,110]){
  const refs=ST.central5.refs[id],a=ST.routes[id][4]
  assert.equal(refs.length*2+2,a.length)
  assert.equal(points(a).filter(p=>String(p)===String(cross)).length,1)
  refs.forEach((ref,j)=>{
   const p=a.slice(2*j,2*j+4)
   assert(D.roads[ref-1][2].some((_,k,b)=>k%2===0&&p.every((v,i)=>v===b[k+i])))
  })
 }
 assert.deepEqual(ST.routes[110][4].slice(-2),source.roads[2344][2].slice(-2))
 assert.deepEqual(D.roads[shore][2],source.roads[2344][2].slice(6))
 assert.equal(w[1063],w[1062]);assert.equal(w[2425],w[2414])
 assert.throws(()=>fix(D,ST,w))
})
test('원조춘천닭갈비·별천지와 점포 연결을 보존하고 북측 진입로·호안·호텔 앞 차도 겹침을 해소한다',()=>{
 assert.deepEqual(D.retiredBuildings,[...prior,...old])
 const roads=[...Object.keys(reserved).map(Number),2437].map(id=>[id,edges(points(D.roads[id][2]))])
 const ignored=new Set(D.retiredBuildings),seen=new Set()
 D.buildings.forEach((b,i)=>{
  const p=points(b[8].slice(0,2*b[13])),xs=p.map(t=>t[0]),zs=p.map(t=>t[1])
  if(Math.max(...xs)<245||Math.min(...xs)>550||Math.max(...zs)<-800||Math.min(...zs)>-620)return
  const lot={p:b.slice(2,4),rim:edges([...p,p[0]])}
  for(const [id,seg] of roads){
   const gap=nearby(seg,lot).gap-w[id]/2
   if(gap<0&&ignored.has(i)){seen.add(i);continue}
   if(!ignored.has(i))assert(gap>.29,'B'+i+' R'+id+' '+gap)
  }
 })
 for(const i of old)assert(seen.has(i)&&!D.links.includes(i)&&!D.buildings[i][6])
 for(const i of [5970,6565,7126,7127,7128,7138,7139,5975,5997,6021,6584])assert(!ignored.has(i))
 for(const i of [7108,7109,7113,7115,7120,7123,7410])assert(ignored.has(i))
})
