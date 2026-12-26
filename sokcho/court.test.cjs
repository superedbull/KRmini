// node --test sokcho/court.test.cjs
'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const connect=require('./court.cjs')
const district=require('./data/district.json'),streets=require('./data/streets.json')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
function sample(){
 const D={...district,roads:structuredClone(district.roads)},ST=structuredClone(streets)
 const widths={941:18.36,2130:17.25,2209:14}
 // Upstream edits can change the number of northern vertices and road IDs.
 D.roads[2209][2].splice(2,0,635,-1832)
 ST.routes[137][4]=D.roads[2209][2].slice()
 D.roads.push(['secondary','청대로',[0,0,1,1],6,0,35])
 connect(D,ST,widths)
 return {D,ST,widths}
}
test('Join the old routes at the exact surface crossing without renumbering them',()=>{
 const {D,ST,widths}=sample(),{links,refs,at,center:[x,z]}=ST.court
 assert.deepEqual(links,[district.roads.length+1,district.roads.length+2])
 assert.deepEqual(D.roads[2130],district.roads[2130])
 assert.equal(widths[2343],widths[941])
 assert(Math.abs((x-598.26)*11.92-(z+1789.8)*39.75)<1e-8)
 const line=ST.routes[60][4]
 assert.deepEqual(line.slice(-ST.routes[137][4].length),ST.routes[137][4])
 assert.equal(refs.length,line.length/2-1)
 let d=0
 refs.forEach((ref,i)=>{
  const segment=line.slice(i*2,i*2+4),road=D.roads[ref-1][2]
  assert(road.some((v,j)=>j%2===0&&segment.every((q,k)=>road[j+k]===q)))
  d+=Math.hypot(segment[0]-segment[2],segment[1]-segment[3])
  if(ref===links[0]+1)assert(Math.abs(at-d)<1e-8)
 })
 assert.throws(()=>connect(D,ST,widths))
})
test('Four crossings, smooth lane transitions and street furniture clear of footprints',()=>{
 const {D,ST,widths}=sample()
 const roadWidths=new Map(D.roads.map((r,i)=>[r[2],widths[i]??r[5]]))
 const crossings6=[],boxes=[],strokes=[]
 const env={D,ST,retiredParts:new Set(),roadWidths,crossings6,roadAsphalt:'#565d62',steel:2,stone:3,swatch:()=>5,
  altitude:(x,z)=>z*.07,box:(...b)=>boxes.push(b),stroke3:(...s)=>strokes.push(s.flat()),
  roofs:D.buildings.map(()=>1000),ROOFS:{form:[]}}
 const math=read('../web/urban.js').split('const $=')[0]
 const extents=read('../web/pavement.js').match(/function extents\(a\)\{[^]*?\n\}/)[0]
 const clearance=read('clearance.cjs').split('function trafficOverlap')[0]
 const [street,overlap]=vm.runInNewContext([math,extents,clearance,'const overlapsBuilding=makeClearance()',
  read('court.js'),';[courtStreet,overlapsBuilding]'].join('\n'),env)
 street.fixtures()
 const [{x,z,arms}]=crossings6
 assert.equal(arms.length,4)
 for(const {a,w,cross,length} of arms){
  // The runtime clearance grid only indexes vehicles up to a 6 m radius.
  for(let j=0;j<4;j++)for(let k=0;k<length;k+=.5){
   const u=(k+Math.min(k+.5,length))*.5,v=w*((j+.5)/4-.5)
   assert(!overlap(x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),0,a,u-k,w/8))
  }
  const u=cross+.72,v=-w*.5-.76
  assert(!overlap(x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),0,a,.21,.21))
 }
 const trees=ST.points.filter(p=>p[5]==='court')
 assert.equal(trees.length,6)
 for(const [kind,X,Z,A] of trees){
  assert.equal(kind,'avenue')
  assert(!overlap(X,Z,0,A,1.6,1.6))
  assert(Math.abs((X-x)*Math.sin(A)-(Z-z)*Math.cos(A)-10.15)<1e-8)
 }
 assert(strokes.length>90&&strokes.every(s=>s.every(Number.isFinite)))
 for(const [X,Y,Z,W,H,B,m,a] of boxes)assert(!overlap(X,Z,Y,a,W/2,B/2))
 const {at,links}=ST.court,[X,Z]=D.roads[links[0]][2],L=Math.hypot(x-X,z-Z)
 for(const sign of [-1,1])for(const lane of [0,1]){
  const target=sign*(lane+.5),raw=3.5*target-1.75,lat=u=>street.lateral(at-u,{lane,sign},raw)
  assert(Math.abs(lat(0)-target*3.5)<1e-8)
  assert(Math.abs(lat(L-1e-6)-target*widths[941]/4)<1e-8)
  // Compare the same lane just before and after each splice.
  const [p,q]=D.roads[2343][2],[r,t]=D.roads[2209][2]
  for(const [left,right,u] of [[941,2343,L+Math.hypot(X-p,Z-q)],[2343,links[0],L],
                             [links[0],links[1],0],[links[1],2209,-Math.hypot(x-r,z-t)]]){
   function position(id,before){
    const road=D.roads[id],line=road[2],w=roadWidths.get(line)
    const [a,b,c,d]=before?line.slice(-4):line.slice(0,4)
    const len=Math.hypot(c-a,d-b),angle=Math.atan2(d-b,c-a)
    const seg={x:a,z:b,s:at-u-(before?len:0),dx:Math.cos(angle),dz:Math.sin(angle)}
    return street.pose(at-u+(before?-1:1)*1e-6,{lane,sign},road[3]===5?raw:target*w/4,seg)
   }
   const [A,B,C]=position(left,true),[E,F,G]=position(right,false)
   assert(Math.hypot(A-E,B-F,C-G)<1e-5)
  }
  for(let u=.25;u<=L;u+=.25){
   assert(Math.abs(lat(u)-lat(u-.25))<.06)
   assert(Math.abs(lat(u))+1.02<=8.75)
  }
 }
 for(const density of [.55,1,4]){
  let speeds=0,crosswalks=0
  const g={save(){},restore(){},translate(){},rotate(){},scale(){},fillText(t){if(t==='50')speeds++},
   fillRect(u,v,w){if(w===.46)crosswalks++}}
  street.draw(g,(p,o,w,c,d)=>assert(p.every(Number.isFinite)&&w>0),density)
  assert.equal(speeds,density>.55?3:0)
  assert.equal(crosswalks,density>.55?4:0)
 }
})
