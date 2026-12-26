// Synthetic metre-scale tests. No map data or API key needed.
const {test}=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {displayWidths,splitRoads,sections,reviews}=require('./audit.cjs')
const applyDetails=require('./details.cjs')
test('Only adjust a broad envelope when there is room for every lane',()=>{
 const road=(z,n,w)=>['secondary','',[0,z,50,z],n,0,w]
 const b=[]
 b[8]=[4,10,14,10,14,15,4,15];b[13]=4
 const data={roads:[road(0,4,30),road(3,4,30),road(12,4,30),road(-20,4,30),road(0,4,18),road(0,0,30)],buildings:[b]}
 assert.deepEqual(displayWidths(data),{0:19.4})
 assert.equal(data.roads[0][5],30)
})
test('Crossings split both lines without adding length',()=>{
 const roads=splitRoads([[0,'A',[0,0,200,0]],[0,'B',[100,-10,100,10]]])
 for(const [i,r] of roads.entries()){
  const rows=[...sections(r)]
  assert.equal(rows.length,i?2:4)
  assert(rows.every(q=>q.b>q.a&&q.b-q.a<=75))
  assert.equal(rows.reduce((sum,q)=>sum+q.b-q.a,0),i?20:200)
 }
})
test('Site details use local coordinates, positive widths and a shared car and bay centre',()=>{
 const d={lon:127,lat:37,dx:100,dy:100,w:50,h:50,paths5:[]},f={lanes:[],parking:[],bays:[]}
 const row={source:'https://example.org/',date:'2026-01-01',points:[[127,37],[127.25,37.25]],width:4,kind:'access'}
 applyDetails([row,{...row,kind:'foot',width:1.7},{...row,kind:'bay',points:[[127,37]],angle:90,car:0}],d,f)
 assert.deepEqual(f.lanes,[[0,0,25,-25]]);assert.deepEqual(f.lanes,d.paths5)
 assert.equal(f.laneWidths[0],4);assert.equal(f.footWidths[0],1.7)
 assert.deepEqual(f.bays,[[0,0,0]]);assert.deepEqual(f.parking,[[0,0,Math.PI/2,0]])
 for(const invalid of [{date:''},{source:''},{width:0},{points:[[127,37],[128,37]]}])assert.throws(()=>applyDetails([{...row,...invalid}],d,f))
})
test('A review must have three dated views before it can count as complete',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'krmini-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const file=path.join(dir,'observations.json')
 const row={task:'test',checked:'2026-01-01',reviewer:'tester',notes:'test',status:'직접완료',sources:[]}
 const read=()=>{fs.writeFileSync(file,JSON.stringify({reviews:[row]}));return reviews(file)}
 for(const view of ['일반','위성','거리뷰']){
  assert.throws(read)
  row.sources.push({view,url:'https://example.org',date:'2026-01-01'})
 }
 const log=read();assert.deepEqual(log.unmatched(),['test'])
 assert.equal(log.get('test')[0],'직접완료');assert.deepEqual(log.unmatched(),[])
 Object.assign(row.sources[2],{date:null,month:'2024-05'})
 assert.throws(read,/incomplete review/)
 row.status='일부확인'
 assert.match(read().get('test')[5],/거리뷰 2024-05 /)
 row.sources[2].month='2024-13'
 assert.throws(read,/missing evidence/)
})
