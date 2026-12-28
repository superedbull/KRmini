'use strict'
// Standalone comparison against the Mini Korea 31 source snapshot.
// Running it reads local data only. It does not modify or publish a site.
const fs=require("node:fs")
const path=require("node:path")
const {gunzipSync}=require("node:zlib")
const reads=[
  "detail/transit25/stops25.json",
  "detail/transit25/routes25.json",
  "dist/audit/stops31.csv",
  "dist/audit/bus31.csv",
  "dist/audit/gaps31.csv",
  "audit/transit25/iksan/gaps25.csv",
  "audit/passage28.json",
  "audit/gian30.json",
  "audit/song31.json",
  "dist/audit/roster31.csv",
  "detail/lane25-iksan.json",
  "detail/stops29.json"
]

function digest(names) {
  // CRC-32 of UTF-8 JSON for reproducible change detection.
  const bytes=unescape(encodeURIComponent(JSON.stringify(names)))
  let c=-1
  for(let j=0;j<bytes.length;j++){
    c^=bytes.charCodeAt(j)
    for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)
  }
  return (~c>>>0).toString(16).padStart(8,'0')
}

function calibrated(geo) {
  const tie = new Map(Object.entries(geo.anchors).map(([id,[lat,lon]]) =>
    [id,[(lon-126.98575)*90206.89173438167,(35.962-lat)*110958.27313606197]]))
  function fit(row) {
    const pairs=row.filter(([id])=>tie.has(id)).map(([id,name,x,y])=>[x,y,...tie.get(id)])
    if(pairs.length<2)return
    let result
    for(let iter=0;iter<3;iter++){
      const mean=[0,1,2,3].map(i=>pairs.reduce((sum,v)=>sum+v[i],0)/pairs.length)
      const r=pairs.map(p=>p.map((x,i)=>x-mean[i]))
      const norm=r.reduce((s,[x,y])=>s+x*x+y*y,0)
      if(norm<6)return
      const scale=r.reduce((s,[x,y,X,Y])=>s+x*X+y*Y,0)/norm
      if(scale<1)return
      const delta=r.map(([x,y,X,Y])=>Math.hypot(X-x*scale,Y-y*scale))
      const worst=Math.max(...delta)
      const project=([x,y])=>[mean[2]+(x-mean[0])*scale,mean[3]+(y-mean[1])*scale]
      result={project,scale,worst,count:pairs.length,extent:Math.sqrt(norm)}
      if(worst<scale*1.4+2)break
      pairs.splice(delta.indexOf(worst),1)
    }
    return result
  }
  // Reproduce the two passes used in portal/audit/transit25/iksan/geo.py.
  for(let round=0;round<2;round++){
    const extra=new Map()
    for(const [no] of geo.city){
      if(!geo.shape[no]?.length)continue
      const row=geo.rows[no],m=fit(row)
      if(!m||m.count<3||m.extent<55)continue
      for(const [id,name,x,y] of row)if(!tie.has(id)){
        const old=extra.get(id)
        if(!old||old.scale>m.scale)extra.set(id,{scale:m.scale,p:m.project([x,y])})
      }
    }
    for(const [id,{p}] of extra)tie.set(id,p)
  }
  return no=>{
    const m=fit(geo.rows[no])
    if(!m||!geo.shape[no]?.length)return
    const shape=geo.shape[no].map(seg=>seg.map(m.project))
    return {...m,shape}
  }
}

