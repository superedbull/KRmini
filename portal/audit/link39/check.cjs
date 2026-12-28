'use strict'
// The test fixture contains excerpts of the 38 road geometry. There is no browser global state here.
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const {inflateSync} = require('node:zlib')
const read = file => readFileSync(join(__dirname,file),'utf8')
const detail = name => read('../../detail/'+name)
const {roads,stops} = JSON.parse(read('survey.json'))
const {min,max,ceil,floor,hypot,abs,sin,cos,atan2,sqrt} = Math
const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>min(b,max(a,x)),smooth=t=>t*t*(3-2*t)
function check(ok,name) { if(!ok) throw Error(name) }
function slice(file,from,to) {
  const text=detail(file), i=text.indexOf(from), j=text.indexOf(to,i+1)
  check(i>=0 && j>i,'engine changed '+file)
  return text.slice(i,j)
}
function build(previous=false) {
  const shared=slice('line38.js',' const xy=[],d=[],ids=[]',' const A=[')
  const steps=slice('laneI27.js','const localI27','function linePoint25')+
    slice('lane28.js','function laneShift28','function linePoint25')
  const plan=read('line39.js')
  check(plan.includes(shared.trimEnd()),'shared lane functions changed')
  const source=previous ? plan.replace('corner(bridge,west,9.1)','corner(bridge,west,9.7)') : plan
  if(previous)check(plan!==source,'missing turning parameter')
  const {paintedRoads52,pathLine39}=Function('roads', 'mix','clamp','smooth',
    "'use strict';const {min,max,ceil,hypot,abs}=Math,extents=a=>({a}),lane28Enabled=true,linePoint25=r=>r.p;\n"+
    steps+source+'\nconst paintedRoads52=Object.values(roads).map(r=>r.id===1702?paveLane28(paveI27(r)):r).map(paveLine39);return {paintedRoads52,pathLine39}')
    (roads,mix,clamp,smooth)
  const r=paintedRoads52.find(r=>r.id===1702)
  check(r.a.length===308 && r.a[224]===-4149.56,'R1702 indexing')
  const paths=stops.map(({no,xy})=>pathLine39({p:xy[0],stops:[[0]]},no==='109-3',xy.slice(1)))
  return {paths,paintedRoads52}
}
function at(path,s) {
  const {xy,d}=path
  let i=0,j=d.length-1
  while(i+1<j){const m=(i+j)>>1;if(d[m]<=s)i=m;else j=m}
  const k=clamp((s-d[i])/(d[j]-d[i]),0,1)
  return [mix(xy[i][0],xy[j][0],k),mix(xy[i][1],xy[j][1],k)]
}
function pose(path,s){
  const [x,z]=at(path,s),a=at(path,s-4.7),b=at(path,s+4.7)
  const t=atan2(b[1]-a[1],b[0]-a[0])
  return {x,z,t,c:cos(t),s:sin(t)}
}

// Capsule envelope of each width-profile segment. Only a broad phase uses the box.
function makeSegments(pavement) {
  let list=[]
  for (const {id,a,w,profile} of pavement) {
    const p=profile || a.flatMap((_,i)=>i%2?[]:[a[i],a[i+1],w])
    for(let i=3;i<p.length;i+=3){
      const x=p[i-3],z=p[i-2],u=p[i],v=p[i+1],dx=u-x,dz=v-z
      const radius=p[i-1]/2,dr=p[i+2]/2-radius,range=max(radius,radius+dr)+10
      if(dx||dz) list.push({id,x,z,dx,dz,radius,dr,len:dx*dx+dz*dz,
        left:min(x,u)-range,right:max(x,u)+range,top:min(z,v)-range,bottom:max(z,v)+range})
    }
  }
  return list
}
function margin(x,z,list) {
  let best=-Infinity
  for(const p of list) {
    const u=x-p.x,v=z-p.z,k=clamp((u*p.dx+v*p.dz)/p.len,0,1)
    const a=u-p.dx*k,b=v-p.dz*k
    best=max(best,p.radius+p.dr*k-sqrt(a*a+b*b))
  }
  return best
}
// Use the 10.4 m by 3 m swept body and the same +/- 4.7 m direction sampler for both variants.
function inspect(path,leg,segments,pitch=.1,divisions=32,interval) {
  const start=path.cuts[leg],length=path.cuts[leg+1]-start
  const [from,to]=interval||[0,length], n=ceil((to-from)/pitch)
  let bad=0,gap=Infinity,worst,count=0,maxTurn=0,previous
  for(let i=0;i<=n;i++){
    const d=from+(to-from)*i/n,{x,z,c,s,t}=pose(path,start+d)
    const near=segments.filter(p=>x>=p.left&&x<=p.right&&z>=p.top&&z<=p.bottom)
    if(i)maxTurn=max(maxTurn,abs(atan2(sin(t-previous),cos(t-previous)))*n/(to-from))
    previous=t
    for(let j=0;j<=divisions;j++)for(let k=-1;k<=1;k++){
      const a=-5.2+10.4*j/divisions,b=1.5*k
      const X=x+c*a-s*b,Z=z+s*a+c*b,g=margin(X,Z,near)
      count++
      if(g<0)bad++
      if(g<gap){gap=g;worst={d,X,Z,a,b}}
    }
  }
  return {length,count,bad,gap,worst,maxTurn}
}

