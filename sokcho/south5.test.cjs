'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const raw=require('./data/district.json'),street=require('./data/streets.json')
const fix=require('./south5.cjs')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
function model(sourceWidths=false){
 const D={roads:structuredClone(raw.roads),buildings:raw.buildings,links:raw.links},ST=structuredClone(street),widths={}
 const link=fix(D,ST,widths)
 const mesh=[]
 const env={...Object.fromEntries(['min','max','hypot','round','sin','cos'].map(k=>[k,Math[k]])),D,ST,sourceWidths,
  smooth:t=>t*t*(3-2*t),mix:(a,b,t)=>a+t*(b-a),roadAsphalt:'#565d62',
  cream:1,white:2,steel:3,warm:4,wood:5,storeGlass:6,swatch:()=>7,
  altitude:(x,z)=>z*.065,roofs:{10864:31},
  sectionOf:(f,k)=>({l:Math.hypot(f[k][0]-f[(k+1)%f.length][0],f[k][2]-f[(k+1)%f.length][2])}),
  box:(...p)=>mesh.push(p),stroke3:(...p)=>mesh.push(p.flat()),normalStrip:(e,...p)=>mesh.push([e.l,...p]),
  laneOffset:(p,t)=>t.sign*(t.lane+.5)*p.w/p.n}
 const layer=vm.runInNewContext(read('south5.js')+'\nsouth5Street',env)
 return {D,ST,widths,link,layer,mesh}
}
test('청대로108번길 and 소야교사거리 share exact GIS endpoints and retain opposite-side slip lanes',()=>{
 const {D,ST,link}=model(),r=i=>D.roads[i][2]
 const {cheongdae,oncheon}=link
 assert.deepEqual(r(cheongdae),[...r(974).slice(-2),...r(1875).slice(0,2),...r(1846).slice(0,2)])
 assert.equal(D.roads[cheongdae][3],6)
 assert.equal(D.roads[974][3],6)
 assert.deepEqual(D.retiredBuildings,[14502])
 assert.equal(D.buildings[14502][14],'조양동 667-1')
 assert.deepEqual(r(oncheon),[...r(331).slice(-2),...r(924).slice(0,2)])
 assert.deepEqual(r(927).slice(0,2),r(786).slice(-2))
 assert.deepEqual(r(927).slice(0,2),r(oncheon).slice(-2))
 const [x,z,X,Z]=r(cheongdae),d=Math.hypot(X-x,Z-z)
 const normal=([u,v])=>((v-z)*(X-x)-(u-x)*(Z-z))/d
 const stops=[r(800).slice(-2),r(oncheon+1).slice(0,2)].map(normal)
 assert(stops[0]>10&&stops[0]<12&&stops[1]<-10&&stops[1]>-12)
 assert.deepEqual(link.merged,[13,142])
 assert.throws(()=>fix(D,ST,{}))
})
test('Both linked routes stay continuous at every joint for the active lane pairs',()=>{
 const {D,ST,link,widths,layer}=model()
 for(const id of [7,77]){
  const coords=ST.routes[id][4],refs=link.refs[id]
  assert.equal(refs.length*2+2,coords.length)
  let s=0
  const a=refs.map((ref,j)=>{
   const i=ref-1,[,,line,n,,,]=D.roads[i],w=widths[i]??D.roads[i][5]
   const [x,z,u,v]=coords.slice(2*j,2*j+4)
   const l=Math.hypot(u-x,v-z)
   assert(l>.01)
   const m={x,z,l,dx:(u-x)/l,dz:(v-z)/l,n,w,s}
   s+=l
   return m
  })
  const route={id,a}
  for(const sign of [1,-1])for(const lane of [0,1]){
   const q=(j,u)=>layer.pose(route,u,{lane,sign},0,a[j],j)
   for(let j=1;j<a.length;j++){
    const [x,z,heading]=q(j,a[j].s),[X,Z,H]=q(j-1,a[j].s)
    assert(Math.hypot(x-X,z-Z,heading-H)<1e-7)
    const p=a[j],[u,v]=q(j,p.s+p.l*.5)
    const lateral=(v-p.z)*p.dx-(u-p.x)*p.dz
    assert(sign*lateral>1&&Math.abs(lateral)+1.02<=p.w/2)
   }
  }
 }
})
test('New street markings and fixtures use finite coordinates and respect source-width mode',()=>{
 for(const source of [false,true]){
  const {layer,mesh}=model(source)
  layer.build()
  assert(mesh.flat().every(Number.isFinite))
  assert(source?mesh.length===0:mesh.length>210)
  for(const density of [.55,1,4]){
   const lines=[]
   layer.draw({save(){},restore(){}},(xy,o,w,c)=>{assert(xy.every(Number.isFinite)&&w>0);lines.push(c)},density)
   assert(source?lines.length===0:lines.length>9)
   assert.equal(lines.includes('#fffde9'),!source&&density>.55)
  }
 }
})
test('Six surveyed side-street footprints clear the new carriageways without losing shared ends',()=>{
 const {D,widths}=model(),r=i=>D.roads[i][2]
 for(const [left,right] of [[347,1902],[1902,1874],[1903,1874],[1874,1873],[886,907],
   [907,887],[868,887],[904,861],[861,874],[874,973],[262,983]]){
  assert.deepEqual(r(left).slice(-2),r(right).slice(0,2))
 }
 assert.deepEqual(r(850).slice(-2),r(861).slice(2,4))
 for(const [k,ids] of [[12854,[1902,1874,1903]],[10701,[887]],[11285,[887]],
    [11283,[861]],[11320,[861]],[15859,[262,983]]]){
  assert(!D.retiredBuildings.includes(k))
  const b=D.buildings[k],p=b[8]
  for(const i of ids){
   const path=r(i),w=widths[i]??D.roads[i][5]
   for(let j=2;j<path.length;j+=2){
    const [x,z,X,Z]=path.slice(j-2,j+2),u=X-x,v=Z-z
    for(let h=0;h<b[13];h++){
     const dx=p[h*2]-x,dz=p[h*2+1]-z
     const t=Math.max(0,Math.min(1,(dx*u+dz*v)/(u*u+v*v)))
     assert(Math.hypot(dx-u*t,dz-v*t)>w/2+.45,'B'+k+' and R'+i)
    }
   }
  }
 }
})