function candidates(model,geo,missing){
 const fit=calibrated(geo),results=[]
 function leg(r,j){
   const a=r.a,x=r.stops[j][0],y=r.stops[j+1][0],p=[],roads=[]
   let start=-1,stop=-1,sum=0
   for(let i=0;i<a.length;i+=2){
     if(i)sum+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1])
     if(Math.abs(sum-x)<=.006)start=i
     if(Math.abs(sum-y)<=.006)stop=i
   }
   if(start<0||stop<=start)throw Error('edge not at a vertex '+r.no+' '+j)
   for(let i=start;i<=stop;i+=2){
     p.push([a[i],a[i+1]])
     if(i<stop&&roads.at(-1)!==r.roads[i/2])roads.push(r.roads[i/2])
   }
   return {points:p,roads}
 }
 function distance(p,q){return Math.hypot(p[0]-q[0],p[1]-q[1])}
 function gap(p,a,b){
   const dx=b[0]-a[0],dy=b[1]-a[1]
   const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)))
   return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)
 }
 for(const [no,id,seq,from,A,to,B] of missing){
   const ref=fit(no)
   if(!ref)throw Error(no)
   const distinct=new Map()
   for(const r of model){
     if(r.id===id)continue
     for(let j=0;j+1<r.stops.length;j++){
       if(r.stops[j][2]!==from||r.stops[j+1][2]!==to)continue
       const route=leg(r,j),key=JSON.stringify(route)
       if(!distinct.has(key))distinct.set(key,{...route,nos:[]})
       distinct.get(key).nos.push(r.no)
     }
   }
   for(const {points,roads,nos}of distinct.values()){
     let length=0,worst=0,turn=0,at='',min=Infinity
     for(let j=1;j<points.length;j++){
       const a=points[j-1],b=points[j]
       const d=distance(a,b),n=Math.ceil(d/5)
       min=Math.min(min,d)
       length+=d
       if(j>=2){
         const c=points[j-2]
         const angle=Math.acos(Math.max(-1,Math.min(1,
            ((a[0]-c[0])*(b[0]-a[0])+(a[1]-c[1])*(b[1]-a[1]))/(d*distance(c,a)))))*180/Math.PI
         if(angle>turn){turn=angle;at=a.join(' ')}
       }
       for(let z=0;z<=n;z++){
         const p=[a[0]+z*(b[0]-a[0])/n,a[1]+z*(b[1]-a[1])/n]
         let closest=Infinity
         for(const line of ref.shape)for(let k=1;k<line.length;k++)
           closest=Math.min(closest,gap(p,line[k-1],line[k]))
         worst=Math.max(worst,closest)
       }
     }
     if(!Number.isFinite(worst+length+turn))throw Error('not finite')
     results.push([no,id,seq,from,to,nos.join(' '),roads.join(' '),length.toFixed(1),
       turn.toFixed(1),at,worst.toFixed(1),ref.scale.toFixed(1),ref.worst.toFixed(1)])
   }
 }
 return results
}

