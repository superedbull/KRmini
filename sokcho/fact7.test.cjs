'use strict'
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm'),fs=require('node:fs')
const original=require('./data/district.json'),street=require('./data/streets.json')
const apply=require('./fact7.cjs'),{edge,nearby}=require('./audit.cjs')
const pts=a=>Array.from({length:a.length/2},(_,i)=>a.slice(2*i,2*i+2))
const D={roads:structuredClone(original.roads),buildings:original.buildings},ST=structuredClone(street),widths={}
apply(D,ST,widths)
const f=ST.fact7,road=id=>D.roads[id][2]
test('Two separate mouths at Daepo reservoir join the correct roads. The expressway never becomes a junction.',()=>{
 assert.deepEqual(road(f.elbow).slice(0,2),original.roads[1717][2].slice(-2))
 assert.deepEqual(road(f.mouth).slice(0,2),road(1765).slice(0,2))
 assert.deepEqual(road(f.mouth).slice(-2),road(139).slice(0,2))
 assert.deepEqual(road(f.dam).slice(-2),road(1729).slice(0,2))
 assert.deepEqual(road(f.lower).slice(-2),f.signal)
 assert(pts(road(678)).some(p=>String(p)===String(f.signal)))
 assert.equal(road(668).length,original.roads[668][2].length)
 assert.deepEqual(f.merged,[156])
 assert.equal(f.vehicle,street.routes.length)
 const motorway=new Set(pts(road(668)).map(String))
 for(const [id,tags] of Object.entries(f.refs)){
  const path=ST.routes[id][4]
  assert.equal(tags.length,path.length/2-1)
  for(let j=0;j<tags.length;j++){
   const seg=path.slice(2*j,2*j+4),a=road(tags[j]-1)
   assert(a.some((_,k)=>!(k%2)&&seg.every((p,l)=>a[k+l]===p)))
   assert(!motorway.has(String(seg.slice(0,2))))
  }
 }
 assert.throws(()=>apply(D,ST,widths))
})
test('Factories remain visible. The reservoir route clears buildings and wet cells.',()=>{
 const cells=new Uint8Array(original.dem.length)
 let at=0;original.wet.forEach((n,k)=>{cells.fill(k%2,at,at+n);at+=n})
 const bld=[]
 for(const [i,b] of D.buildings.entries()){
  if(b[2]<5||b[2]>1180||b[3]<2070||b[3]>3290)continue
  const p=pts(b[8].slice(0,b[13]*2))
  bld.push([i,{p:b.slice(2,4),rim:p.map((q,j)=>edge(q,p[(j+1)%p.length]))}])
 }
 for(const i of [...f.links,139,1765,1717]){
  const p=pts(road(i)),edges=p.slice(1).map((q,j)=>edge(p[j],q)),radius=(widths[i]??D.roads[i][5])/2
  for(const [b,lot] of bld)assert(nearby(edges,lot).gap>radius+.5,'R'+i+' B'+b)
  for(const {a,dir,L2} of edges){
   const count=Math.ceil(Math.sqrt(L2))
   for(let n=0;n<count;n++){
    const x=a[0]+dir[0]*n/count,z=a[1]+dir[1]*n/count
    for(const offset of [-radius,0,radius]){
     const ix=Math.round((x-original.start[0]-offset*dir[1]/Math.sqrt(L2))/16)
     const iz=Math.round((z-original.start[1]+offset*dir[0]/Math.sqrt(L2))/16)
     assert.equal(cells[original.n*iz+ix],0,'R'+i+' wet at '+x+' '+z)
    }
   }
  }
 }
})
test('Highway deck cut matches the two ground sections and detail paint restores state',()=>{
 const code=fs.readFileSync(require('node:path').join(__dirname,'fact7.js'),'utf8')
 for(const sourceWidths of [false,true]){
  const mesh=[],flat=[],marks=[],piers=[]
  const layer=vm.runInNewContext(code+'\nfact7Street',{D,ST,sourceWidths,extents:a=>({a}),swatch:()=>1,
   altitude:(x,z)=>.023*x+.016*z,roofs:D.buildings.map(b=>b[4]),roadAsphalt:'#565d62',
   quad:(a,b,c,d)=>{mesh.push(...a,...b,...c,...d);flat.push([a,b,c,d])},
   tri:(a,b,c)=>mesh.push(...a,...b,...c),sectionOf:()=>({l:12}),
   surface:(e,...v)=>mesh.push(...v),box:(...v)=>{mesh.push(...v);if(v[3]===2.24)piers.push(v)}})
  const [s,n]=layer.splitDeck({a:road(668)})
  assert.deepEqual(s.a.slice(-2),[201.89,3199.24])
  assert.deepEqual(n.a.slice(0,2),[154.4,3015.45])
  for(const path of [s,n]){
   const paint=[]
   layer.approach(path.a,(a,u,w)=>{assert.equal(a,path.a);paint.push([u,w])},.13)
   assert.deepEqual(paint,[[0,.7],[-10.16,.18],[-5.3,.15],[10.16,.18],[5.3,.15]])
  }
  layer.build()
  assert(mesh.length>2000&&mesh.every(Number.isFinite))
  const contacts=flat.flat().filter(([x,,z])=>Math.abs(x-178.55)<.01&&Math.abs(z-3097.52)<.01)
  assert(contacts.length>0&&contacts.every(([x,y,z])=>y-(.023*x+.016*z)>7))
  assert.equal(piers.length,4)
  for(const [x,base,z,,h] of piers){
   // Each pier has the coordinates of the matching longitudinal deck strip.
   const edge=flat.flat().filter(([u,,v])=>Math.abs(Math.hypot(u-x,v-z)-4)<.01)
   assert(edge.length>0)
   const cap=base+h,pavement=Math.max(...edge.map(p=>p[1]))-.96
   assert(cap<pavement-.35&&cap>pavement-1.52,'pier cap outside bridge slab')
  }
  let depth=0
  const g={save(){depth++},restore(){depth--},translate(){},rotate(){},fillRect(...v){marks.push(...v)}}
  const stroke=(a,u,w)=>marks.push(...a,u,w)
  layer.draw(g,stroke,.55)
  assert.equal(marks.length,0)
  layer.draw(g,stroke,2)
  assert.equal(depth,0)
  assert(marks.every(Number.isFinite))
  assert.equal(marks.length===0,sourceWidths)
 }
})
