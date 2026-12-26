'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const raw=require('./data/district.json'),streets=require('./data/streets.json'),fix=require('./blocks6.cjs')
function fixture(){
 const D={roads:structuredClone(raw.roads),buildings:raw.buildings.slice(),links:raw.links.slice(),retiredBuildings:[6815]}
 const ST={routes:[...streets.routes]},widths={}
 return {D,ST,widths}
}
function corrected(){
 const f=fixture()
 fix(f.D,f.ST,f.widths)
 return f
}
const points=a=>Array.from({length:a.length/2},(_,i)=>a.slice(i*2,i*2+2))
function dist([x,z],[a,b],[u,v]){
 const dx=u-a,dz=v-b
 const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
 return Math.hypot(x-a-dx*t,z-b-dz*t)
}
function cross([x,z],[u,v],[a,b]){
 return (u-x)*(b-z)-(v-z)*(a-x)
}
function distance(a,b,c,d){
 if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return 0
 return Math.min(dist(a,c,d),dist(b,c,d),dist(c,a,b),dist(d,a,b))
}
test('Cheonghak uphill junctions share vertices and preserve the route 166 approach',()=>{
 const {D,ST}=corrected(),r=i=>points(D.roads[i][2]),start=i=>r(i)[0],end=i=>r(i).at(-1)
 const {fork,upper,lower,high,south}=ST.blocks6
 for(const [point,ids] of [[fork,[1163,1185,1360]],[upper,[1214,1389]],[lower,[1185,1119]],
  [high,[1162,1174]],[start(1389),[1390,1490]],[start(1162),[1110,1176]],
  [end(1445),[south]],[end(1230),[south,1233]],[start(1122),[1119,1121]],[start(1120),[1332]]]){
  for(const id of ids)assert(r(id).some(v=>String(v)===String(point)),'R'+id+' intersection')
 }
 for(const [left,right] of [[1360,1214],[2169,2381],[2381,2170],[1176,266],[1174,1172],[1158,1186],
  [2237,2185],[1175,1445],[2148,2237],[1122,1086],[1228,south],[south,1152]]){
  assert.deepEqual(end(left),start(right))
 }
 assert.deepEqual(end(1186),end(1162))
 assert.deepEqual(D.roads[1228][2],raw.roads[1228][2].slice(0,18))
 // The northern continuation beyond the window still has old outlines.
 assert.deepEqual(D.roads[2381][2].slice(2),raw.roads[2381][2].slice(2))
 assert.deepEqual(ST.routes[203],streets.routes[203])
 assert.deepEqual(ST.routes[166],streets.routes[166])
 assert.deepEqual(end(1214),raw.roads[1214][2].slice(-2))
 assert.throws(()=>fix(D,ST,{}),/재확인/)
})
test('No registered shop is removed. Guard the exact lot, source dates and original road indices',()=>{
 const {D,ST}=corrected()
 assert.equal(D.buildings.length,raw.buildings.length)
 assert.deepEqual(D.links,raw.links)
 assert.equal(ST.blocks6.old.length,24)
 assert.deepEqual(D.retiredBuildings,[6815,...ST.blocks6.old])
 for(const id of ST.blocks6.old){
  assert(!D.links.includes(id))
  assert.equal(D.buildings[id][1],'')
  assert.equal(D.buildings[id],raw.buildings[id])
 }
 const shop=D.buildings[7565],before=raw.buildings[7565]
 assert.equal(D.links[6413],7565)
 assert.deepEqual(shop[9],before[9])
 for(let i=0;i<shop[8].length;i++)
  assert(Math.abs(shop[8][i]-before[8][i]-(i%2?2.05:4.6))<1e-7)
 for(const id of [6365,7565]){
  const p=points(D.buildings[id][8]),tri=D.buildings[id][9]
  let a=0,b=0
  for(let i=0;i<p.length;i++)a+=cross([0,0],p[i],p[(i+1)%p.length])
  for(let i=0;i<tri.length;i+=3)b+=Math.abs(cross(...tri.slice(i,i+3).map(j=>p[j])))
  assert(Math.abs(Math.abs(a)-b)<1e-5)
 }
 for(const mutate of [d=>d.links.push(7423),d=>d.roads[1163][2][0]++,
  d=>{d.buildings[6372]=[...d.buildings[6372]];d.buildings[6372][16]='2026-01-12'}]){
  const f=fixture();mutate(f.D)
  assert.throws(()=>fix(f.D,f.ST,f.widths),/재확인/)
  assert.deepEqual(f.D.retiredBuildings,[6815])
 }
})
test('Corrected road strokes clear the surveyed block, including the narrow retail alley',()=>{
 const {D,ST,widths}=corrected()
 const lots=D.buildings.flatMap((b,i)=>b[2]<-420||b[2]>225||b[3]<-1320||b[3]>-745||
  D.retiredBuildings.includes(i)?[]:[[i,points(b[8].slice(0,2*b[13]))]])
 const lines=[]
 D.roads.forEach((row,i)=>{
  if(i===2381||i===1228||!widths[i]&&JSON.stringify(row)===JSON.stringify(raw.roads[i]))return
  const q=points(row[2]),w=widths[i]??row[5]
  lines.push(i)
  for(let j=1;j<q.length;j++){
   const a=q[j-1],b=q[j]
   assert.notDeepEqual(a,b)
   const left=Math.min(a[0],b[0])-w/2,right=Math.max(a[0],b[0])+w/2
   const top=Math.min(a[1],b[1])-w/2,bottom=Math.max(a[1],b[1])+w/2
   for(const [id,p] of lots){
    if(p.every(([x])=>x<left)||p.every(([x])=>x>right)||p.every(([,z])=>z<top)||p.every(([,z])=>z>bottom))continue
    for(let k=0;k<p.length;k++)assert(distance(a,b,p[k],p[(k+1)%p.length])>=w/2,'B'+id+' R'+i)
   }
  }
 })
 assert.equal(lines.length,33)
 assert(lines.includes(ST.blocks6.south))
})
test('Observed paint and terrain-following rails stay inside their overlay and restore canvas state',()=>{
 const {D,ST}=corrected(),strokes=[],boxes=[]
 const env={D,ST,sourceWidths:false,swatch:x=>x,altitude:()=>4,box:(...q)=>boxes.push(q),
  roofs:{7565:8},surface(){},sectionOf:()=>({l:5})}
 const code=fs.readFileSync(require.resolve('./blocks6.js'),'utf8')
 const scene=vm.runInNewContext(code+'\nblocks6Street',env)
 let depth=0
 const g={save(){depth++},restore(){depth--},fillRect(){},translate(){},rotate(){}}
 const stroke=(...q)=>strokes.push(q)
 scene.draw(g,stroke,.55)
 assert.equal(strokes.length,0)
 scene.draw(g,stroke,1)
 scene.build()
 assert.equal(depth,0)
 assert(strokes.some(q=>q[0]===D.roads[1185][2]))
 assert(boxes.length>0)
 for(const [x,y,z,w,h,d] of boxes){
  const b=scene.bounds
  assert(x>b.x&&x<b.u&&z>b.z&&z<b.v&&Number.isFinite(y)&&w>0&&h>0&&d>0)
 }
 env.sourceWidths=true;strokes.length=0;boxes.length=0
 scene.draw(g,stroke,2);scene.build()
 assert.equal(strokes.length+boxes.length,0)
})