function check(files){
function csv(name){
 const data=files[name].replace(/^\ufeff/,'').trim().split(/\r?\n/)
 return data.slice(1).map(line=>{
  const row=[]
  let value='',quoted=false
  for(let i=0;i<line.length;i++){
   const c=line[i]
   if(c==='"'){if(quoted&&line[i+1]==='"'){i++;value+=c}else quoted=!quoted}
   else if(!quoted&&c===','){row.push(value);value=''}
   else value+=c
  }
  if(quoted)throw Error(name)
  row.push(value)
  return row
 })
}
const raw=JSON.parse(files['detail/transit25/stops25.json']), routes=JSON.parse(files['detail/transit25/routes25.json'])
const stopMap=new Map(csv("dist/audit/stops31.csv").map(row=>[row[0],row]))
const buses=csv("dist/audit/bus31.csv"),gaps=csv("dist/audit/gaps31.csv")
const evidence=csv("dist/audit/roster31.csv")
const byId=new Map(raw.map(r=>[r.id,r]))
const edges=new Map()
function add(id,i,a,b,from) {
 const r=byId.get(id)
 if(!r||r.stops[i-1][0]!==a||r.stops[i][0]!==b)throw Error('order '+id+' '+i+' '+from)
 const k=id+'/'+i
 if(edges.has(k))throw Error('twice '+k)
 edges.set(k,from)
}
for(const r of routes)for(let k=1;k<r.stops.length;k++){
 const a=r.stops[k-1],b=r.stops[k]
 if(b[3]!==a[3]+1)throw Error('step')
 add(r.id,a[3],a[2],b[2],25)
}
for(const [no,id,n,a,b]of csv('audit/transit25/iksan/gaps25.csv')){
 if(a==='우석병원'&&b==='시외 · 고속버스터미널'){
  const rr=byId.get(id)
  add(id,+n,rr.stops[n-1][0],rr.stops[n][0],27)
 }
}
for(const [rel,year] of [['passage28',28],['gian30',30],['song31',31]]){
 for(const [no,id,i,a,b,dist,src,dst] of JSON.parse(files['audit/'+rel+'.json']))add(id,i,src,dst,year)
}
const missing=[],stats=[],problems=[]
for(const [no,tab,n,id,total,inside,linked,parts,length,status,...why]of buses){
 const ref=evidence.find(t=>t[6]===id)
 if(!ref||ref[0]!==no||ref[5]!==n||ref[7]!==total||ref[9]!==parts)throw Error('Roster '+n)
 const r=byId.get(id)
 if(!r||r.no!==n||r.stops.length!==+total)throw Error('route ID '+n+' '+id)
 let count=0,stops=0,pairs=0,connected=0,listed=0,short=0
 if(no){
 for(let j=0;j<r.stops.length;j++){
  const [a,name]=r.stops[j]
  if(!stopMap.has(a))continue
  count++
  if(edges.has(id+'/'+j)||edges.has(id+'/'+(j+1)))stops++
  const b=r.stops[j+1]?.[0]
  if(!stopMap.has(b))continue
  pairs++
  if(edges.has(id+'/'+(j+1))){connected++;continue}
  let found=gaps.find(row=>row[1]===id&&+row[2]===j+1)
  if(found){if(found[3]!==name||found[4]!==r.stops[j+1][1])throw Error("gap endpoint "+id);listed++}
  else short++
  missing.push([no,id,j+1,a,name,b,r.stops[j+1][1],found?.[5]||'미기재'])
 }
 if(listed!==why.slice(1,-1).reduce((v,i)=>v+(+i||0),0)||count!==+inside||stops!==+linked||connected!==[...edges.keys()].filter(k=>k.startsWith(id+'/')).length||short!==+(why.at(-1)||0))problems.push([n,count,inside,stops,linked,connected,pairs,short,why.at(-1)])
 }
 stats.push([no,id,n,total,count,stops,pairs,connected,listed,short,status])
}
if (buses.length!==raw.length||byId.size!==raw.length||gaps.length!==missing.length) throw Error("input count")
return {stats,missing,problems,size:edges.size,years:[25,27,28,30,31].map(v=>[v,[...edges.values()].filter(t=>t===v).length])}
}

function bends(routes) {
  const output=[]
  for(const r of routes){
    const a=r.a
    let run=0,s=0
    for(let j=2;j<a.length-2;j+=2){
      const u=a[j]-a[j-2],v=a[j+1]-a[j-1],x=a[j+2]-a[j],z=a[j+3]-a[j+1]
      const len=Math.hypot(u,v),next=Math.hypot(x,z)
      if(len<=0||next<=0)throw Error('zero segment')
      s+=len
      const turn=Math.atan2(Math.abs(u*z-v*x),u*x+v*z)*180/Math.PI
      if(turn<150)continue
      while(run+2<r.stops.length&&r.stops[run+1][0]<s-.006)run++
      const left=r.stops[run],right=r.stops[run+1]
      const delta=Math.min(Math.abs(s-left[0]),Math.abs(s-right[0]))
      output.push([r.no,r.id,left[3],left[1],right[1],a[j],a[j+1],r.roads[j/2-1],r.roads[j/2],
        turn.toFixed(1),len.toFixed(1),next.toFixed(1),delta.toFixed(1)])
    }
  }
  return output
}

