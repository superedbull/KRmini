#!/usr/bin/env node
// node audit/lane25.cjs dist/maps/iksan.js [--check]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
let engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
const end=engine.lastIndexOf('})();')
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!cpu?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
const path=require('node:path'),domain=path.basename(process.argv[2],'.js')
assert(['iksan','sokcho'].includes(domain))
const d=path.join(__dirname,'../detail')
const helper=fs.readFileSync(path.join(d,'lane25.js'),'utf8')
const target=' return [mix(mix(a[j],a[j+2],k),x,taper),mix(mix(a[j+1],a[j+3],k),z,taper),r.roads[l]]'
const patch=' return inward25(r,s,l,k,dx,dz,len,mix(mix(a[j],a[j+2],k),x,taper),mix(mix(a[j+1],a[j+3],k),z,taper))'
const base=engine.slice(0,end)
engine=base.includes(patch)?base:base.replace(target,patch)+'\n'+helper
assert(engine.includes(patch))
function solve(){
 resize();if(typeof buildCity14==='function')buildCity14();else city()
 prepareLines25()
 const test=typeof hitsLot==='function'?hitsLot:(x,z,r)=>overlapsBuilding(x,z,-999,0,r,r)
 function body(x,z,a){
  const dx=Math.cos(a)*1.5,dz=Math.sin(a)*1.5
  for(let j=-3;j<=3;j++)if(test(x+j*dx,z+j*dz,1.49))return true
  return false
 }
 const report={domain,points:0,before:{center:0,body:0},after:{center:0,body:0},changed:0,newCenter:0,maxInward:0,rows:0}
 const output=[],review=[['노선 번호','경로 ID','시점 순번','시점 정류장','종점 순번','종점 정류장','시점부터 m','도로 ID','모형 X','모형 Z','중심 겹침','차체 여유 겹침']]
 function unpack(r,s){
  const [x,z,id]=linePoint25(r,s),a=linePoint25(r,s-4.7),b=linePoint25(r,s+4.7)
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  return {x,z,id,inside:test(x,z,.1),clip:body(x,z,angle)}
 }
 function measure(r){
  const prior=[]
  for(let s=1;s<r.length;s+=11)prior.push(unpack(r,s))
  return prior
 }
 function shape(r,exclude=[]){
  const n=Math.ceil(r.length/2),move=new Float64Array(n+1),limit=new Float64Array(n+1)
  let l=0,changed=false
  for(let i=0;i<=n;i++){
   const s=Math.min(r.length,i*2)
   while(l+2<r.d.length&&s>=r.d[l+1])l++
   const [x,z]=linePoint25(r,s),len=Math.max(.001,r.d[l+1]-r.d[l])
   const dx=(r.a[2*l+2]-r.a[2*l])/len,dz=(r.a[2*l+3]-r.a[2*l+1])/len
   const X=x-r.a[l*2]-(s-r.d[l])*dx,Z=z-r.a[l*2+1]-(s-r.d[l])*dz
   const normal=Z*dx-X*dz
   if(normal<=1.3)continue
   const mag=Math.hypot(X,Z),cap=limit[i]=Math.min(3.9,mag*(1-1.3/normal))
   if(cap<.04||!test(x,z,1.59))continue
   let best=0,bestScore=0
   for(let j=1;j<=Math.ceil(cap/.24);j++){
    const q=Math.min(j*.24,cap),u=x-X*(q/mag),v=z-Z*(q/mag)
    const score=!test(u,v,1.59)?4:!test(u,v,1.28)?3:!test(u,v,.58)?2:!test(u,v,.17)?1:0
    if(score>bestScore){best=q;bestScore=score}
    if(score===4)break
   }
   if(best>0){move[i]=best;changed=true}
  }
  if(!changed)return
  // Honour the more restrictive of both normals at road joins. Taper
  // to zero before any conflict introduced by a previous iteration.
  for(let k=1;k<r.d.length-1;k++){
   const X=r.lane[k*2]-r.a[k*2],Z=r.lane[k*2+1]-r.a[k*2+1]
   let cap=3.9
   for(const j of [k-1,k]){
    const dx=r.a[j*2+2]-r.a[j*2],dz=r.a[j*2+3]-r.a[j*2+1]
    const normal=(Z*dx-X*dz)/Math.max(.001,r.d[j+1]-r.d[j])
    cap=Math.min(cap,normal>1.3?Math.hypot(X,Z)*(1-1.3/normal):0)
   }
   const i=Math.floor(r.d[k]/2)
   limit[i]=Math.min(limit[i],cap);limit[i+1]=Math.min(limit[i+1],cap)
  }
  for(const s of exclude){
   const i=Math.floor(s/2)
   limit.fill(0,Math.max(0,i-1),i+3)
  }
  for(let i=1;i<=n;i++)limit[i]=Math.min(limit[i],limit[i-1]+.19)
  for(let i=n-1;i>=0;i--)limit[i]=Math.min(limit[i],limit[i+1]+.19)
  for(let i=0;i<=n;i++)move[i]=Math.min(limit[i],move[i])
  // Interpolate the obstacle envelope over at least 10m per metre inward.
  const roll=(k,p)=>move[k]=Math.min(limit[k],Math.max(move[k],move[p]-.18))
  for(let i=1;i<=n;i++)roll(i,i-1)
  for(let i=n-1;i>=0;i--)roll(i,i+1)
  for(let pass=0;pass<2;pass++){
   const prev=move.slice()
   for(let i=1;i<n;i++)move[i]=Math.min(limit[i],(prev[i-1]+2*prev[i]+prev[i+1])*.25)
  }
  const cm=Array.from(move,v=>Math.floor(100*v+.00001))
  let out=[]
  for(let i=0;i<=n;i++){
   if(!cm[i]&&!cm[i-1]&&!cm[i+1])continue
   if(i>0&&i<n-1&&cm[i-1]+cm[i+1]===cm[i]*2)continue
   out.push(Math.min(2*i,r.length),cm[i])
  }
  return out.length>=4?out:null
 }
 for(const [idx,r] of lines25.entries()){
  const loaded=r.inward25
  r.inward25=null
  const before=measure(r),curve=shape(r)
  r.inward25=curve
  let after=curve?measure(r):before
  const exclude=[]
  for(let pass=0;pass<3;pass++){
   const length=exclude.length
   after.forEach((q,i)=>{if(q.inside&&!before[i].inside)exclude.push(1+i*11)})
   if(length===exclude.length)break
   r.inward25=null
   r.inward25=shape(r,exclude)
   after=measure(r)
  }
  const worse=after.some((q,i)=>q.inside&&!before[i].inside)
  if(worse||after.filter(q=>q.clip).length>before.filter(q=>q.clip).length){
   after=before;r.inward25=null
  }
  if(base.includes(patch)&&process.argv.includes('--check'))assert.deepEqual(r.inward25||null,loaded||null)
  output.push(r.inward25?[idx,r.id,r.stops[0][3],r.inward25]:null)
  if(r.inward25)report.rows++
  for(let i=0;i<before.length;i++){
   const a=before[i],b=after[i]
   assert(a.id===b.id)
   if(b.inside||b.clip)review.push([r.no,r.id,r.stops[0][3],r.stops[0][1],r.stops.at(-1)[3],
    r.stops.at(-1)[1],1+i*11,b.id,b.x.toFixed(2),b.z.toFixed(2),+b.inside,+b.clip])
   report.points++
   report.before.body+=+a.clip;report.after.body+=+b.clip
   report.before.center+=+a.inside;report.after.center+=+b.inside
   if(!a.inside&&b.inside)report.newCenter++
   const change=Math.hypot(a.x-b.x,a.z-b.z)
   if(change>.001)report.changed++
   report.maxInward=Math.max(report.maxInward,change)
  }
 }
 report.maxInward=Number(report.maxInward.toFixed(3))
 return {report,review,output:output.filter(Boolean)}
}
try{
 const {output,report,review}=eval(engine+'\nreturn ('+solve.toString()+')()\n})();')
 const csv='\ufeff'+review.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')+'\n'
 const auditFile=path.join(__dirname,'..','dist','audit',domain+'-clearance25.csv')
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(auditFile,'utf8')===csv,true)
 else fs.writeFileSync(auditFile,csv)
 console.log(JSON.stringify(report))
 for(const [root,content] of [[d,JSON.stringify(output)],[__dirname,JSON.stringify(report,null,2)]]){
  const file=path.join(root,'lane25-'+domain+'.json')
  if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8')===content,true)
  else fs.writeFileSync(file,content)
 }
}catch(e){console.error(e.stack.slice(0,550));process.exitCode=1}
