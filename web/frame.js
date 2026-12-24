// Spatial batches for the large static mesh. Preserve triangle ordering inside a
// batch and use the *actual* bounds, including upper floors and long roads.
function partitionCity(src,length){
 // 80 m cells, sized for a residential block. The key uses 16 bits per axis.
 const keys=new Int32Array(length/27),groups=new Map(),divisor=80*3
 for(let i=0;i<length;i+=27){
  const id=(floor((src[i]+src[i+9]+src[i+18])/divisor)+16384)*65536+floor((src[i+2]+src[i+11]+src[i+20])/divisor)+16384
  keys[i/27]=id
  let q=groups.get(id)
  if(!q){q={id,count:0,l:Infinity,r:-Infinity,b:Infinity,t:-Infinity,f:Infinity,d:-Infinity};groups.set(id,q)}
  q.count+=3
  for(let j=i;j<i+27;j+=9){
   let x=src[j],y=src[j+1],z=src[j+2]
   q.l=min(q.l,x);q.r=max(q.r,x);q.b=min(q.b,y);q.t=max(q.t,y);q.f=min(q.f,z);q.d=max(q.d,z)
  }
 }
 let list=[...groups.values()].sort((a,b)=>a.id-b.id),pos=0
 for(let q of list){
  q.start=pos;q.next=9*pos;pos+=q.count
  q.x=(q.r+q.l)*.5;q.y=(q.b+q.t)*.5;q.z=(q.f+q.d)*.5
  q.w=(q.r-q.l)*.5;q.h=(q.t-q.b)*.5;q.depth=(q.d-q.f)*.5
 }
 let packed=new Float32Array(length)
 for(let i=0;i<length;i+=27){
  const q=groups.get(keys[i/27])
  let p=q.next
  for(let j=0;j<27;j++)packed[p++]=src[i+j]
  q.next=p
 }
 return {list,packed}
}
function visibleBatches(list,m){
 const planes=[]
 for(let axis=0;axis<3;axis++)for(let side of [-1,1]){
  let a=m[3]+side*m[axis],b=m[7]+side*m[axis+4],c=m[11]+side*m[axis+8]
  planes.push([a,b,c,m[15]+side*m[axis+12],abs(a),abs(b),abs(c)])
 }
 const ranges=[]
 outer:for(let g of list){
  for(let j=0;j<6;j++){
   let p=planes[j]
   if(g.x*p[0]+g.y*p[1]+g.z*p[2]+p[3]+g.w*p[4]+g.h*p[5]+g.depth*p[6]<-.0001)continue outer
  }
  let last=ranges[ranges.length-1]
  if(last&&last[0]+last[1]===g.start)last[1]+=g.count
  else ranges.push([g.start,g.count])
 }
 return ranges
}
let stillFrame='',stillRevision=0,stillMesh=new Float32Array(),stillPool=null
function viewStamp(){return [width,heightPx,dpr,centerX,centerZ,sx,sy,scale,yaw,pitch,eye?.y,focal,minutes,season,meshRevision,patchMap.revision].join('|')}
function prepareStill(stamp){
 if(stillFrame===stamp)return
 let old=buf,offset=ptr
 ptr=0;buf=stillPool||new Float32Array(270000)
 parkedLayer();foliageLayer();addBoards()
 stillPool=buf;stillMesh=buf.subarray(0,ptr);stillRevision++;buf=old;ptr=offset
 stillFrame=stamp
}
const frameStats={start:0,count:0,since:0,ms:[],el:null,enabled:new URLSearchParams(location.search).has('fps')}
function showPerformance(t){
 const f=frameStats
 if(!f.enabled)return
 if(!f.el){f.el=document.createElement('output');f.el.id='perfReadout';f.el.setAttribute('aria-label','렌더링 속도');document.body.append(f.el)}
 if(!f.start||t-f.since>1600){f.start=f.since=t;f.count=0;f.ms.length=0;return}
 f.ms.push(t-f.since);f.since=t;f.count++
 if(t-f.start>=1100){
  f.ms.sort((a,b)=>a-b)
  f.el.textContent=round(1000*f.count/(t-f.start))+' fps  ·  P95 '+f.ms[floor((f.ms.length-1)*.95)].toFixed(1)+' ms  ·  '+(gl?'WebGL2':'CPU')
  f.start=t;f.count=0;f.ms.length=0
 }
}
window.addEventListener('keydown',e=>{
 if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)){
  frameStats.enabled=!frameStats.enabled;frameStats.start=0
  if(frameStats.el)frameStats.el.hidden=!frameStats.enabled
  dirty=true
 }
})