function polytechDraft(routes,stops,shifts){
  // Operates on new copies only. Nothing is registered with the live renderer.
  const selected=['67','67-1','67-4','2400'],after=[],seen=new Set()
  const pole=stops.find(r=>r[0]==='ISB308000767')
  const round=n=>Number(n.toFixed(3))
  const A=[606.02,1278.81],B=[712.28,1133.63]
  const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz)
  const t=((pole[6]-A[0])*dx+(pole[7]-A[1])*dz)/(L*L)
  const X=round(A[0]+dx*t),Z=round(A[1]+dz*t)
  if(!(t>.04&&t<.96))throw Error('Stop projection outside segment')
  const target=[pole[0],pole[1],round(X-6.8*dz/L),round(Z+6.8*dx/L),
    +Math.atan2(dz,dx).toFixed(5),pole[5],...pole.slice(6)]
  const distance=(a,i,j)=>Math.hypot(a[i]-a[j],a[i+1]-a[j+1])
  function cumulative(a){
    const c=[0]
    for(let i=2;i<a.length;i+=2)c.push(c.at(-1)+distance(a,i,i-2))
    return c
  }
  const changed=routes.map((r,idx)=>{
    const station=r.stops.findIndex(s=>s[2]===pole[0])
    if(station<0)return r
    if(!selected.includes(r.no)||seen.has(r.no)||r.stops[station-1]?.[2]!=='ISB308000732'||
       r.stops[station+1]?.[2]!=='ISB308000814'||shifts.some(v=>v[0]===idx))
      throw Error('Review stop/shift data for '+r.no)
    seen.add(r.no)
    const loop=[...A,...B,734.37,1103.47,741.11,1086.27,726.66,1098.44,
      686.07,1151.74,613.882,1250.891,598.31,1272.28,...A,...B,734.37,1103.47,741.11,1086.27]
    const starts=r.a.map((v,i)=>i).filter(i=>i%2===0&&loop.every((v,j)=>r.a[i+j]===v))
    if(starts.length!==1)throw Error('Review loop geometry for '+r.no)
    const i=starts[0]/2
    const old=cumulative(r.a)
    if(Math.abs(old[i+6]-r.stops[station][0])>.006||
       String(r.roads.slice(i,i+9))!=='1047,1047,1047,1065,1065,1065,1065,1051,1047'||
       r.width[i]!==10.8||r.width[i+8]!==10.8)throw Error('Unexpected stop/road')
    const a=r.a.slice(0,i*2+2).concat([X,Z],r.a.slice((i+9)*2))
    const roads=r.roads.slice(0,i).concat(1047,1047,r.roads.slice(i+9))
    const width=r.width.slice(0,i).concat(10.8,10.8,r.width.slice(i+9))
    const now=cumulative(a)
    const decrease=old.at(-1)-now.at(-1)
    if(!(decrease>450&&decrease<510&&roads.length===width.length&&roads.length===now.length-1))
      throw Error('Unexpected distance/length '+decrease)
    const fixed=r.stops.map(([d,n,id,seq],j)=> {
      const k=old.findIndex(v=>Math.abs(v-d)<.006)
      if(k<0||(j!==station&&k>i&&k<i+9))throw Error('Lost a stop')
      const v=j===station?i+1:k>i?k-7:k
      if(j!==station&&(r.a[2*k]!==a[2*v]||r.a[2*k+1]!==a[2*v+1]))throw Error('Moved a different stop')
      return [+now[v].toFixed(2),n,id,seq]
    })
    if(!fixed.every((s,k)=>!k||s[0]>fixed[k-1][0]))throw Error('Non-monotone stops')
    after.push([r.no,idx,r.stops[station][3],r.stops[station][0],fixed[station][0],round(decrease)])
    return {...r,a,roads,width,stops:fixed}
  })
  if(seen.size!==4)throw Error('Missing routes')
  return {routes:changed,after,target}
}

