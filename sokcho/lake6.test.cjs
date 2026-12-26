'use strict'
const assert=require('node:assert/strict'),test=require('node:test')
const {edge,nearby}=require('./audit.cjs')
const D=structuredClone(require('./data/district.json'))
const ST=structuredClone(require('./data/streets.json'))
const F=structuredClone(require('./data/fronts.json'))
const roof=structuredClone(require('./data/roofs.json'))
const w={}
const run=k=>require('./'+k+'.cjs')(D,ST,w,F,roof)
run('central5');run('lake6');run('border6')
const {north,hotel,gate,upper,arm,entrance,lot,bays,old}=ST.lake6
const points=a=>Array.from({length:a.length/2},(_,j)=>a.slice(j*2,j*2+2))
const line=i=>D.roads[i][2]
const has=(i,p)=>points(line(i)).some(([x,z])=>x===p[0]&&z===p[1])
test('호텔과 주차장 진입로의 접점, 원본 보존과 적용 순서',()=>{
 for(const [p,ids] of [[hotel,[north,1062]],[upper,[north,1226]],[gate,[1062,arm,entrance]],
  [line(1301).slice(0,2),[1301,1585,arm]],[line(entrance).slice(-2),[entrance,lot]]])
  for(const i of ids)assert(has(i,p),i)
 assert.deepEqual(line(lot).slice(-2),line(lot).slice(0,2))
 assert.equal(old.length,new Set(old).size)
 for(const i of old){
  const b=D.buildings[i]
  assert(!D.links.includes(i)&&!b[1])
  assert.equal(b[6],i===7115?6:0)
 }
 for(const i of [6732,7138,7572,7597,7601])assert(!D.retiredBuildings.includes(i))
 assert.equal(require('./data/district.json').roads[1480][5],17.5)
 assert.throws(()=>run('lake6'))
 assert.throws(()=>run('border6'))
})
test('북단 신호 교차로와 호텔 앞 주행 경로가 표시용 원선을 따른다',()=>{
 for(const i of [1647,1687,1693,...ST.border6.links])assert(has(i,ST.border6.cross))
 for(const [id,refs] of [[11,ST.border6.refs[11]],[55,ST.central5.refs[55]],[70,ST.central5.refs[70]]]){
  const a=ST.routes[id][4]
  assert.equal(refs.length*2+2,a.length)
  refs.forEach((ref,j)=>{
   const r=line(ref-1),pair=a.slice(2*j,2*j+4)
   assert(r.some((v,i)=>i%2===0&&pair.every((x,k)=>r[i+k]===x)),'bad reference '+ref)
  })
 }
})
test('주차면과 차도 구분, 두 본선과 추가한 진입로의 건물 간섭',()=>{
 const shapes=[1062,1301,1480,1585,2437,...ST.lake6.links,1647,...ST.border6.links].map(i=>{
  const p=points(line(i)),edges=p.slice(1).map((q,k)=>edge(p[k],q))
  return {i,edges,radius:(w[i]??D.roads[i][5])/2}
 })
 const testShape=(name,p)=>{
  const lot={p:p[0],rim:p.map((q,k)=>edge(q,p[(k+1)%p.length]))}
  for(const {i,edges,radius} of shapes){
   const d=nearby(edges,lot).gap
   assert(d>=radius,[name,'vs',i,d,radius].join(' '))
  }
 }
 D.buildings.forEach((b,i)=>{
  if(D.retiredBuildings.includes(i)||!(b[2]>-115&&b[2]<322&&b[3]>-784&&b[3]<-550||i===ST.border6.shop))return
  testShape('B'+i,points(b[8].slice(0,b[13]*2)))
 })
 assert.equal(bays.length,13)
 for(const [x,z,a] of bays){
  const c=Math.cos(a),s=Math.sin(a)
  testShape('bay '+x,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
   [x+2.32*u*c-1.35*v*s,z+2.32*u*s+1.35*v*c]))
 }
})
