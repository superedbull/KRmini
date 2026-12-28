// Distinguish road-centre IDs in the data from the traffic path IDs used
// for the Sokcho bridges. Never assign a bridge's lift by numeric coincidence.
let deckIDs25=null
function busDeck25(id,x,z){
 if(!deckIDs25){
  deckIDs25=new Map()
  for(const r of routes){
   if(r!==bridgeRoute&&r.name!=='청대로'&&r.id!==187&&r.id!==136&&r.id!==ST.abai5?.rampId)continue
   for(const ref of laneRefs[r.id]||[])if(ref)deckIDs25.set(abs(ref)-1,r)
  }
  const byName=new Map([['설악금강대교로',bridgeRoute],['청대로',routes.find(p=>p.name==='청대로')]])
  for(const r of fineRoads)if(!deckIDs25.has(r.id))
   deckIDs25.set(r.id,byName.get(r.name)||{id:-1,name:r.name})
 }
 return deckIDs25.get(id)||{id:-1,name:''}
}
// PTI publishes route variants. The municipal weekday schedule groups
// journeys differently, so only their public numbers are joined here.
// Exact ordered stop IDs only. A shared stretch may have been retained
// under another variant's ID. Preserve this itinerary's own stop indices.
function boarding25(record,parts){
 const list=[],used=new Set()
 for(const p of parts){
  if(p.stops.length>record.stops.length)continue
  const j=record.id===p.id?p.stops[0][3]-1:record.stops.findIndex(([id],i)=>
    id===p.stops[0][2]&&p.stops.every((s,n)=>record.stops[i+n]?.[0]===s[2]))
  if(j<0)continue
  const k=j+p.stops.length-1
  if(used.has(j+'-'+k))continue
  used.add(j+'-'+k)
  list.push({p,j,k})
 }
 return list.sort((a,b)=>a.j-b.j||b.k-a.k)
}
function listLines25(){
 const el=$('lineRows25'),norm=s=>String(s??'').replace(/\s+|번$/g,'').toLowerCase()
 const term=norm($('lineQ25').value)
 el.replaceChildren()
 function add(root,type,text,klass){
  const node=document.createElement(type);node.textContent=text
  if(klass)node.className=klass
  root.append(node);return node
 }
 const schedules=timetable25.services||[]
 const numbers=[...new Set([...schedules.map(s=>s.no),...registry25.map(s=>s.no)])]
 numbers.sort((a,b)=>Number(norm(b)===term)-Number(norm(a)===term)||a.localeCompare(b,'ko',{numeric:true}))
 let found=0
 for(const no of numbers){
  const parts=byNumber25.get(no)||[]
  if($('active25').checked&&!parts.length)continue
  const plans=schedules.filter(s=>s.no===no)
  const all=registry25.filter(s=>s.no===no)
  const has=s=>norm(s).includes(term)
  const matches=s=>[s.variant,s.company,s.origin,s.dest].some(has)
  const selected=all.filter(s=>has(no)||matches(s)||s.stops.some(([,name])=>has(name)))
  if(!selected.length&&!has(no)&&!plans.some(matches))continue
  found++
  const item=add(el,'article',''),top=add(item,'div','','line25')
  const detail=add(top,'button','','lineInfo25')
  const first=selected[0]||all[0]
  const from=first?.stops[0]?.[1]||plans[0]?.origin,to=first?.stops.at(-1)?.[1]||plans[0]?.dest
  add(detail,'b',no+'번'+(first?.partial?' · 주요 경유지':''))
  if(from&&to)add(detail,'span',from+(from===to?' 순환':' → '+to)+(all.length>1?' 외':''))
  add(detail,'small',(all.length?'정류장 경로 '+all.length+'개 · ':'')+'평일 배차표 보기 ﹀')
  const choices=selected.flatMap(s=>boarding25(s,parts).map(q=>q.p))
  const available=term&&!has(no)&&selected.length?choices:parts
  if(available.length){
   const r=available.reduce((a,b)=>a.length>b.length?a:b)
   add(top,'button','따라가기','board25').onclick=()=>startLine25(no,parts.indexOf(r))
  }else add(top,'small',parts.length?'경로 확인':'운행 경로 미연결')
  const more=add(item,'section','');more.hidden=true
  detail.setAttribute('aria-expanded','false')
  detail.onclick=()=>{
   more.hidden=!more.hidden
   detail.setAttribute('aria-expanded',String(!more.hidden))
   if(more.hidden||more.childElementCount)return
   const agency=add(more,'div','','timetable25')
   if(first?.partial)add(agency,'p','속초고등학교 방향 주요 경유지만 표시해요. 중간 정류장과 실제 운행 경로가 다를 수 있어요.')
   if(no==='66-1')add(agency,'p','66번 순환 자료에서 등교 경로를 분리했어요. 현재 66-1번과 세부 경로가 다를 수 있어요.')
   for(const p of plans){
    const time=p.first&&p.last?' · '+p.first+(p.last!==p.first?'–'+p.last:''):''
    add(agency,'p',p.variant+' · '+p.company+time+' · '+p.origin+' → '+p.dest)
   }
   const link=add(agency,'a','속초시 버스정보시스템 배차시간표 ↗')
   link.href='https://bis.sokcho.go.kr/schedule';link.target='_blank';link.rel='noopener noreferrer'
   for(const record of (selected.length?selected:all)){
    const segments=boarding25(record,parts)
    const st=record.stops
    const itinerary=add(more,'details','')
    const header=add(itinerary,'summary',(no==='66-1'?'66-1 등교':record.variant||no+'번')+' · '+st.length+'곳 · '+st[0][1]+' → '+st.at(-1)[1])
    if(segments.length)header.className='available25'
    itinerary.open=selected.length===1
    for(const {p,j,k} of segments){
     const a=p.stops[0],b=p.stops.at(-1)
     add(itinerary,'button',(j+1)+'–'+(k+1)+'  '+a[1]+' → '+b[1]+' 탑승').onclick=()=>startLine25(no,parts.indexOf(p))
    }
    const served=new Set(segments.flatMap(({p,j})=>p.stops.map((s,i)=>j+i+1)))
    const list=add(itinerary,'ol','')
    st.forEach(([,s],i)=>add(list,'li',s,served.has(i+1)?'served25':''))
   }
   if(all.length&&!first?.partial){
    const source=add(more,'a','속초시 대중교통정보 ↗')
    source.href='https://sokcho-pti.kr/index.php?mp=m2_4_5';source.target='_blank';source.rel='noopener noreferrer'
   }
  }
 }
 $('found25').textContent=found+'개 번호'
 if(!found)add(el,'p','다른 번호나 정류장 이름으로 검색해 주세요.')
 el.scrollTop=0
}