// Decode the unblended part of the 5 m height field used by detail/terrain13.py.
// Reject any route point that needs old ground or lies outside the measured grid.
// This is an input profile check before road smoothing and triangulation.
function field39(){
  const bytes=inflateSync(Buffer.from(read('../../terrain/iksan21.b64'),'base64'))
  const n=1665,m=1529,ys=new Float32Array(n*m),column=new Int32Array(n)
  let off=0,skip=0
  for(let j=0;j<m;j++){
    let west=0,nw=0
    for(let i=0;i<n;i++){
      const north=column[i]
      let value,alpha=255
      if(!skip){
        value=bytes[off++]
        if(value===254){skip=bytes[off]+256*bytes[off+1];off+=2}
        else if(value===255){value=bytes[off]+256*bytes[off+1];alpha=bytes[off+2];off+=3}
      }
      if(skip){skip--;west=0;alpha=0}
      else west+=north-nw+((value>>>1)^-(value&1))
      ys[j*n+i]=alpha===255?west*.02:NaN
      column[i]=west;nw=north
    }
  }
  check(off<bytes.length,'missing east wing')
  function axis(edges,size) {
    const spans=[]
    let start=0
    for(let i=1;i<edges.length;i++){
      const lo=edges[i-1],hi=edges[i],count=8*ceil((hi-lo)/40)
      spans.push({lo,hi,start,scale:count/(hi-lo)})
      start+=count
    }
    check(start+1===size,'grid changed')
    return x=>{
      const span=spans.find(q=>x>=q.lo&&x<=q.hi)
      if(!span)throw Error('outside map')
      return span.start+(x-span.lo)*span.scale
    }
  }
  const ax=axis([-5810,-2458.14,-530,2458.14],n),az=axis([-2163.69,-1420,2163.69,5440],m)
  return (x,z)=>{
    const u=ax(x),v=az(z),i=min(n-2,floor(u)),j=min(m-2,floor(v)),k=j*n+i
    const y=mix(mix(ys[k],ys[k+1],u-i),mix(ys[k+n],ys[k+n+1],u-i),v-j)
    check(Number.isFinite(y),'terrain fallback needed')
    return y
  }
}
function terrainReview(path,index,ground){
  const start=path.cuts[index],length=path.cuts[index+1]-start
  let high=-Infinity,low=Infinity,grade=0,error=0,where,points=0
  for(let i=0;i<=ceil(length*2);i++){
    const d=length*i/ceil(length*2),p=pose(path,start+d)
    const h=k=>ground(p.x+k*p.c,p.z+k*p.s)
    const y=h(0),front=h(3.2),rear=h(-3.2)
    high=max(high,y);low=min(low,y);points++
    grade=max(grade,abs(front-rear)/6.4)
    const delta=abs(y-(rear+front)/2)
    if(delta>error){error=delta;where=[d,p.x,p.z]}
  }
  return {points,low,high,grade,error,where}
}


