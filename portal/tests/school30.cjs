// node tests/school30.cjs dist/maps/iksan.js [1|1.5|2]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../dist/maps/iksan.js'),'utf8')
const end=engine.lastIndexOf('})();')
assert(end>0)
const noop = ()=>{}
const ctx = new Proxy({
  measureText:t=>({width:String(t).length*12}),
  createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  getImageData:()=>({data:new Uint8Array(64)})
}, {get:(obj,key)=>obj[key] || noop})
function element(){
  return {
    dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:'',search:'?relief='+(process.argv[3]||'2')}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
const shapes30={}
const marker='// Preserve the coverage of subpixel road paint at district scale.'
assert(engine.includes(marker))
const body=engine.slice(0,end).replace(marker,'return segments;\n '+marker)
function verify(){
 const roads=streetPasses81(ctx,0,0,40000,true,1)
 let step;do{step=roads.next()}while(!step.done)
 assert(step.value.length>3000)
 const hidden=new Set([...retiredParts,...hiddenHall62,...hiddenRail78,...hiddenRear93,...hiddenCentral94])
 const hits=[],badTrees=[],outside=[]
 const fields=[]
 for(const {name,field:[x,z,w,h,a,type],outline} of campusViews){
  if(type==='courtyard'){
   assert(schoolAdjust33)
   assert(name==='이리여자고등학교'||(schoolAdjust34&&name==='이리남창초등학교'))
   continue
  }
  if(schoolAdjust33){
   const size={'이일여자고등학교':[55.31,27.46],'익산궁동초등학교':[68.5,35.38],'익산초등학교':[62.5,37.7]}[name]
   if(size)assert(Math.abs(w-size[0])+Math.abs(h-size[1])<.00001)
  }
  if(schoolAdjust34){
   const turf=['이리고등학교','이리동북초등학교']
   if(turf.includes(name))assert.equal(type,'turf')
   if(name==='이리백제초등학교')assert.equal(type,'sand')
  }
  const f=name==='팔봉초등학교'?.65:1.1
  const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>{
   const u=i*(w/2+f),v=j*(h/2+f)
   return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
  })
  fields.push([name,ring,0,outline])
 }
 yeongGround42(ctx,()=>true,(p,w,color)=>{if(color==='#dccaab')fields.push(['이리영등초등학교',p.slice(2),.775])},1)
 assert.equal(fields.length,schoolAdjust34?34:schoolAdjust33?35:36)
 assert.equal(campusViews.length,35)
 const courtyard=campusViews.find(o=>o.name==='이리여자고등학교')
 assert.equal(courtyard.field[5],schoolAdjust33?'courtyard':'sand')
 assert.deepEqual(courtyard.field.slice(0,5),[-3124.99,1825.92,58,33.64,2.21601])
 // Isolate the courtyard in this test only. Retain campus drawing but
 // require both original pitch paint and goal assemblies to disappear.
 const allSites=campusViews.slice(),oldBox=box
 let painted=0,posts=0
 try{
  campusViews.splice(0,campusViews.length,courtyard)
  box=()=>{posts++}
  const brush=Object.create(ctx)
  brush.fillRect=()=>{painted++}
  schoolGround(brush,()=>true,noop,1)
  schoolObjects()
 }finally{
  box=oldBox
  campusViews.splice(0,campusViews.length,...allSites)
 }
 if(schoolAdjust33)assert.deepEqual([painted,posts],[0,0])
 else assert(painted>0&&posts>0)
 shapes30.frame=[D.lon,D.lat,D.dx,D.dy]
 shapes30[schoolAdjust34?'revised':schoolAdjust33?'current':schoolAdjust30?'after':'before']=fields.map(([name,p,pad])=>[name,p,pad])
 const edges=(p,closed=true)=>{
  const a=[]
  for(let i=closed?0:2;i<p.length;i+=2){
   const k=i?i-2:p.length-2
   a.push([p[k],p[k+1],p[i],p[i+1]])
  }
  return a
 }
 const pointDistance=([x,z,X,Z],u,v)=>{
  const dx=X-x,dz=Z-z
  const t=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x+t*dx-u,z+t*dz-v)
 }
 const cross=([x,z,X,Z],u,v)=>(X-x)*(v-z)-(Z-z)*(u-x)
 function distance(a,b){
  const [x,z,X,Z]=a,[u,v,U,V]=b
  if(cross(a,u,v)*cross(a,U,V)<0&&cross(b,x,z)*cross(b,X,Z)<0)return 0
  return Math.min(pointDistance(a,u,v),pointDistance(a,U,V),pointDistance(b,x,z),pointDistance(b,X,Z))
 }
 let count=0,spread=0
 for(const [name,p,pad,outline] of fields){
  const {x,z,u,v}=extents(p),border=edges(p)
  const samples=[]
  for(const [a,b,c,d] of border)for(let k=0;k<100;k++){
   const X=a+(c-a)*k/100,Z=b+(d-b)*k/100
   samples.push(altitude(X,Z))
   if(outline&&outline.length&&!withinRing(outline,X,Z)&&!outside.includes(name))outside.push(name)
  }
  for(let X=x;X<u;X++)for(let Z=z;Z<v;Z++)if(withinRing(p,X,Z))samples.push(altitude(X,Z))
  const range=Math.max(...samples)-Math.min(...samples)
  count+=samples.length;spread=Math.max(spread,range)
  assert(range<.003,name+' height '+range)
  function check(a,r,closed,id){
   const b=extents(a),margin=r+pad
   if(b.u<x-margin||b.x>u+margin||b.v<z-margin||b.z>v+margin)return
   if(withinRing(p,a[0],a[1])||(closed&&withinRing(a,p[0],p[1]))||
      edges(a,closed).some(e=>border.some(t=>distance(e,t)<=margin)))hits.push(name+'/'+id)
  }
  D.buildings.forEach((b,i)=>{if(b[13]>=3&&!hidden.has(i))check(b[8].slice(0,b[13]*2),0,true,'B'+i)})
  for(const r of step.value)if(r.a.length>=4)check(r.a,r.w/2,false,'R'+r.id)
  for(const [X,Z] of TREES){
   if(X<x-1||X>u+1||Z<z-1||Z>v+1)continue
   if(withinRing(p,X,Z)||border.some(e=>pointDistance(e,X,Z)<pad+.4))badTrees.push(name)
  }
 }
 console.log({scale:reliefFactor22,adjusted:schoolAdjust30,schoolAdjust33,schoolAdjust34,count,spread,hits,badTrees,outside})
 assert.equal(reliefFactor22,Number(process.argv[3]||2))
 if(schoolAdjust30){
  assert.deepEqual(hits,[]);assert.deepEqual(badTrees,[]);assert.deepEqual(outside,[])
 }else{
  assert.deepEqual(hits,['익산한벌초등학교/R1353','남성중·고등학교/R386','이리영등초등학교/B5708'])
  assert.equal(badTrees.length,4)
  assert.deepEqual(outside,['이리신동초등학교','이리영등중학교'])
 }
 return TREES.length
}
try{
 const run=()=>eval(body+'\n('+verify.toString()+')()\n})();')
 const after=run()
 location.search+='&school34=0'
 assert.equal(run(),after)
 location.search+='&school33=0'
 assert.equal(run(),after)
 location.search+='&school30=0'
 assert.equal(run(),after)
}catch(e){console.error(e.stack.slice(0,1050));process.exitCode=1}

