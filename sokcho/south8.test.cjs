'use strict'
const assert=require('node:assert/strict'),test=require('node:test')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const apply=require('./south8.cjs'),{edge,nearby}=require('./audit.cjs')
const src=require('./data/district.json')
const D={roads:structuredClone(src.roads),buildings:src.buildings,links:src.links}
const ST=structuredClone(require('./data/streets.json')),F={lanes:[],bays:[],parking:[]}
const widths={1915:7.07,1977:13.73},roof=structuredClone(require('./data/roofs.json'))
require('./south5.cjs')(D,ST,widths)
apply(D,ST,widths,F,roof)
const f=ST.south8,line=id=>D.roads[id][2],pts=a=>Array.from({length:a.length/2},(_,j)=>a.slice(j*2,j*2+2))
const edges=a=>a.slice(1).map((q,j)=>edge(a[j],q))
const lot=a=>({p:a[0],rim:edges([...a,a[0]])})
const touches=(id,pt)=>assert(pts(line(id)).some(p=>String(p)===String(pt)),id+' missing '+pt)
test('The Onjeong curve follows three junctions and the rear alley. The two Ssari gaps close separately.',()=>{
 for(const [id,l,r] of [[f.first,1902,1829],[f.bend,1829,1915],[f.east,1915,1977],[f.alley,1915,1921],[f.north,406,425],[f.south,327,321]]){
  touches(l,line(id).slice(0,2));touches(r,line(id).slice(-2))
 }
 for(const [id,refs] of Object.entries(f.refs)){
  const a=ST.routes[id][4]
  assert.equal(refs.length,a.length/2-1)
  refs.forEach((ref,j)=>{
   const leg=a.slice(2*j,2*j+4)
   assert(line(ref-1).some((_,k,b)=>!(k%2)&&leg.every((q,i)=>q===b[k+i])))
  })
 }
 assert.deepEqual(D.retiredBuildings,[14502,13031,13024,13029,13046])
 assert(f.old.every(i=>!D.links.includes(i)))
 assert.throws(()=>apply(D,ST,widths,F,roof))
})
test('Stalls, new roads and access aisles clear surrounding footprints and the two public streets',()=>{
 const buildings=[]
 for(const [i,b] of D.buildings.entries()){
  if(b[3]<580||b[3]>1350||b[2]<-2550||b[2]>800||b[2]>-2020&&b[2]<240||f.old.includes(i))continue
  buildings.push([i,lot(pts(b[8].slice(0,b[13]*2)))])
 }
 const roads=[...f.links,...f.local,1915,1921,1829,406,425,1903,1902].map(i=>[i,edges(pts(line(i))),(widths[i]??D.roads[i][5])/2])
 const lanes=f.lanes.map(i=>['aisle'+i,edges(pts(F.lanes[i])),F.laneWidths[i]/2])
 const marks=F.bays.map(([x,z,a])=>lot([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
  [x+1.285*u*Math.cos(a)-2.39*v*Math.sin(a),z+1.285*u*Math.sin(a)+2.39*v*Math.cos(a)])))
 assert.equal(marks.length,63)
 for(const [id,e,r] of [...roads,...lanes]){
  for(const [i,b] of buildings){
   const gap=nearby(e,b).gap-r
   assert(gap>0,'R'+id+' B'+i+' margin '+gap)
  }
  for(const [i,m] of marks.entries()){
   const gap=nearby(e,m).gap-r
   assert(gap>=0,'R'+id+' stall '+i+' margin '+gap)
  }
 }
 for(const [k,m]of marks.entries()){
  for(const [id,b] of buildings)assert(nearby(m.rim,b).gap>0,'stall '+k+' B'+id)
  for(const o of marks.slice(k+1))assert(nearby(m.rim,o).gap>0)
 }
})
test('The two windows bake independently and the display-only props use terrain heights',()=>{
 const code=fs.readFileSync(path.join(__dirname,'south8.js'),'utf8')
 for(const sourceWidths of [false,true]){
  let depth=0
  const marks=[],mesh=[],boards=[],values=(...v)=>marks.push(...v)
  const g={save(){depth++},restore(){depth--},translate:values,rotate:values,beginPath(){},moveTo:values,lineTo:values,closePath(){},fill(){},fillRect:values}
  const layer=vm.runInNewContext(code+'\nsouth8Street',{D,ST,sourceWidths,roadAsphalt:'#555',altitude:(x,z)=>x*.03+z*.02,
   roofs:src.buildings.map(b=>b[4]),sectionOf:()=>({l:51}),surface:(e,...v)=>mesh.push(...v),board:(...v)=>boards.push(v.at(-1)),
   box:(...v)=>mesh.push(...v),swatch:()=>1})
  layer.build()
  for(const site of [layer,layer.ssari]){
   site.ground(g);site.draw(g,(p,u,w)=>values(...p,u,w),2)
   assert.equal(depth,0)
  }
  assert(mesh.every(Number.isFinite)&&marks.every(Number.isFinite))
  assert.equal(mesh.length===0,sourceWidths)
  assert.equal(marks.length===0,sourceWidths)
  if(!sourceWidths)assert.equal(boards[0].index,15582)
 }
})
