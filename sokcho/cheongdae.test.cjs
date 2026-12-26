// node --test sokcho/cheongdae.test.cjs
'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const connect=require('./cheongdae.cjs')
const district=require('./data/district.json'),streets=require('./data/streets.json')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
function sample(sourceWidths=false){
 const D={roads:structuredClone(district.roads)},ST=structuredClone(streets),widths={}
 const id=connect(D,ST,widths)
 const roadWidths=new Map(D.roads.map((r,i)=>[r[2],sourceWidths?r[5]:widths[i]??r[5]]))
 const mesh=[],env={
  D,ST,roadWidths,sourceWidths,extents:a=>({a}),roadAsphalt:'#565d62',
  ...Object.fromEntries(['sin','cos','hypot','min','max','ceil'].map(k=>[k,Math[k]])),
  clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),smooth:t=>t*t*(3-2*t),mix:(a,b,t)=>a+(b-a)*t,
  altitude:(x,z)=>.045*z,swatch:k=>parseInt(k,16),
  quad:(...args)=>mesh.push(args.flat()),box:(...args)=>mesh.push(args)
 }
 const street=vm.runInNewContext(read('cheongdae.js')+'\ncheongdaeStreet',env)
 return {D,ST,id,widths,street,mesh}
}
test('Preserve the original GIS roads and connect only the first leg of route 66',()=>{
 const {D,ST,id,widths}=sample()
 assert.equal(id,district.roads.length)
 assert.deepEqual(D.roads.slice(0,id),district.roads)
 const road=D.roads[id]
 assert.equal(road[3],6)
 assert.deepEqual(road[2],[...D.roads[843][2].slice(-2),...D.roads[804][2].slice(0,2)])
 assert.deepEqual(ST.routes[66][4].slice(0,4),road[2])
 ST.routes[66][4].splice(0,2)
 assert.deepEqual(ST.routes,streets.routes)
 assert.deepEqual(ST.points.slice(0,streets.points.length),streets.points)
 assert.throws(()=>connect(D,ST,widths))
})
test('Three lanes per direction, tapered to 804, with guard rail and verges clear of cars',()=>{
 const {D,ST,id,widths,street,mesh}=sample()
 const [x,z,u,v]=D.roads[id][2],l=Math.hypot(u-x,v-z),w=widths[id]
 assert(Math.abs(l-174.025)<.001)
 assert.equal(ST.points.length-streets.points.length,22)
 for(const [,a,b] of ST.points.slice(streets.points.length)){
  const s=((a-x)*(u-x)+(b-z)*(v-z))/l
  const offset=Math.abs((a-x)*(v-z)-(b-z)*(u-x))/l
  assert(s>32&&s<l-37&&offset>w/2+1&&offset<16)
 }
 for(const side of [-1,1])for(let n=0;n<3;n++){
  const shift=side*(n+.5)/6
  assert(Math.abs(street.lane(l,w*shift,w)-D.roads[804][5]*shift)<1e-8)
  assert(Math.abs(street.lane(85,w*shift,w))>1.3)
  const [, ,ex,ez]=D.roads[804][2],a=Math.atan2(ez-v,ex-u),lat=D.roads[804][5]*shift
  const [X,Z,A,blocked]=street.pose(l,w*shift,w)
  assert(Math.hypot(X-u+Math.sin(a)*lat,Z-v-Math.cos(a)*lat)<1e-8)
  assert(Math.abs(A-a)<1e-8&&!blocked)
 }
 street.fixtures()
 assert(mesh.length>100&&mesh.every(p=>p.every(Number.isFinite)))
 for(const d of [.49,1,5]){
  const lines=[]
  street.draw({beginPath(){},save(){},restore(){},lineTo(){},closePath(){},fill(){}},
   (a,o,W,c,dash)=>{assert(a.length>=4&&a.every(Number.isFinite)&&W>0);lines.push({c,dash})},d)
  assert(lines.some(q=>q.c==='#b87969'))
  assert.equal(lines.filter(q=>q.dash).length,d>.9?4:0)
 }
 assert.equal(sample(true).ST.points.length,streets.points.length)
})