// Rebuild just the ordering and schedule at the seam from the published 38 ledger.
// Existing pieces keep their recorded length. Stop spacing on their interiors is
// interpolated in this fixture only. The four new pieces use the actual sampled paths.
function joinReview(painted,registry,sequence,enabled){
 const gap=1500,parts=new Map(),fleet=[]
 for(const [no,id,spans] of sequence){
  if(!['109-3','67-4','109-1','109','73-2'].includes(no))continue
  const source=registry.find(row=>row.id===id)
  check(source.no===no,'route id')
  const all=source.stops
  parts.set(no,spans.map(([first,last,length])=>{
   const stops=all.slice(first-1,last).map(([uid,name],k)=>[k*length/(last-first),name,uid,first+k])
   let time=0
   const clock=stops.slice(1).map(([to,next],k)=>{
    const from=stops[k][0],depart=time,arrive=depart+(to-from)/9.25+min(5,(to-from)/12)
    time=arrive+8
    return {from,to,depart,arrive,next}
   })
   const r={no,id,stops,clock,from:all[0][1],to:all.at(-1)[1],total:all.length,length,pool:[],phase:0,duration:time}
   for(let i=0;i<ceil(time/gap);i++){
    const t={id:fleet.length,r,seq:i,path:{name:no}}
    fleet.push(t);r.pool.push(t)
   }
   return r
  }))
 }
 const poles=new Map(stops.flatMap(r=>r.ids.map((id,i)=>['ISB30800'+id,r.xy[i]])))
 const anchor=(r,s)=>{
  const row=r.stops.find(p=>abs(p[0]-s)<1e-6)
  const p=row&&poles.get(row[2])
  check(!!p,'unmatched anchor '+r.no)
  return p
 }
 const old=fleet.map(t=>t.id)
 const plan=read('line39.js')
 Function('paintedRoads52','registry25','byNumber25','liveFleet25','linePoint25','gap25','lane28Enabled','mix','smooth','clamp',
   "'use strict';const {min,max,abs,hypot}=Math;\n"+plan+'\nconnectLine39()')
   (painted,registry,parts,fleet,anchor,gap,enabled,mix,smooth,clamp)
 check(old.join()===fleet.map(t=>t.id).join(),'fleet ids')
 const served=[]
 for(const {no,seq,ids} of stops){
  const routes=parts.get(no)
  const through=no==='109-3'
  if(through&&!enabled){
   check(routes.length===2&&routes.every(r=>!r.line39),'lane28 fallback')
   continue
  }
  const r=routes.find(r=>r.line39)
  check(r&&r.pool.every((t,i)=>t.r===r&&t.seq===i&&fleet.includes(t)),'vehicle continuity')
  const order=r.stops.map(p=>p[3])
  check(order.every((x,i)=>x===order[0]+i),'skipped or repeated stop')
  check(through?routes.length===1&&order[0]===1&&order.at(-1)===27:order.at(-1)===50&&!order.includes(51),'endpoints')
  for(let j=0;j<ids.length;j++){
   const p=r.stops.find(p=>p[3]===seq+j)
   check(p&&p[2]==='ISB30800'+ids[j]&&abs(p[0]-r.line39.cuts[j])<1e-6,'stop chainage')
   if(j)served.push(no+'@'+(seq+j-1))
  }
  for(const [k,leg] of r.clock.entries()){
   check(abs(leg.from-r.stops[k][0])<1e-6&&abs(leg.to-r.stops[k+1][0])<1e-6,'distance seam')
   check(leg.arrive>leg.depart&&abs(leg.depart-(k?r.clock[k-1].arrive+8:0))<1e-6,'time seam')
  }
 }
 return served
}

function graph(path,segments){
 const result=[]
 for(let i=0;i<=400;i++){
  const d=101+i*.02,{x,z,c,s}=pose(path,path.cuts[2]+d)
  const near=segments.filter(p=>x>=p.left&&x<=p.right&&z>=p.top&&z<=p.bottom)
  let g=Infinity
  for(let j=0;j<=104;j++)for(let k=-1;k<=1;k++){
   const a=-5.2+10.4*j/104,b=k*1.5
   g=min(g,margin(x+c*a-s*b,z+s*a+c*b,near))
  }
  result.push([d,g*100])
 }
 return result
}

const registry=JSON.parse(detail('transit25/stops25.json'))
const sequence=JSON.parse(read('../../audit/sequence38.json'))
const gaps=read('../../dist/audit/gaps38.csv').trim().split(/\r?\n/).slice(1).map(row=>row.split(','))
const {paths,paintedRoads52}=build(), prior=build(true).paths[0]
const sections=joinReview(paintedRoads52,registry,sequence,true)
check(sections.length===4 && sections.every(key=>gaps.some(([no,,n])=>no+'@'+n===key)),'gap coverage')
check(joinReview(paintedRoads52,registry,sequence,false).join()==='67-4@49','comparison mode')
const surface=field39(), segments=makeSegments(paintedRoads52)
const sample=(path,index)=>inspect(path,index,segments,.02,104)
const baseline=sample(prior,2)
check(baseline.bad>0 && baseline.gap<-.06,'negative control')
const results=[]
for(const [k,path] of paths.entries()){
  for(const [i,d] of path.cuts.entries()){
    const p=at(path,d),q=stops[k].xy[i]
    check(hypot(p[0]-q[0],p[1]-q[1])<.0001,'stop location')
    if(i===0)continue
    const sweep=sample(path,i-1)
    check(sweep.gap>.03&&sweep.bad===0&&sweep.maxTurn<.12,'clearance or curvature '+sections[results.length])
    results.push({key:sections[results.length],sweep,terrain:terrainReview(path,i-1,surface)})
  }
}
check(results.reduce((n,r)=>n+r.sweep.count,0)===36737505,'sample count')
const curves=[prior,paths[0]].map(p=>graph(p,segments))
const minima=curves.map(points=>min(...points.map(p=>p[1])))
check(minima[0]<-6.9&&minima[1]>9.5,'corner comparison')
const series=curves[0].map(([d,y],i)=>[d.toFixed(2),y.toFixed(3),curves[1][i][1].toFixed(3)].join(','))
const file='metres,original_cm,revised_cm\n'+series.join('\n')+'\n'
check(file===read('turn.csv').replace(/\r\n/g,'\n'),'turn chart data')
console.log(JSON.stringify({baseline,results,minima},null,2))
