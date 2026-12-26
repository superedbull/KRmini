// Regional counterpart to tools/road_ledger.py. Source geometry is read-only.
// Run from anywhere: node sokcho/audit.cjs [sokcho|yangyang|...|--all]
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const regions=['sokcho','yangyang','hajodae','ganseong','geojin','inje','yongdae']
const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const key=(kind,...v)=>kind+'-'+createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0,16)
const mm=n=>+n.toFixed(3)
const SPAN=75,EPS=1e-9
function csv(dir,name,fields,rows){
 const format=v=>{
  const s=typeof v==='string'&&/^\s*[=+@-]/.test(v)?"'"+v:String(v??'')
  return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s
 }
 const dest=path.join(dir,name+'.csv')
 fs.writeFileSync(dest+'.tmp','\uFEFF'+fields.split(' ').join(',')+'\r\n'+rows.map(row=>row.map(format).join(',')+'\r\n').join(''))
 fs.renameSync(dest+'.tmp',dest)
}
function links(d,[x,z]){
 const lon=d.lon+x/d.dx,lat=d.lat-z/d.dy,rad=Math.PI/180,R=6378137
 const p=(R*rad*lon).toFixed(2)+','+(R*Math.asinh(Math.tan(lat*rad))).toFixed(2)
 const naver='https://map.naver.com/p?c='+p+',18.00,0,0,'
 return [naver+'0,dh',naver+'1,dh','https://map.kakao.com/link/roadview/'+lat.toFixed(7)+','+lon.toFixed(7)]
}
const points=(a,n=a.length/2)=>Array.from({length:n},(_,j)=>[a[2*j],a[2*j+1]])
const sub=([x,z],[u,v])=>[x-u,z-v],dot=([x,z],[u,v])=>x*u+z*v,cross=([x,z],[u,v])=>x*v-z*u
const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
const clamp=t=>Math.max(0,Math.min(1,t))
function edge(a,b){
 const dir=sub(b,a),L2=dot(dir,dir)
 return {a,b,dir,L2,len:Math.sqrt(L2)}
}
const param=(e,p)=>e.L2?dot(e.dir,sub(p,e.a))/e.L2:0
function distance(e,p){
 const delta=sub(p,lerp(e.a,e.b,clamp(param(e,p))))
 return Math.hypot(...delta)
}
// Return fractions along the first edge. Crossings in plan include bridges and tunnels.
function cuts(e,f){
 const delta=sub(f.a,e.a),den=cross(e.dir,f.dir)
 if(Math.abs(den)>EPS){
  const t=cross(delta,f.dir)/den,u=cross(delta,e.dir)/den
  return t>=-EPS&&t<=1+EPS&&u>=-EPS&&u<=1+EPS?[clamp(t)]:[]
 }
 if(Math.abs(cross(delta,e.dir))>EPS)return []
 const a=param(e,f.a),b=param(e,f.b),lo=Math.max(0,Math.min(a,b)),hi=Math.min(1,Math.max(a,b))
 return hi<lo?[]:[lo,hi]
}
// Candidate pairs only. Exact tests below prevent the grid from becoming a snap tolerance.
function bins(){
 const cells=new Map()
 function visit(line,pad,fn){
  const xs=line.map(p=>p[0]),zs=line.map(p=>p[1]),bin=n=>Math.floor(n/64)
  for(let i=bin(Math.min(...xs)-pad);i<=bin(Math.max(...xs)+pad);i++)
   for(let j=bin(Math.min(...zs)-pad);j<=bin(Math.max(...zs)+pad);j++)fn(i+','+j)
 }
 return {
  add(line,item){visit(line,0,k=>{if(!cells.has(k))cells.set(k,[]);cells.get(k).push(item)})},
  find(line,pad=0){const result=new Set();visit(line,pad,k=>{for(const v of cells.get(k)||[])result.add(v)});return result}
 }
}
function splitRoads(rows){
 const index=bins()
 const roads=rows.map(row=>{
  const pts=points(row[2]),road={row,length:0,legs:[],at:[0]}
  for(let j=1;j<pts.length;j++){
   const e=edge(pts[j-1],pts[j])
   if(!e.len)continue
   e.road=road;e.start=road.length
   for(const f of index.find([e.a,e.b])){
    if(f===road.legs.at(-1))continue
    for(const t of cuts(e,f)){
     road.at.push(e.start+t*e.len)
     f.road.at.push(f.start+clamp(param(f,lerp(e.a,e.b,t)))*f.len)
    }
   }
   road.legs.push(e);road.length+=e.len;index.add([e.a,e.b],e)
  }
  assert(road.length>0,'empty road')
  road.at.push(road.length)
  return road
 })
 for(const road of roads){
  const at=[0]
  for(const s of road.at.sort((a,b)=>a-b))if(s-at.at(-1)>.001&&s<road.length-.001)at.push(s)
  road.at=[...at,road.length]
 }
 return roads
}
function pointAt(legs,s){
 const e=legs.find(e=>s<=e.start+e.len)||legs.at(-1)
 return lerp(e.a,e.b,clamp((s-e.start)/e.len))
}
function* sections({at,legs}){
 for(let i=1;i<at.length;i++){
  const start=at[i-1],len=at[i]-start,n=Math.ceil(len/SPAN)
  for(let j=0;j<n;j++){
   const a=start+len*j/n,b=start+len*(j+1)/n
   const pts=[pointAt(legs,a),...legs.filter(e=>e.start>a+EPS&&e.start<b-EPS).map(e=>e.a),pointAt(legs,b)]
   const edges=pts.slice(1).map((p,k)=>edge(pts[k],p))
   assert(b>a&&b-a<=SPAN+EPS&&Math.abs(edges.reduce((s,e)=>s+e.len,0)-(b-a))<1e-6)
   yield {a,b,pts,edges,mid:pointAt(legs,(a+b)/2)}
  }
 }
}
// Distance to exterior in plan only. Courtyards, overpasses and pilotis require visual review.
function nearby(edges,lot){
 let gap=Infinity,best=Infinity,side=0
 for(const e of edges){
  let inside=false
  for(const f of lot.rim){
   const [x,z]=e.a,[u,v]=f.a,[X,Z]=f.b
   if((v>z)!==(Z>z)&&x<u+(z-v)*(X-u)/(Z-v))inside=!inside
   if(cuts(e,f).length)return {gap:0,side:0}
   gap=Math.min(gap,distance(e,f.a),distance(f,e.a),distance(f,e.b))
  }
  if(inside)return {gap:0,side:0}
  const d=distance(e,lot.p)
  if(d<best){best=d;side=Math.sign(cross(e.dir,sub(lot.p,e.a)))}
 }
 return {gap,side}
}
// Retain all source widths in the ledger. For unusually broad road reserves,
// estimate a separate asphalt width ONLY if the envelope intersects a building
// and all recorded lanes still fit with a 0.3 m margin on either side.
// A building on the centreline can indicate a grade separation. Leave it for review.
function displayWidths(d){
 const index=bins(),widths={}
 for(const b of d.buildings){
  const pts=points(b[8],b[13])
  index.add(pts,{p:b.slice(2,4),rim:pts.map((p,k)=>edge(p,pts[(k+1)%pts.length]))})
 }
 for(const [id,[kind,name,line,n,,w]] of d.roads.entries()){
  if(n<2||w<=5*n||kind==='motorway'||name==='설악금강대교로')continue
  const pts=points(line)
  let gap=w/2
  for(let j=1;j<pts.length;j++){
   const pair=[pts[j-1],pts[j]],leg=edge(...pair)
   if(!leg.len)continue
   for(const lot of index.find(pair,gap))gap=Math.min(gap,nearby([leg],lot).gap)
   if(gap*2<3.5*n+.6)break
  }
  if(gap*2<w&&gap*2>=3.5*n+.6)widths[id]=Math.floor((gap*2-.6)*100+1e-8)/100
 }
 return widths
}
function dated(s){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false
 const date=new Date(s+'T00:00:00Z')
 return Number.isFinite(+date)&&date.toISOString().slice(0,10)===s
}
function reviews(file){
 const log=new Map(),used=new Set()
 for(const r of fs.existsSync(file)?read(file).reviews:[]){
  assert(r.task&&!log.has(r.task)&&['일부확인','재검토','가림','직접완료'].includes(r.status),'invalid or duplicate review '+r.task)
  assert(dated(r.checked)&&r.notes?.trim()&&Array.isArray(r.sources)&&r.sources.length&&
   r.sources.every(s=>s.view&&/^https?:\/\//.test(s.url)&&(!s.date||dated(s.date))&&(!s.month||(!s.date&&dated(s.month+'-01')))),'missing evidence '+r.task)
  if(r.status==='직접완료'){
   const views=new Set(r.sources.filter(s=>s.date).map(s=>s.view))
   assert(r.reviewer?.trim()&&!r.unknown&&['일반','위성','거리뷰'].every(v=>views.has(v)),'incomplete review '+r.task)
  }
  log.set(r.task,r)
 }
 return {
  get(k){
   assert(!used.has(k),'non-unique task '+k);used.add(k)
   const r=log.get(k)
   return r?[r.status,r.checked,r.reviewer,r.notes,r.unknown,r.sources.map(s=>[s.view,s.date||s.month||'시점 미확인',s.url].join(' ')).join(' / ')]:['대기','','','','','']
  },
  unmatched:()=>[...log.keys()].filter(k=>!used.has(k))
 }
}
function audit(id){
 assert(regions.includes(id),'unknown region '+id)
 const dir=path.resolve(__dirname,'..',id),out=path.join(dir,'dist','audit')
 const data=name=>read(path.join(dir,'data',name+'.json')),d=data('district'),roofs=data('roofs')
 const frame=[id,d.lon,d.lat,d.dx,d.dy],log=reviews(path.join(dir,'observations.json'))
 const index=bins(),same=new Map(),duplicates=new Map(),counts={buildings:{},directions:{},ground:{}}
 const review=(type,k)=>{const row=log.get(k),q=counts[type];q[row[0]]=(q[row[0]]||0)+1;return row}
 const lots=d.buildings.map((b,i)=>{
  const pts=points(b[8],b[13]),geom=key('B',frame,pts)
  if(!same.has(geom))same.set(geom,[])
  const ids=same.get(geom),record=key('B',frame,b),nth=1+(duplicates.get(record)||0)
  const task=record+(nth>1?'.'+nth:'')
  ids.push(i);duplicates.set(record,nth)
  const lot={i,b,task,ids,p:b.slice(2,4),rim:pts.map((p,k)=>edge(p,pts[(k+1)%pts.length])),adj:[],flags:[]}
  index.add(pts,lot)
  return lot
 })
 const widths=displayWidths(d),roads=splitRoads(d.roads),directions=[],grid=[],fields='네이버일반 네이버위성 카카오로드뷰 상태 열람일 검수자 판독내용 미확인 근거'
 let total=0,done=0,verified=0,candidates=0
 for(const [i,road] of roads.entries()){
  const [kind,name,,lanes,one,width]=road.row
  const roadId=key('R',frame,road.row)
  for(const {a,b,pts,edges,mid} of sections(road)){
   const task=key('S',roadId,mm(a),mm(b)),sides=[[],[],[]],flags=[]
   for(const lot of index.find(pts,15+width/2)){
    const {gap,side}=nearby(edges,lot)
    if(gap>15+width/2)continue
    sides[side+1].push(lot.i);lot.adj.push(task+['좌','중','우'][side+1])
    if(gap<width/2){flags.push(lot.i);lot.flags.push(task);candidates++}
   }
   const pair=['+','-'].map(sign=>review('directions',task+sign))
   total+=b-a
   if(pair.every(r=>r[0]==='직접완료')){done++;verified+=b-a}
   for(const j of [0,1]){
    const first=j?pts.at(-1):pts[0],last=j?pts[0]:pts.at(-1)
    directions.push([task+(j?'-':'+'),roadId,i,name,kind,width,widths[i]??width,lanes||'',one,mm(b-a),
     ...first.map(mm),...last.map(mm),...[sides[j?2:0],sides[1],sides[j?0:2],flags].map(v=>v.join(' ')),...links(d,mid),...pair[j]])
   }
  }
 }
 assert(Math.abs(total-roads.reduce((sum,r)=>sum+r.length,0))<1e-5,'length mismatch')
 const buildings=lots.map(({task,i,b,p,adj,flags,ids})=>[
  task,i,b[14],b[1],b[15],...p,b[4],b[5],b[6],roofs.form[i],ids.filter(j=>j!==i).join(' '),adj.join(' '),flags.join(' '),
  ...links(d,p),...review('buildings',task)])
 // Include blank land and water for reverse checks from imagery to the current model.
 for(let x=-d.w;x<d.w;x+=100)for(let z=-d.h;z<d.h;z+=100){
  const u=Math.min(d.w,x+100),v=Math.min(d.h,z+100),box=[x,z,u,v].map(mm)
  const task=key('G',frame,box)
  grid.push([task,...box,...links(d,[(x+u)/2,(z+v)/2]),...review('ground',task)])
 }
 const summary={region:id,buildings:lots.length,stores:data('stores').length,trees:data('trees').length,
  registeredHeightAndFloors:lots.filter(l=>l.b[6]===6).length,borrowedRoofs:roofs.estimated??0,
  sourceRoads:roads.length,estimatedWidths:Object.keys(widths).length,branches:roads.reduce((s,r)=>s+r.at.length-1,0),
  sections:directions.length/2,directions:directions.length,lengthM:mm(total),cells:grid.length,
  duplicateOutlines:[...same.values()].filter(v=>v.length>1),overlapPairs:candidates,
  buildingsWithPossibleOverlap:lots.filter(l=>l.flags.length).length,
  reviewedBothWays:done,reviewedLengthM:mm(verified),reviews:counts,unmatched:log.unmatched()}
 fs.mkdirSync(out,{recursive:true})
 csv(out,'road-directions','방향키 원선키 원선번호 도로명 분류 폭m 화면차도폭m 차로수 일방통행 길이m 시작X 시작Z 끝X 끝Z 좌측건물 중간건물 우측건물 평면중첩후보 '+fields,directions)
 csv(out,'building-review','건물키 건물번호 지번 이름 용도 X Z 높이m 층수 출처코드 지붕형태 동일외곽번호 인접구간및위치 평면중첩후보 '+fields,buildings)
 csv(out,'ground-review','격자키 서X 북Z 동X 남Z '+fields,grid)
 if(id==='sokcho')summary.facilities=require('./facilities.cjs')(lots,out,csv)
 fs.writeFileSync(path.join(out,'ledger-summary.json'),JSON.stringify(summary,null,2)+'\n')
 console.log(JSON.stringify(summary))
}
if(require.main===module){
 const arg=process.argv[2]||'sokcho'
 for(const id of arg==='--all'?regions:[arg])audit(id)
}
module.exports={displayWidths,splitRoads,sections,links,nearby,edge,reviews}
