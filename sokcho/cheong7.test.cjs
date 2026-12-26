'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const raw=require('./data/district.json'),streets=require('./data/streets.json'),fix=require('./cheong7.cjs')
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
test('The north bend, the junction and the east leg use shared nodes',()=>{
 const {D,ST}=corrected()
 const {bend,fork,joint}=ST.cheong7
 for(const [p,ids] of [[bend,[1109,1573]],[fork,[1573,1157,1066]],[joint,[1066,1067]]])
  for(const id of ids)assert(points(D.roads[id][2]).some(v=>String(v)===String(p)))
 for(const id of [2272,1392,1539,1376]){
  assert.deepEqual(D.roads[id][2].slice(0,2),raw.roads[id][2].slice(0,2))
  assert.deepEqual(D.roads[id][2].slice(-2),raw.roads[id][2].slice(-2))
 }
 assert.deepEqual(ST.routes,streets.routes)
 assert.deepEqual(D.roads[1321],raw.roads[1321])
 assert.throws(()=>fix(D,ST,{}),/재확인/)
})
test('No businesses lost and no footprint edited except the clinic translation',()=>{
 const {D}=corrected()
 assert.deepEqual(D.links,raw.links)
 assert.deepEqual(D.retiredBuildings,[6815,8705])
 assert(!D.links.includes(8705))
 assert.deepEqual(D.buildings.flatMap((v,i)=>v===raw.buildings[i]?[]:[i]),[7595])
 const before=raw.buildings[7595],after=D.buildings[7595]
 assert.deepEqual(after[9],before[9])
 after[8].forEach((v,i)=>assert(Math.abs(v-before[8][i]-(i%2?0:3.4))<.001))
 assert.deepEqual(after.slice(10),before.slice(10))
 for(const change of [d=>d.links.push(8705),d=>d.roads[1376][2][0]++,d=>d.links[6607]++,
  d=>{d.buildings[8705]=[...d.buildings[8705]];d.buildings[8705][16]='2026-01-12'}]){
  const f=fixture()
  change(f.D)
  assert.throws(()=>fix(f.D,f.ST,f.widths),/재확인/)
  assert.deepEqual(f.D.retiredBuildings,[6815])
 }
})
test('Retained lots clear all adjacent carriageways in the review area',()=>{
 const {D,widths}=corrected()
 const audited=new Set()
 for(const [ids,lots] of [
  [[2272],[7595,7213]],[[1392],[8674,8678]],[[1109,1573,1157,1066,1067],[11042,11041,8840,8844,8945]],
  [[1539],[8596,8607,8612]],[[1376],[6839,6841,6777,6857,7490]]
 ]){
  for(const b of lots){
   audited.add(b)
   const row=D.buildings[b],p=points(row[8].slice(0,row[13]*2))
   for(const r of ids){
    const q=points(D.roads[r][2]),w=widths[r]??D.roads[r][5]
    for(let j=1;j<q.length;j++)for(let k=0;k<p.length;k++)
     assert(distance(q[j-1],q[j],p[k],p[(k+1)%p.length])>=w/2,'B'+b+' R'+r)
   }
  }
 }
 assert.equal(audited.size,17)
})
test('Clinic hump and bollards respect density, source display and overlay bounds',()=>{
 const boxes=[],env={sourceWidths:false,swatch:x=>x,altitude:()=>2,box:(...q)=>boxes.push(q)}
 const code=fs.readFileSync(require.resolve('./cheong7.js'),'utf8')
 const scene=vm.runInNewContext(code+'\ncheong7Street',env)
 let depth=0,paint=0
 const g={save(){depth++},restore(){depth--},fillRect(){paint++},translate(){},rotate(){},
  beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){paint++}}
 scene.draw(g,null,.55)
 assert.equal(paint,0)
 scene.draw(g,null,1)
 scene.build()
 assert.equal(depth,0)
 assert(paint>0)
 assert.equal(boxes.length,20)
 const b=scene.bounds
 for(const [x,y,z] of boxes)assert(x>b.x&&x<b.u&&z>b.z&&z<b.v&&y>=2)
 env.sourceWidths=true;paint=0;boxes.length=0
 scene.draw(g,null,1);scene.build()
 assert.equal(paint+boxes.length,0)
})
