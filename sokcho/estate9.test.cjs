'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {edge,nearby}=require('./audit.cjs')
const src=require('./data/district.json')
const D={roads:structuredClone(src.roads),buildings:src.buildings,links:src.links}
const ST=structuredClone(require('./data/streets.json'))
const F={parking:[],bays:[],lanes:[],shops:require('./data/fronts.json').shops}
const widths={1915:7.07},roof=structuredClone(require('./data/roofs.json'))
require('./south5.cjs')(D,ST,widths)
require('./south8.cjs')(D,ST,widths,F,roof)
const before=[D.roads.length,ST.routes.length,ST.south8.lanes.length]
const apply=require('./estate9.cjs')
apply(D,ST,widths,F,roof)
const site=ST.estate9
const points=a=>Array.from({length:a.length/2},(_,k)=>a.slice(k*2,k*2+2))
const edges=a=>a.slice(1).map((q,j)=>edge(a[j],q))
const lot=a=>({p:a[0],rim:edges([...a,a[0]])})
test('Rosebien entrance and three branches stay private, with no duplicated route',()=>{
 assert.deepEqual([D.roads.length,ST.routes.length,ST.south8.lanes.length],before)
 const spine=points(F.lanes[ST.south8.lanes[0]])
 for(const [k,id] of site.lanes.entries()){
  const joint=F.lanes[id].slice(0,2)
  assert.deepEqual(joint,site.nodes[k])
  assert(spine.some(p=>String(p)===String(joint)))
 }
 assert.deepEqual(site.towers.map(i=>D.buildings[i][5]),[15,15,15,17,16,17])
 assert.throws(()=>apply(D,ST,widths,F,roof),/대광로제비앙/)
})
test('New stalls and aisles clear all buildings, the original parking row and the adjoining roads',()=>{
 const lots=site.ids.concat(14321).map(i=>lot(points(D.buildings[i][8])))
 const aisles=[...ST.south8.lanes.slice(0,4),...site.lanes].map(id=>[edges(points(F.lanes[id])),F.laneWidths[id]/2])
 for(const i of [1903,1915,...ST.south8.links.slice(0,3)])aisles.push([edges(points(D.roads[i][2])),(widths[i]??D.roads[i][5])/2])
 const marks=F.bays.map(([x,z,a])=>lot([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
  [x+1.285*u*Math.cos(a)-2.39*v*Math.sin(a),z+1.285*u*Math.sin(a)+2.39*v*Math.cos(a)])))
 assert.equal(site.stalls.length,46)
 assert.equal(site.cars.length,36)
 for(const [e,r] of aisles){
  for(const b of [...lots,...marks])assert(nearby(e,b).gap>r)
 }
 for(const i of site.stalls){
  for(const b of [...lots,...marks.slice(0,i)])assert(nearby(marks[i].rim,b).gap>0)
 }
 const ramp=site.lanes[1]
 const gap=nearby(edges(points(F.lanes[ramp])),lot(points(D.buildings[14323][8]))).gap-F.laneWidths[ramp]/2
 assert(gap>0&&gap<.2)
})
test('Six numbered shells, shop and booth preserve foreground signs and finite geometry',()=>{
 const js=fs.readFileSync(path.join(__dirname,'estate9.js'),'utf8')
 const kit=fs.readFileSync(path.join(__dirname,'../web/frontage.js'),'utf8')
 const section=kit.slice(kit.indexOf('function sectionOf'),kit.indexOf('function surface'))
 for(const sourceWidths of [true,false]){
  let depth=0,parts=0,shops=0
  const check=(...v)=>{assert(v.flat().every(Number.isFinite));parts++}
  const g={save(){depth++},restore(){depth--},translate:check,rotate:check,fillRect:check}
  const signs=[]
  const s=vm.runInNewContext(section+js+'\nestate9Street',{sourceWidths,D,ST,F,hypot:Math.hypot,
   altitude:(x,z)=>x*.012-z*.017,roofs:D.buildings.map(b=>b[4]+b[2]*.012-b[3]*.017),
   swatch:()=>1,box:check,quad:check,tri:check,crown:check,join:()=>{},
   surface:(e,...a)=>check(e.x,e.z,...a),businessFronts:()=>shops++,
   board:(e,...a)=>{signs.push(a.pop().siteText);check(e.x,e.z,...a)}})
  s.ground(g);s.draw(g,(a,u,w)=>check(a,u,w),2);s.build()
  assert.equal(depth,0)
  assert.equal(s.shell(14321),false)
  for(const id of site.ids)assert.equal(s.shell(id),!sourceWidths)
  if(sourceWidths){assert.equal(parts,0);continue}
  assert.equal(shops,1)
  for(const title of ['101','102','103','104','105','106','로제비앙','입구','출구'])assert(signs.includes(title))
  assert(parts>1000&&parts<15000)
 }
})
