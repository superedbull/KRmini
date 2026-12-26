// node --test sokcho/corridors.test.cjs
'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {parse,plan,generate}=require('./corridors.cjs')
const source=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
test('Sokcho paints narrow, medium, wide and motorway carriageways with the junction colour',()=>{
 const text=source('basemap.js')
 const paint=text.slice(text.indexOf('const roadAsphalt'),text.indexOf('function drawStreetMap'))
 const fineRoads=[4,6,12,13].map((w,i)=>({w,k:i===3?'motorway':'residential',a:[i,0,i,10]}))
 const last=new Map(),drawn=[]
 const overlay=name=>({bounds:{},draw(){drawn.push(name)}})
 const g={beginPath(){},setLineDash(){},moveTo(x){this.x=x},lineTo(){},
  stroke(){last.set(this.x,[this.lineWidth,this.strokeStyle])}}
 const color=require('node:vm').runInNewContext(paint+'\nroadPaint(g,b=>b!==null,0,0,100,true,.55);roadAsphalt',{
  g,REGION:{id:'sokcho'},fineRoads,D:{},F:{bays:[]},lanesExtents:[],paths5Extents:[],
  cheongdaeStreet:overlay('청대로'),courtStreet:overlay('법원사거리'),
  portStreet:overlay('대포항길'),approachRoad:overlay('설악금강대교로'),
  hypot:Math.hypot,clamp:(v,a,b)=>Math.min(b,Math.max(a,v))
 })
 assert.equal(color,'#565d62')
 assert.deepEqual(drawn.sort(),['대포항길','법원사거리','설악금강대교로','청대로'])
 for(const [i,r] of fineRoads.entries())assert.deepEqual(last.get(i),[r.w,color])
 assert.match(source('build.cjs'),/region==='sokcho'&&f==='junctions'.*g\.fillStyle=roadAsphalt/)
})
test('quoted ledger cells, including embedded line breaks',()=>{
 assert.deepEqual(parse('\uFEFFa,b\r\n"text, ""1""\n2",\r\n'),[{a:'text, "1"\n2',b:''}])
})
test('reversed GIS edges, fork, closed loop and disconnected stub',()=>{
 const line=(x,z,u,v)=>({name:'동해대로',start:[x,z],end:[u,v],length:Math.hypot(x-u,z-v)})
 const edges=[line(0,5,0,0),line(0,5,0,10),line(0,5,3,5),line(3,5,2,7),line(2,7,0,5),line(3,8,3,9)]
 const {roads,teams}=plan(edges)
 assert.deepEqual(roads[0].meet,[0,5])
 assert.equal(roads[0].parts.length,2)
 assert.equal(teams.북[0].dir,1)
 assert.equal(teams.남[0].dir,1)
 assert.equal(teams.남[0].to,teams.북[0].to)
 assert.equal(new Set([...teams.북,...teams.남]).size,edges.length)
})
test('all GIS sections, directions, buildings and shops assigned once',()=>{
 const result=generate()
 const load=name=>parse(fs.readFileSync(path.join(__dirname,'dist','audit',name+'.csv'),'utf8'))
 const routes=load('corridors'),assets=load('corridor-fronts')
 const changes=load('corridor-changes'),issues=load('corridor-issues')
 const {v2,v3}=result.comparison
 assert.equal(v2.excludedMotorwayLines,4)
 assert.equal(v2.excludedSections,108)
 assert.equal(v2.colorTransitions,507)
 assert.equal(v2.gapCandidates,232)
 assert.equal(v3.excludedSections,0)
 assert.equal(v3.colorTransitions,0)
 assert.equal(v3.gapCandidates,230)
 const connections=changes.filter(r=>r.비교항목==='3판 화면 연결')
 assert.equal(connections.length,2)
 assert.deepEqual(v3.displayLinks.map(l=>[l.name,l.lines,l.straightM,l.relatedCandidates]),[
  ['대포항길',[1978,2604],26.544,2],['설악금강대교로',[1967,1968],54.532,0]
 ])
 for(const link of v3.displayLinks){
  const c=connections.find(r=>r.도로명===link.name)
  assert.equal(+c.간격m,link.straightM)
  const ends=[c.구간키,c.상대구간키].map(k=>routes.find(r=>r.구간키===k))
  assert.deepEqual(ends.map(r=>+r.원선번호),link.lines)
  assert(ends.every(r=>r.화면변경.includes('3판 화면 연결')))
  assert(ends.every(r=>!r.검토후보.includes('노면 틈 후보')))
 }
 assert.equal(changes.filter(r=>r.비교항목==='3판 화면 보완 관련').length,2)
 assert.equal(changes.filter(r=>r.비교항목==='2판 차도색 제외').length,v2.excludedSections)
 assert.equal(changes.filter(r=>r.비교항목==='2판 차도색 전환').length,v2.colorTransitions)
 assert(issues.every(r=>!r.판독대상.includes('차도색')&&!(r.도로명==='대포항길'&&r.판독대상==='노면 틈 후보')))
 assert(routes.every(r=>r['3판기본색']===v3.asphalt))
 assert.equal(routes.filter(r=>r['2판기본색']==='일반채색 제외').length,108)
 assert.equal(result.sections,5540)
 assert.equal(new Set(routes.map(r=>r.원선번호)).size,2624)
 assert.equal(result.lengthM,248131.823)
 const keys=new Set(routes.flatMap(r=>[r.진행방향키,r.반대방향키]))
 assert.equal(keys.size,result.sections*2)
 for(const r of load('road-directions'))assert(keys.has(r.방향키))
 const names=new Set(assets.map(r=>r.종류+r.번호))
 assert.equal(names.size,assets.length)
 assert.equal(names.size,require('./data/district.json').buildings.length+require('./data/stores.json').length)
 const assignments=new Map(routes.map(r=>[r.구간키,r]))
 for(const r of assets){
  if(r.팀==='별도'){assert(!r.구간키);continue}
  const e=assignments.get(r.구간키)
  assert.equal(r.팀,e.팀);assert.equal(r.팀순서,e.팀순서)
  if(r.종류==='건물')assert(e.담당건물.split(' ').includes(r.번호))
 }
 for(const road of result.roads.slice(0,6)){
  const rows=routes.filter(r=>r.도로명===road.name)
  const z=rows.flatMap(r=>[+r.시작Z,+r.끝Z])
  assert.equal(+rows.find(r=>r.팀==='북').시작Z,Math.min(...z))
  assert.equal(+rows.find(r=>r.팀==='남').시작Z,Math.max(...z))
  const meeting=rows.filter(r=>r.합류점)
  assert.equal(meeting.length,2)
  assert.notEqual(meeting[0].팀,meeting[1].팀)
  for(const r of meeting)assert.deepEqual([+r.끝X,+r.끝Z],road.meeting)
  const steps=['북','남'].map(team=>rows.find(r=>r.팀===team).팀순서+' → '+meeting.find(r=>r.팀===team).팀순서)
  assert(source('CORRIDORS.md').includes('| '+road.name+' | '+steps.join(' | ')+' |'))
 }
})
