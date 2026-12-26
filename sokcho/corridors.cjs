// node sokcho/corridors.cjs — rebuild the source audit, then plan visual checks.
// Directions and evidence always come from audit.cjs. No synthetic joins or
// modification of the GIS, observation statuses, or generated source ledgers.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {sections,splitRoads,links}=require('./audit.cjs')
const out=path.join(__dirname,'dist','audit')
const priority=['동해대로','해오름로','대포항길','중앙로','청초호반로','설악금강대교로']
const mm=x=>+x.toFixed(3)
const order=([x,z],[u,v])=>z-v||x-u
const list=s=>s?s.split(' ').map(Number):[]
const sum=a=>a.reduce((s,e)=>s+e.length,0)
const counts=a=>a.reduce((o,k)=>{o[k]=(o[k]||0)+1;return o},{})
function parse(text){
 // The audit may quote multiline notes, commas in map URLs and double quotes.
 const row=[],rows=[],re=/(?:"((?:""|[^"])*)"|([^,"\r\n]*))(,|\r?\n)/y
 text=text.replace(/^\uFEFF/,'')
 if(!text.endsWith('\n'))text+='\n'
 while(re.lastIndex<text.length){
  const m=re.exec(text)
  assert(m,'invalid audit CSV')
  row.push(m[2]??m[1].replaceAll('""','"'))
  if(m[3]!==',')rows.push(row.splice(0))
 }
 const fields=rows.shift()
 return rows.map(r=>{
  assert.equal(r.length,fields.length)
  return Object.fromEntries(fields.map((k,i)=>[k,r[i]]))
 })
}
const read=name=>parse(fs.readFileSync(path.join(out,name+'.csv'),'utf8'))
function save(file,body){
 const dest=path.join(out,file)
 fs.writeFileSync(dest+'.tmp',body)
 fs.renameSync(dest+'.tmp',dest)
}
function csv(name,columns,rows){
 const heads=columns.split(' ')
 const escape=v=>{
  const s=typeof v==='string'&&/^\s*[-=+@]/.test(v)?"'"+v:String(v??'')
  return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s
 }
 save(name+'.csv','\uFEFF'+heads.join(',')+'\r\n'+rows.map(row=>{
  assert.equal(row.length,heads.length,name)
  return row.map(escape).join(',')+'\r\n'
 }).join(''))
}
// Endpoints are the exact millimetre coordinates from the source ledger.
// A road name is not a licence to traverse a gap or a nearby parallel road.
function graph(edges){
 const nodes=new Map()
 function vertex(p){
  const k=p.join(',')
  if(!nodes.has(k))nodes.set(k,{p,edges:[]})
  return nodes.get(k)
 }
 for(const e of edges){
  e.a=vertex(e.start);e.b=vertex(e.end)
  e.a.edges.push(e);e.b.edges.push(e)
 }
 const parts=[]
 for(const node of [...nodes.values()].sort((a,b)=>order(a.p,b.p))){
  if(node.part)continue
  const c={nodes:[node],edges:[],id:parts.length+1}
  parts.push(c);node.part=c
  for(const u of c.nodes)for(const e of u.edges){
   if(e.part)continue
   c.edges.push(e);e.part=c
   const v=other(e,u)
   if(!v.part){v.part=c;c.nodes.push(v)}
  }
 }
 return parts
}
const other=(e,u)=>u===e.a?e.b:e.a
function orient(e,u){
 return {e,from:u,to:other(e,u),dir:e.a===u?0:1}
}
// The spine follows the shortest connected path between the north and south
// extremes (west/east breaks ties). All edges off it are retained as branches.
function spine(c){
 const sorted=c.nodes.slice().sort((a,b)=>order(a.p,b.p)),start=sorted[0],end=sorted.at(-1)
 if(start===end)return [orient(c.edges[0],start)]
 const dist=new Map([[start,0]]),prev=new Map(),queue=new Set([start])
 while(queue.size){
  let u
  for(const v of queue)if(!u||dist.get(v)<dist.get(u))u=v
  if(u===end)break
  queue.delete(u)
  for(const e of u.edges){
   const v=other(e,u),d=dist.get(u)+e.length
   if(d>=(dist.get(v)??Infinity))continue
   dist.set(v,d);prev.set(v,orient(e,u));queue.add(v)
  }
 }
 const trail=[]
 for(let v=end;v!==start;v=prev.get(v).from)trail.push(prev.get(v))
 return trail.reverse()
}
function plan(edges){
 const groups=new Map()
 for(const e of edges){
  const name=e.name||'무명 원선 '+e.id
  if(!groups.has(name))groups.set(name,{name,edges:[],rank:priority.indexOf(name)})
  groups.get(name).edges.push(e)
 }
 const roads=[...groups.values()]
 for(const r of roads){
  r.parts=graph(r.edges)
  r.paths=r.parts.map(spine)
  r.start=r.paths[0][0].from.p
 }
 roads.sort((a,b)=>(a.rank<0?Infinity:a.rank)-(b.rank<0?Infinity:b.rank)||order(a.start,b.start)||a.name.localeCompare(b.name,'ko'))
 const teams={북:[],남:[]},loads={북:0,남:0}
 for(const road of roads){
  const north=road.paths[0]
  const south=road.paths.reduce((a,b)=>order(a.at(-1).to.p,b.at(-1).to.p)>0?a:b)
  // A short parallel stub may begin farther south than the main component
  // begins. Start from the actual southern limit, not that stub.
  const rest=road.paths.filter(p=>p!==north&&p!==south)
  const main=north===south?north:[north,...rest,south].flat()
  const total=sum(main.map(p=>p.e)),seen=new Set(),branches=[]
  // Choose a real meeting node near half of the main length. Never put the
  // handover across a break. If every piece is isolated, record no meeting.
  let position=0,best=Infinity,cut=0
  for(let j=1;j<main.length;j++){
   position+=main[j-1].e.length
   if(main[j-1].to!==main[j].from)continue
   if(Math.abs(position-total/2)<best){cut=j;best=Math.abs(position-total/2)}
  }
  if(cut)road.meet=main[cut].from.p
  else cut=main.length===1?(loads.북<=loads.남?1:0):Math.floor(main.length/2)
  const assign=(step,team,trail)=>{
   const {e,from,to,dir}=step
   assert(!e.team)
   Object.assign(e,{road,team,trail,from,to,dir,seq:teams[team].push(e)})
   loads[team]+=e.length
   seen.add(from);seen.add(to)
  }
  const trunks={북:main.slice(0,cut),남:main.slice(cut).reverse().map(p=>orient(p.e,p.to))}
  for(const [team,steps] of Object.entries(trunks)){
   for(const s of steps){
    assign(s,team,'주경로')
    branches.push([s.from,team],[s.to,team])
   }
  }
  if(north===south)for(const path of rest){
   const team=order(path[0].from.p,road.meet||north.at(-1).to.p)<=0?'북':'남'
   const steps=team==='북'?path:path.slice().reverse().map(p=>orient(p.e,p.to))
   for(const s of steps){
    assign(s,team,'별도 연결묶음')
    branches.push([s.from,team],[s.to,team])
   }
  }
  // A branch starts from an already reached node. On returning to a fork
  // use a new trail, never count the walked-back segment twice.
  let id=0
  for(const [anchor,team] of branches)for(const first of anchor.edges){
   if(first.team)continue
   const label='지선'+(++id)
   let u=anchor,e=first
   while(e){
    const step=orient(e,u),v=step.to,close=seen.has(v)
    assign(step,team,label);branches.push([v,team])
    if(close||v.edges.length!==2)break
    u=v;e=v.edges.find(x=>!x.team)
   }
  }
  road.branches=id
  assert(road.edges.every(e=>e.team))
 }
 assert.equal(new Set([...teams.북,...teams.남]).size,edges.length)
 return {teams,roads}
}
function project(p,e){
 let best=Infinity,point,side
 for(const {a,dir:[dx,dz],L2} of e.shape.edges){
  if(!L2)continue
  const x=p[0]-a[0],z=p[1]-a[1],t=Math.max(0,Math.min(1,(dx*x+dz*z)/L2))
  const d=Math.hypot(x-dx*t,z-dz*t)
  if(d>=best)continue
  best=d;point=[a[0]+t*dx,a[1]+t*dz]
  side=['좌','중','우'][1+Math.sign(dx*z-dz*x)*(e.dir?-1:1)]
 }
 return {d:best,point,side}
}
function sourceEdges(d,rows){
 const originals=splitRoads(d.roads),edges=[]
 for(const [id,road] of originals.entries())for(const shape of sections(road)){
  const pair=rows.slice(edges.length*2,edges.length*2+2),[r,b]=pair,key=r.방향키.slice(0,-1)
  const start=[+r.시작X,+r.시작Z],end=[+r.끝X,+r.끝Z]
  assert.equal(+r.원선번호,id);assert.equal(r.방향키,key+'+');assert.equal(b.방향키,key+'-')
  assert.deepEqual(start,shape.pts[0].map(mm));assert.deepEqual(end,shape.pts.at(-1).map(mm))
  assert.deepEqual([b.시작X,b.시작Z,b.끝X,b.끝Z,b.좌측건물,b.중간건물,b.우측건물],[r.끝X,r.끝Z,r.시작X,r.시작Z,r.우측건물,r.중간건물,r.좌측건물])
  const w=+r.화면차도폭m
  const v2Color=r.분류==='motorway'?'일반채색 제외':w<5?'#8b8d89':w<8?'#6c7174':'#565d62'
  edges.push({id,key,pair,name:r.도로명,start,end,w,shape,length:shape.b-shape.a,
   v2Color,build:[],shops:[],flags:new Set(),changes:new Set()})
 }
 assert.equal(rows.length,2*edges.length)
 assert.equal(new Set(edges.map(e=>e.key)).size,edges.length)
 return edges
}
// Read only literal display settings, never evaluate browser code. A changed
// source endpoint must not silently inherit an old display-only repair.
function rendering(edges){
 const read=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
 const paint=read('basemap')
 const color=paint.match(/\bconst\s+roadAsphalt\s*=\s*['"](#[\da-f]{6})['"]/i)?.[1]
 assert(color&&/uniformRoads\s*\?\s*roadAsphalt/.test(paint),'일반 아스팔트색 재확인')
 assert(/uniformRoads\s*\|\|\s*b\.k\s*!==?\s*['"]motorway['"]/.test(paint),'자동차전용도로 도색 재확인')
 function connection(name,file,pattern,renderer,lines,spurId){
  assert(paint.includes(renderer+'.draw('),name+' 화면 보완 재확인')
  const values=read(file).match(pattern)?.[1]
  assert(values,name+' 화면 연결선 재확인')
  const points=JSON.parse(values)
  assert(points.length>=4&&points.length%2===0)
  const start=points.slice(0,2),end=points.slice(-2)
  const terminal=(id,p)=>{
   const found=edges.filter(e=>e.id===id&&e.name===name&&[e.start,e.end].some(q=>q[0]===p[0]&&q[1]===p[1]))
   assert.equal(found.length,1,name+' 원선과 연결점 재확인 '+id)
   return found[0]
  }
  const a=terminal(lines[0],start),b=terminal(lines[1],end)
  const spur=spurId==null?null:terminal(spurId,start)
  const straightM=mm(Math.hypot(start[0]-end[0],start[1]-end[1]))
  const covered=(e,f)=>(e===b&&(f===a||f===spur))||(f===b&&(e===a||e===spur))
  return {a,b,covered,record:{name,lines,start,end,straightM,relatedCandidates:0}}
 }
 return {color,repairs:[
  connection('대포항길','port',/\bconst\s+portLink\s*=\s*(\[[\s\d.,-]+\])/,'portStreet',[1978,2604],2619),
  connection('설악금강대교로','cheongho',/\bconst\s+bridgeLink\s*=\s*(\[[\s\d.,-]+\])/,'approachRoad',[1967,1968])
 ]}
}
function diagnose(d,edges,roads){
 const events=[],history=[],degree=new Map(),duplicates=new Map(),gaps=new Set()
 const {color,repairs}=rendering(edges)
 function change(type,e,p,f,dist,why){
  history.push([type,e.road.name,e.part.id,e.key,f?.key,dist==null?'':mm(dist),...p.map(mm),why,...links(d,p)])
  e.changes.add(type);f?.changes.add(type)
 }
 // Register every observed display link, including those beyond the 30 m
 // search radius. Never introduce artificial GIS edges into the team plan.
 for(const {a,b,record} of repairs)
  change('3판 화면 연결',a,record.start,b,record.straightM,'원선 '+record.lines.join('~')+' 끝점 직선거리. 원선과 검수 거리 유지')
 function mark(type,e,p,f,dist,why){
  events.push([type,e.road.name,e.part.id,e.key,f?.key,dist==null?'':mm(dist),...p.map(mm),why,...links(d,p)])
  e.flags.add(type);f?.flags.add(type)
 }
 for(const e of edges){
  for(const p of [e.start,e.end])degree.set(p.join(','),(degree.get(p.join(','))||0)+1)
  e.color=color
  if(e.pair[0].분류==='motorway')
   change('2판 차도색 제외',e,e.shape.mid,null,null,'자동차전용도로 원선 '+e.id+' / 3판 '+color)
  const pts=e.shape.pts.map(p=>p.map(mm)),key=[JSON.stringify(pts),JSON.stringify(pts.reverse())].sort()[0]
  if(duplicates.has(key))mark('동일선 후보',e,e.shape.mid,duplicates.get(key),0,'구간 좌표열이 정방향 또는 역방향으로 동일')
  else duplicates.set(key,e)
 }
 for(const r of roads)for(const c of r.parts)for(const v of c.nodes){
  const [e]=v.edges,p=v.p
  if(v.edges.length>2){
   mark('동명 분기',e,p,null,null,v.edges.map(f=>f.key).join(' '))
   for(const f of v.edges)f.flags.add('동명 분기')
  }
  if(new Set(v.edges.map(f=>f.v2Color)).size>1){
   change('2판 차도색 전환',e,p,null,null,v.edges.map(f=>f.key+' '+f.w+'m '+f.v2Color).join(' / ')+' / 3판 '+color)
   for(const f of v.edges)f.changes.add('2판 차도색 전환')
  }
  if(v.edges.length!==1)continue
  if(degree.get(p.join(','))===1){
   const boundary=Math.abs(p[0])>=d.w-.001||Math.abs(p[1])>=d.h-.001
   mark(boundary?'지도 경계':'단일 끝점',e,p,null,null,boundary?'지도 범위 끝':'다른 중심선이 닿지 않음. 막다른 길 포함')
  }
  // Shortest gap from a terminal to a different same-name component. Do
  // not call it a missing road or automatically bridge across a junction.
  if(!e.name||r.parts.length===1)continue
  let best=Infinity,to,q
  for(const f of r.edges)if(f.part!==c){
   const hit=project(p,f)
   if(hit.d<best){best=hit.d;to=f;q=hit.point}
  }
  if(best>30)continue
  const key=[p.join(','),q.map(mm).join(',')].sort().join('|')
  if(gaps.has(key))continue
  gaps.add(key)
  const reason='상대점 '+q.map(mm).join(' ')+' / 두 화면 반폭 합 '+mm((e.w+to.w)/2)+'m'
  const repair=repairs.find(r=>r.covered(e,to))
  if(best>(e.w+to.w)/2&&repair){
   repair.record.relatedCandidates++
   change('3판 화면 보완 관련',e,p,to,best,reason+' / 화면 연결 원선 '+repair.record.lines.join('~'))
  }else mark(best>(e.w+to.w)/2?'노면 틈 후보':'중심선 틈',e,p,to,best,reason)
 }
 const columns='도로명 연결묶음 구간키 상대구간키 간격m X Z 근거 네이버일반 네이버위성 카카오로드뷰'
 csv('corridor-issues','판독대상 '+columns,events)
 csv('corridor-changes','비교항목 '+columns,history)
 const issues=counts(events.map(r=>r[0])),changes=counts(history.map(r=>r[0]))
 const motorways=edges.filter(e=>e.pair[0].분류==='motorway')
 const related=changes['3판 화면 보완 관련']||0,remaining=issues['노면 틈 후보']||0
 const comparison={
  v2:{excludedMotorwayLines:new Set(motorways.map(e=>e.id)).size,excludedSections:changes['2판 차도색 제외']||0,
   excludedLengthM:mm(sum(motorways)),colorTransitions:changes['2판 차도색 전환']||0,gapCandidates:remaining+related},
  v3:{asphalt:color,excludedSections:0,colorTransitions:0,gapCandidates:remaining,
   displayLinks:repairs.map(r=>r.record)}
 }
 return {issues,comparison}
}
const sideFields=['좌측건물','중간건물','우측건물']
function allocate(d,edges,lots,fronts,stores){
 const choices=lots.map(()=>[]),all=[],linked=new Set(),bins=new Map()
 for(const e of edges){
  const row=e.pair[e.dir]
  for(const [j,key] of sideFields.entries())for(const i of list(row[key]))choices[i].push({e,side:'좌중우'[j]})
  const [x,z]=e.shape.mid
  const k=Math.floor(x/100)+','+Math.floor(z/100)
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(e)
 }
 function closest(p,candidates,address){
  let owner,score=Infinity
  for(const {e,side} of candidates){
   const hit=project(p,e)
   if(!side&&hit.d>+e.pair[0].폭m/2+15)continue
   const cost=(e.name&&address.has(e.name)?0:1e5)+hit.d
   if(cost>=score)continue
   owner={e,side:side||hit.side};score=cost
  }
  return owner
 }
 const address=ids=>new Set(ids.map(j=>stores[j][5].split(' ')[0]))
 function store(j,b,owner){
  assert(!linked.has(j))
  linked.add(j)
  const s=stores[j],p=[(s[9]-d.lon)*d.dx,(d.lat-s[10])*d.dy]
  if(!b){
   const candidates=[]
   for(let x=Math.floor(p[0]/100)-1;x<=Math.floor(p[0]/100)+1;x++)
    for(let z=Math.floor(p[1]/100)-1;z<=Math.floor(p[1]/100)+1;z++)
     for(const e of bins.get(x+','+z)||[])candidates.push({e})
   owner=closest(p,candidates,address([j]))
  }
  const title=[s[0],s[1]].filter(Boolean).join(' ')
  owner?.e.shops.push([j,owner.side,title])
  add(owner,b,'상점',j,title,s[5],'대기',b?'건물 전면 자료':'좌표 후보',links(d,p))
 }
 function add(owner,b,kind,id,title,addr,status,reason,urls){
  const e=owner?.e
  all.push([e?.team||'별도',e?.seq,e?.road.name,e?.key,owner?.side,kind,id,b?.건물키,b?.건물번호,title,addr,status,reason,...urls])
 }
 for(const [i,b] of lots.entries()){
  assert.equal(+b.건물번호,i)
  const ids=(fronts.shops[i]||[]).map(v=>v[2])
  const owner=closest([+b.X,+b.Z],choices[i],address(ids))
  owner?.e.build.push(i)
  add(owner,b,'건물',i,b.이름,b.지번,b.상태,owner?'인접 외곽':'도로권 밖',[b.네이버일반,b.네이버위성,b.카카오로드뷰])
  for(const j of ids)store(j,b,owner)
 }
 for(let j=0;j<stores.length;j++)if(!linked.has(j))store(j)
 assert.equal(all.length,lots.length+stores.length)
 all.sort((a,b)=>a[0].localeCompare(b[0],'ko')||a[1]-b[1]||a[8]-b[8])
 csv('corridor-fronts','팀 팀순서 도로명 구간키 위치 종류 번호 건물키 건물번호 명칭 주소 상태 배정근거 네이버일반 네이버위성 카카오로드뷰',all)
 return {buildings:counts(all.filter(r=>r[5]==='건물').map(r=>r[0])),shops:counts(all.filter(r=>r[5]==='상점').map(r=>r[0])),sources:counts(all.map(r=>r[12]))}
}
function generate(){
 execFileSync(process.execPath,[path.join(__dirname,'audit.cjs'),'sokcho'])
 const d=require('./data/district.json'),summary=JSON.parse(fs.readFileSync(path.join(out,'ledger-summary.json')))
 const edges=sourceEdges(d,read('road-directions')),lots=read('building-review'),{roads,teams}=plan(edges)
 const {issues,comparison}=diagnose(d,edges,roads)
 const fronts=allocate(d,edges,lots,require('./data/fronts.json'),require('./data/stores.json'))
 const rows=[]
 for(const [team,batch] of Object.entries(teams)){
  let prev
  for(const e of batch){
   const [a,b]=[e.pair[e.dir],e.pair[1-e.dir]]
   const connection=prev?.to===e.from?'연속':prev?.road===e.road&&prev.part===e.part?'분기점 복귀':'별도 진입'
   const atMeet=e.road.meet===e.to.p&&e.trail==='주경로'
   rows.push([team,e.seq,e.road.name,e.part.id,e.trail,connection,atMeet?'합류':'',e.key,a.방향키,b.방향키,
    a.상태,b.상태,a.원선번호,a.분류,a.폭m,a.화면차도폭m,e.v2Color,e.color,[...e.changes].join(' / '),a.차로수,a.일방통행,+a.길이m,...e.from.p,...e.to.p,
    ...sideFields.map(k=>a[k]),a.평면중첩후보,e.build.join(' '),e.build.filter(i=>lots[i].상태==='대기').length,
    e.shops.length,e.shops.map(([j,s,title])=>s+j+' '+title).join(' / '),[...e.flags].join(' / '),
    a.네이버일반,a.네이버위성,a.카카오로드뷰])
   prev=e
  }
 }
 assert.equal(rows.length,summary.sections)
 assert.equal(mm(sum(edges)),summary.lengthM)
 csv('corridors','팀 팀순서 도로명 연결묶음 경로 진입 합류점 구간키 진행방향키 반대방향키 진행상태 반대상태 원선번호 분류 폭m 화면차도폭m 2판기본색 3판기본색 화면변경 차로수 일방통행 길이m 시작X 시작Z 끝X 끝Z 좌측건물 중간건물 우측건물 평면중첩후보 담당건물 대기건물수 담당상가수 담당상가 검토후보 네이버일반 네이버위성 카카오로드뷰',rows)
 function stats(E){
  const done=E.filter(e=>e.pair.every(r=>r.상태==='직접완료'))
  return {sections:E.length,lengthM:mm(sum(E)),teams:counts(E.map(e=>e.team)),directions:counts(E.flatMap(e=>e.pair.map(r=>r.상태))),
   bothDone:done.length,doneM:mm(sum(done)),buildings:E.reduce((n,e)=>n+e.build.length,0),shops:E.reduce((n,e)=>n+e.shops.length,0),
   flaggedSections:counts(E.flatMap(e=>[...e.flags]))}
 }
 const result={...stats(edges),issues,comparison,fronts,buildingStatus:summary.reviews.buildings,unmatched:summary.unmatched,
  rules:[
   '같은 도로명의 검수 끝점이 1mm 좌표에서 일치할 때만 연결한다. 무명 도로는 원선별로 분리한다. 평면 교차에는 입체교차도 포함될 수 있다.',
   '연결 묶음별 북단부터 남단까지 최단 경로를 잡고 전체 주경로 절반에 가까운 실제 접점에서 팀을 나눈다. 단절 구간은 별도 진입, 지선은 분기점에 돌아가 검수한다. 합류점이 없으면 접속을 가정하지 않는다.',
   '한 구간의 양방향은 한 팀이 맡고 길이는 한 번만 더한다. 일방통행 역방향은 시각 대조용이다. 양쪽 모두 직접완료일 때만 완료 거리에 포함한다.',
   '좌우는 팀 진행 기준이며 원래 반폭+15m 안의 모든 인접 건물을 표시한다. 담당건물은 연결 상점의 도로명이 맞는 후보 우선, 다음은 대표점에서 가까운 한 구간만 배정한다.',
   '상점은 전면 자료의 담당 건물을 따르고 나머지는 좌표로 반폭+15m 안에서 후보를 고른다. 별도 대상은 도로 배정이 없다. 점포 자체의 검수 상태는 건물에서 승계하지 않는다.',
   '다른 동명 묶음까지 끝점에서 30m 이내 가장 가까운 선을 찾는다. 두 화면 반폭 합보다 큰 거리는 노면 틈 후보다. 대포항길 1978~2604 관련 두 후보만 이력으로 옮긴다. 설악금강대교로 1967~1968은 30m 밖이므로 화면 연결만 기록한다.',
   '2판의 자동차전용도로 일반 도색 제외와 폭 5m·8m 경계의 색 전환을 3판 비교값으로만 제시한다. 3판 일반 차도와 교차로는 같은 색이다. 교량과 별도 도색은 화면 대조가 필요하다.',
   '준비 단계에서 RDD009, 폭 4m 미만, 잘린 길이 1m 미만은 제외된다. 원자료 밖의 누락은 ground-review.csv와 지도를 역대조한다. 기하 후보만으로 검수 상태를 변경하지 않는다.'
  ],
  roads:roads.map(r=>({name:r.name,components:r.parts.length,branches:r.branches,meeting:r.meet||null,...stats(r.edges)}))}
 assert.equal(result.bothDone,summary.reviewedBothWays)
 assert.equal(result.doneM,summary.reviewedLengthM)
 save('corridor-summary.json',JSON.stringify(result,null,2)+'\n')
 return result
}
if(require.main===module){
 const {roads,...result}=generate()
 console.log(JSON.stringify({...result,roads:roads.length,priority:roads.slice(0,priority.length)},null,2))
}
module.exports={parse,plan,project,generate}