function report(files,geo,proof){
  const raw=JSON.parse(files['detail/transit25/stops25.json'])
  const model=JSON.parse(files['detail/transit25/routes25.json'])
  const positions=JSON.parse(files['detail/stops29.json'])
  const shifts=JSON.parse(files['detail/lane25-iksan.json'])
  const summary=check(files)
  const {stats,missing,problems,size}=summary
  if(problems.length||size!==4228||missing.length!==67||proof.length!==224)throw Error('Unexpected 31 ledger')
  const csv=rows=>'\ufeff'+rows.map(row=>row.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\n')+'\n'
  const table=[['익산시 번호','공개 ID','공개 번호','공개 경유 순번','지도 내 순번','연결 순번','인접쌍','연결된 쌍','미연결','기타 미기재','구분','이름순서 CRC32','공개 자료']]
  for(const row of stats){
    const [no,id,n]=row,entry=raw.find(r=>r.id===id)
    const source=proof.find(r=>r[1]===id)
    const names=entry.stops.map(t=>t[1])
    if(!source||source[0]!==n||source[2]!==names.length||source[3]!==digest(names))throw Error('Sequence changed '+id)
    if(JSON.stringify(entry.stops)!==JSON.stringify(geo.rows[n].map(s=>s.slice(0,2))))throw Error('Raw registry '+n)
    table.push([...row,'crc-'+source[3],'https://tagobus.com/route/35030/'+id])
  }
  const cand=candidates(model,geo,missing)
  const bendsBefore=bends(model)
  const poly=polytechDraft(model,positions,shifts)
  const bendsAfter=bends(poly.routes)
  const group=new Set(missing.map(r=>r[3]+'/'+r[5]))
  const detail=missing.map(row=>{
    const opts=cand.filter(t=>t[1]===row[1]&&t[2]===row[2])
    const alt=opts.flatMap(t=>t[5].split(' '))
    return [...row,alt.length,alt.join(' '),opts.length,
      'https://tagobus.com/route/35030/'+row[1]]
  })
  if(group.size!==31||cand.length!==30||detail.filter(t=>t[8]>0).length!==27||
     bendsBefore.length!==6||bendsAfter.length!==2)throw Error('Geometry changed')
  return {
    'sequences.csv':csv([table[0],...table.slice(1).filter(t=>t[4]>0)]),
    'excluded.csv':csv([table[0],...table.slice(1).filter(t=>!t[4])]),
    'unlinked.csv':csv([['번호','노선 ID','출발 순번','출발 ID','출발','도착 ID','도착','원래 사유','같은 방향 타 노선 수','해당 번호','서로 다른 원본 경로 수','공개 자료'],...detail]),
    'paths.csv':csv([['검토 노선','노선 ID','출발 순번','출발 ID','도착 ID','대조 번호','도로 ID 순서','원본 길이 m','최대 꺾임 도','위치 X Z','노선도 선과 최대 거리 m','환산 m/px','기준점 최대 잔차 m'],...cand]),
    'turns.csv':csv([['번호','노선 ID','출발 순번','출발','도착','X','Z','진입 도로','진출 도로','각도 변화 도','직전 길이 m','직후 길이 m','가까운 양끝 정류장까지 경로 거리 m'],...bendsBefore]),
    'polytech.json':JSON.stringify({stage:'모형 후보 · 미배포',before:positions.find(p=>p[0]===poly.target[0]),candidate:poly.target,
      notes:['번호','원자료 구간 인덱스','정류장 순번','기존 누적 m','후보 누적 m','전체 구간 단축 m'],chainage:poly.after},null,2)+'\n'
  }
}

function laneStudy(html,proposal){
  const start=html.indexOf(',D={"lon":126.98575')
  const end=html.indexOf(',S=[',start)
  if(start===-1||end===-1)throw Error('Iksan source missing')
  const d=JSON.parse(html.slice(start+3,end))
  const r=proposal.routes.find(t=>t.no==='67'&&t.stops[0][2]==='ISB308000732')
  const a=d.roads[1047][2],i=a.indexOf(606.02)
  if(i<0||a[i+1]!==1278.81||d.roads[1047][1]!=='선화로')throw Error('Road mismatch')
  const A=a.slice(i,i+2),B=a.slice(i+2,i+4)
  const u=B[0]-A[0],v=B[1]-A[1],L=Math.hypot(u,v),c=u/L,s=v/L
  const idx=r.a.indexOf(A[0])/2
  const width=r.width[idx]
  if(width!==10.8||r.roads[idx]!==1047||r.roads[idx+1]!==1047)throw Error('Draft alignment')
  const dx=x=>x[0]-A[0],dz=x=>x[1]-A[1]
  const along=x=>dx(x)*c+dz(x)*s,side=x=>dz(x)*c-dx(x)*s
  const pole=proposal.target.slice(2,4)
  if(side(pole)<width*.5+.5||Math.abs(along(pole)-along(r.a.slice(idx*2+2,idx*2+4)))>.01)throw Error('Pole')
  const near=d.buildings.map(b=>b[8]).filter(a=>{
    const list=[]
    for(let j=0;j<a.length;j+=2)list.push(a.slice(j,j+2))
    return Math.min(...list.map(along))<=L+15&&Math.max(...list.map(along))>=-15&&
      Math.min(...list.map(side))<=25&&Math.max(...list.map(side))>=-25
  })
  function clearance(p){
    let min=Infinity
    for(const ring of near){
      let inside=false
      for(let j=0,k=ring.length-2;j<ring.length;k=j,j+=2){
        const a=ring[k],b=ring[k+1],x=ring[j],y=ring[j+1]
        if((b>p[1])!==(y>p[1])&&p[0]<a+(x-a)*(p[1]-b)/(y-b))inside=!inside
        const t=Math.max(0,Math.min(1,((p[0]-a)*(x-a)+(p[1]-b)*(y-b))/((x-a)**2+(y-b)**2||1)))
        min=Math.min(min,Math.hypot(p[0]-a-t*(x-a),p[1]-b-t*(y-b)))
      }
      if(inside)return 0
    }
    return min
  }
  // Sensitivity to lane count. Check the straight segment only and keep
  // the untransformed input distinct from runtime terrain and clearance.
  const rows=[]
  for(const count of [2,3,4]){
    const shift=Math.min(width*.5-width/(2*count),width*.5-1.54)
    let least=Infinity,n=0
    for(let j=5.16;j<L-5.16;j+=.5){
      for(const k of [-5.16,-2.58,0,2.58,5.16])for(const t of [-1.25,0,1.25]){
        const p=[A[0]+c*(j+k)-s*(shift+t),A[1]+s*(j+k)+c*(shift+t)]
        if(Math.abs(side(p))>width*.5+.001)throw Error('Raw road edge')
        least=Math.min(least,clearance(p))
        n++
      }
    }
    if(!(least>0&&Number.isFinite(least)))throw Error('Raw building clearance')
    rows.push([count,+shift.toFixed(2),n,+least.toFixed(2)])
  }
  return {rawLots:near.length,sourceStraight:+L.toFixed(2),rawPoleMargin:+clearance(pole).toFixed(2),samples:rows}
}

function main(){
  const root=path.resolve(__dirname,'../../../portal')
  const read=name=>fs.readFileSync(path.join(root,name),'utf8')
  const files=Object.fromEntries(reads.map(name=>[name,read(name)]))
  const geo=JSON.parse(gunzipSync(fs.readFileSync(path.join(root,'audit/transit25/iksan/input.json.gz'))).toString('utf8'))
  const proof=JSON.parse(fs.readFileSync(path.join(__dirname,'ordered-names.json'),'utf8'))
  const out=report(files,geo,proof)
  const poly=polytechDraft(JSON.parse(files['detail/transit25/routes25.json']),JSON.parse(files['detail/stops29.json']),JSON.parse(files['detail/lane25-iksan.json']))
  const html=gunzipSync(fs.readFileSync(path.join(root,'inputs/iksan95.html.gz'))).toString('utf8')
  const test=laneStudy(html,poly)
  if(test.samples.some(row=>row[2]!==5100)||test.rawPoleMargin<15)throw Error('Changed test geometry')
  console.log(test)
  for(const [name,value]of Object.entries(out)){
    const p=path.join(__dirname,name)
    if(process.argv.includes('--write'))fs.writeFileSync(p,value)
    else if(fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n')!==value)throw Error('Changed output '+name)
  }
  console.log('OK · 224 public lists, 403 map stops, 4,228 served pairs and 67 unresolved pairs')
}
module.exports={bends,calibrated,check,digest,report,polytechDraft}
if(require.main===module)main()
