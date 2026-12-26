'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm')
const fs=require('node:fs'),path=require('node:path')
const {edge,nearby}=require('./audit.cjs')
const fix=require('./expo7.cjs')
const D=structuredClone(require('./data/district.json')),ST=structuredClone(require('./data/streets.json'))
const F=structuredClone(require('./data/fronts.json')),R=structuredClone(require('./data/roofs.json'))
const count=D.buildings.length,widths={},point=(a,i)=>a.slice(2*i,2*i+2)
const pairs=a=>Array.from({length:a.length/2},(_,i)=>point(a,i))
const line=i=>D.roads[i][2]
fix(D,ST,widths,F,R)
const {ids,east,refs,links,island,entrance,exit}=ST.expo7
test('Expo-ro and Cheolsae-gil share vertices and keep the road through the bridge',()=>{
 for(const route of [[1145,1144,796,801,795],[1146,1231,796,801,795],[805,801,east,806,879],[969,entrance,island,exit,738,987,796],[985,1364,1146]]){
  for(let j=1;j<route.length;j++){
   const a=pairs(line(route[j-1])),b=pairs(line(route[j]))
   assert(a.some(p=>b.some(q=>String(q)===String(p))),route.slice(j-1,j+1))
  }
 }
 assert.deepEqual(ST.routes[187][4],[...line(795),...line(801).slice(2),...line(796).slice(2)])
 assert.equal(refs[187].length,ST.routes[187][4].length/2-1)
 refs[187].forEach((ref,i)=>{
  const part=ST.routes[187][4].slice(2*i,2*i+4)
  assert(line(ref-1).some((_,j,a)=>j%2===0&&part.every((n,k)=>n===a[j+k])))
 })
 for(const id of [985,796,969])assert(pairs(line(id)).every((p,j,a)=>!j||(id===969?p[0]<a[j-1][0]:(p[1]-a[j-1][1])*(id===985?1:-1)>0)))
 assert.throws(()=>fix(D,ST,widths,F,R))
})
test('No overlapping building walls along the repaired road and courtyard',()=>{
 assert.equal(D.buildings.length,count+4)
 assert.equal(F.roofs.length,D.buildings.length)
 assert.equal(R.index.length,D.buildings.length)
 assert.equal(R.form.length,D.buildings.length)
 const lots=[]
 D.buildings.forEach((b,i)=>{
  if(b[2]<-655||b[2]>-120||b[3]<-385||b[3]>486)return
  const p=pairs(b[8].slice(0,2*b[13]))
  lots.push({p:b.slice(2,4),i,rim:p.map((q,j)=>edge(q,p[(j+1)%p.length]))})
 })
 for(const id of new Set([...links,...Object.keys(widths).map(Number)])){
  const p=pairs(line(id)),rim=p.slice(1).map((q,j)=>edge(p[j],q))
  for(const b of lots)assert(nearby(rim,b).gap>(widths[id]??D.roads[id][5])/2+.2,'R'+id+' B'+b.i)
 }
 for(const i of ids){
  const b=lots.find(b=>b.i===i)
  for(const other of lots)if(i!==other.i)assert(nearby(b.rim,other).gap>1,'B'+i+' B'+other.i)
  assert.equal(D.links.includes(i),false)
 }
})
test('Expo bridge deck replaces only its ground strip and excludes adjacent parking',()=>{
 const js=fs.readFileSync(path.join(__dirname,'expo7.js'),'utf8')
 for(const sourceWidths of [false,true]){
  const out=[],signs=[],add=(...p)=>out.push(...p.flat())
  const area=vm.runInNewContext(js+'\nexpo7Street',{D,ST,sourceWidths,altitude:(x,z)=>.8,swatch:()=>1,roadAsphalt:'#565d62',
   extents:a=>({a}),roofs:D.buildings.map(b=>b[4]+1),surface:(e,...p)=>add(...p),sectionOf:()=>({l:42}),
   board:(e,u,y,w,h,d,m)=>signs.push(m.siteText),box:add,quad:add})
  assert.equal(area.lift(-310,198),0)
  assert.equal(area.lift(-282,202),0)
  assert.equal(area.lift(-301,243),0)
  assert.equal(area.lift(-298,198)>2,!sourceWidths)
  const groups=area.groundParts({a:line(796)})
  assert.deepEqual([...groups[0].a.slice(-2)],[...area.deckLine.slice(-2)])
  assert.deepEqual([...groups[1].a.slice(0,2)],[...area.deckLine.slice(0,2)])
  const g={save(){},restore(){},fillRect:add,rotate:add,translate:add,moveTo:add,lineTo:add,beginPath(){},closePath(){},fill(){}}
  area.draw(g,(p,d,w)=>add(p,d,w),.55);assert.equal(out.length,0)
  area.draw(g,(p,d,w)=>add(p,d,w),2);area.build()
  assert(out.every(Number.isFinite));assert.deepEqual(signs,sourceWidths?[]:['긴자'])
 }
})