// Optional independent NGII check. The archive is supplied locally, never published.
const archive=process.argv.find(t=>t.startsWith('--dxf='))
if(archive&&!process.exitCode){
 const script=String.raw`
import sys,json
from collections import Counter
sys.path.insert(0,sys.argv[2])
from survey14 import read,polygon,model
d=json.load(sys.stdin)
data=read(sys.argv[1],d['frame'],(-5100,-1610,2580,3590))
walls=[(k,h,h.GetEnvelope())for k,h in data if k.startswith(('B001','A002'))]
for phase in ('before','after','current','revised'):
 hits=Counter();measure=Counter();sites=0
 for name,p,pad in d[phase]:
  shape=polygon(model(p))
  if pad:shape=shape.Buffer(pad)
  x,u,z,v=shape.GetEnvelope()
  anyWall=False
  for k,h,(a,b,c,e) in walls:
   if a>u or b<x or c>v or e<z or not shape.Intersects(h):continue
   segment=shape.Intersection(h)
   value=segment.GetArea() if k.startswith('B') else segment.Length()
   if value>0:
    hits[k]+=1;measure[k]+=value
    if phase=="revised":print(name,k,value)
    if k.startswith('B'):anyWall=True
  sites+=int(anyWall)
 print(phase,sites,dict(hits),{k:round(v,3) for k,v in measure.items()})
 expected=(21,9,2287.652) if phase=='before' else (16,4,322.414) if phase=='after' else (12,0,0) if phase=="current" else (0,0,0)
 assert hits["A0023210"]==(1 if phase=="before" else 0)
 assert (sites,hits['B0014111'])==expected[:2] and abs(measure['B0014111']-expected[2])<.01
 if phase=='revised':assert not hits
 if phase=='current':
  assert hits['B0014118']==0 and hits['B0014116']==16 and abs(measure['B0014116']-637.75)<.01
`
 const directory=process.env.IKSAN_AUDIT||require('node:path').resolve(__dirname,'../audit')
 const result=require('node:child_process').spawnSync(process.env.PYTHON_GDAL||'/usr/bin/python3',
   ['-B','-c',script,archive.slice(6),directory],{input:JSON.stringify(shapes30),encoding:'utf8'})
 console.log(result.stdout)
 assert.equal(result.status,0,result.stderr||String(result.error))
}
