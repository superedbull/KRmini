'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {edge,nearby}=require('./audit.cjs')
const src=require('./data/district.json'),{tower}=require('./apartments9.cjs')
const D={roads:structuredClone(src.roads),buildings:src.buildings.slice(),links:src.links}
const rows=require('./apartments9.json').filter(p=>['6887','5397'].includes(p.key))
const ST={apartments9:{rows:rows.map(p=>({...p,ids:p.towers.map((t,j)=>D.buildings.push(tower(p,j))-1)}))}}
const widths={},F={lanes:[],laneWidths:{}},apply=require('./homes10.cjs')
apply(D,ST,widths,F)
const s=ST.homes10,ids=s.ip.concat(s.kcc)
const points=a=>Array.from({length:a.length/2},(_,k)=>a.slice(k*2,k*2+2))
const edges=a=>a.slice(1).map((q,j)=>edge(a[j],q))
const lot=a=>({p:a[0],rim:edges([...a,a[0]])})
test('Two private branches meet the existing streets and preserve source counts and widths',()=>{
 assert.deepEqual(s.lanes,[0,1])
 assert.deepEqual(F.lanes[0].slice(0,2),F.lanes[1].slice(0,2))
 for(const [j,k] of [1117,637].entries())assert.deepEqual(F.lanes[j].slice(-2),D.roads[k][2].slice(0,2))
 // Every barrier island must follow the actual approach, not the tower wall.
 for(const [j,k] of [1790,1795,1788].entries()){
  const [x,z,a]=s.ramps[j]
  const approach=points(D.roads[k][2])
  if(k===1788)approach.reverse()
  assert.deepEqual(approach.at(-1),[x,z])
  const [u,v]=approach.at(-2)
  assert(Math.abs((u-x)*Math.cos(a)+(v-z)*Math.sin(a))<.25)
 }
 assert.equal(src.roads.length,D.roads.length)
 for(const [i,[n,w]] of Object.entries(s.reserved)){
  assert.deepEqual([D.roads[i][3],D.roads[i][5]],[n,w])
  assert(widths[i]<w)
 }
 assert.deepEqual(D.retiredBuildings,[12746,12748,14082,17122,17323,17012,17119])
 for(const [k,b] of [[1880,14082],[1880,17122],[1880,17323],[1856,17012],[1856,17119]]){
  const line=edges(points(D.roads[k][2]))
  assert(nearby(line,lot(points(D.buildings[b][8]))).gap<D.roads[k][5]/2)
 }
 assert.throws(()=>apply(D,ST,widths,F),/청호아이파크/)
})
test('Driveways clear all 14 tower footprints, the neighbour by the north gate and the new facilities',()=>{
 const paths=Object.keys(widths).map(k=>[edges(points(D.roads[k][2])),widths[k]/2])
 for(const j of s.lanes)paths.push([edges(points(F.lanes[j])),F.laneWidths[j]/2])
 for(const i of [1856,1880])paths.push([edges(points(D.roads[i][2])),D.roads[i][5]/2])
 const lots=ids.concat(17003,17373,14049).map(i=>lot(points(D.buildings[i][8])))
 for(const [x,z,w,d,a] of s.fixtures.concat(s.pads)){
  const b=lot([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
   x+(u*w*Math.cos(a)-v*d*Math.sin(a))/2,z+(u*w*Math.sin(a)+v*d*Math.cos(a))/2]))
  for(const other of lots)assert(nearby(b.rim,other).gap>0)
  lots.push(b)
 }
 for(const [line,r] of paths)for(const b of lots)assert(nearby(line,b).gap>r)
})
test('Numbered shells and entrance details only render in the revised view',()=>{
 const js=fs.readFileSync(path.join(__dirname,'homes10.js'),'utf8')
 const kit=fs.readFileSync(path.join(__dirname,'../web/frontage.js'),'utf8')
 const section=kit.slice(kit.indexOf('function sectionOf'),kit.indexOf('function surface'))
 for(const sourceWidths of [true,false]){
  let depth=0,parts=0
  const check=(...v)=>{assert(v.flat(2).every(Number.isFinite));parts++}
  const g={save(){depth++},restore(){depth--},translate:check,rotate:check,fillRect:check,beginPath(){},arc:check,fill(){}}
  const signs=[]
  const render=vm.runInNewContext(section+js+'\nhomes10Street',{sourceWidths,D,ST,F,hypot:Math.hypot,
   altitude:(x,z)=>x*.012-z*.017,roofs:D.buildings.map(b=>b[4]+b[2]*.012-b[3]*.017),
   swatch:()=>1,box:check,quad:check,crown:check,join:check,
   surface:(e,...a)=>check(e.x,e.z,...a),board:(e,...a)=>{signs.push(a.pop().siteText);check(e.x,e.z,...a)}})
  render.ground(g);render.draw(g,(a,u,w)=>check(a,u,w),2);render.build()
  assert.equal(depth,0)
  assert.equal(render.shell(17003),false)
  for(const id of ids)assert.equal(render.shell(id),!sourceWidths)
  if(sourceWidths){assert.equal(parts,0);continue}
  assert.equal(signs.length,34)
  for(const title of ['P','IN','OUT','107','108'])assert.equal(signs.filter(v=>v===title).length,2)
  for(let k=101;k<=106;k++)assert.equal(signs.filter(v=>v===String(k)).length,4)
  assert(parts>1000&&parts<15000)
 }
})
