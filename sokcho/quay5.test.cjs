'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const raw=require('./data/district.json'),street=require('./data/streets.json')
const fix=require('./quay5.cjs')
function sample(){
 const D={roads:structuredClone(raw.roads),buildings:[...raw.buildings]}
 const ST=structuredClone(street),F={roofs:[],parking:[]},widths={}
 const roofs={index:[],form:[],palette:['a3aba1']}
 fix(D,ST,widths,F,roofs)
 const line=id=>D.roads[id][2]
 return {D,ST,F,widths,line,head:id=>line(id).slice(0,2),tail:id=>line(id).slice(-2),...ST.quay5}
}
test('청초호 부두에서 이마트 북쪽 신호와 청초호반로까지 공유 접점 유지',()=>{
 const {ST,D,head,tail,line,across,gap,parking,end,entrance,widths}=sample()
 assert.deepEqual(tail(1500),head(gap));assert.deepEqual(tail(gap),head(245))
 assert.deepEqual(line(245).slice(2,4),head(across))
 assert.deepEqual(tail(across),head(2071));assert.deepEqual(tail(across),line(1968).slice(12,14))
 assert.deepEqual(head(parking),line(245).slice(4,6))
 assert.deepEqual(tail(815),head(end));assert.deepEqual(tail(end),head(entrance))
 assert.deepEqual(tail(end),line(1968).slice(16,18))
 assert.deepEqual(tail(end),ST.routes[114][4].slice(-2))
 assert.deepEqual(ST.routes[52][4].slice(2),line(1968).slice(6))
 assert.equal(D.roads[end][3],4);assert.equal(D.roads[entrance][3],2)
 assert(widths[1968]>=14&&widths[1968]<raw.roads[1968][5])
 assert.equal(raw.roads[1968][2].length,18)
})
test('주차 열은 차도 밖에서 서로 겹치지 않고 차량은 표시한 칸에만 배치',()=>{
 const {bays,F,shop,D}=sample()
 assert.equal(bays.length,92)
 assert.equal(new Set(bays.map(String)).size,bays.length)
 for(const [x,z,a] of bays){
  assert(x<=861&&z<=450)
  if(a)assert([343,367,390,450].includes(z))
  else assert(x===861&&z<351)
 }
 const marks=new Set(bays.map(String))
 for(const row of F.parking)assert(marks.has(String(row.slice(0,3))))
 assert.equal(D.buildings[shop][1],'대박문어유통')
 assert.equal(D.buildings[17322],raw.buildings[17322])
})
test('원자료의 위치가 바뀌면 부두 보정을 중단',()=>{
 const {D,ST}=sample()
 assert.throws(()=>fix(D,ST,{}, {},{}),/기준점/)
})
