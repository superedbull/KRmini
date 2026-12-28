// node tests/train25.cjs [dist/maps/iksan.js] [1|1.5|2]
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
const location={hash:'',search:process.argv[3]?'?relief='+process.argv[3]:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
// Capture the geometry read by setupRail so clearance checks see the very
// same axes as the renderer. Force the most detailed rolling stock LOD.
const scene=`
 resize()
 buf=cityBuffer45();ptr=0
 const islands25=[]
 setupRail()
 showObject=()=>true;scale=4.25
 function render25(t){
  ptr=0;ktxTraffic(t)
  return [ptr,buf.subarray(0,ptr).every(Number.isFinite)]
 }
 return {trains25,railAt,ktxPose,railHeight,railId25,trainPoses25,trainSets25,railDeckHeight78,RAIL,islands25,platformWidth25,render25}
})()`
const {trains25,railAt,ktxPose,railHeight,railId25,trainPoses25,trainSets25,railDeckHeight78,RAIL,islands25,platformWidth25,render25}=eval(engine.slice(0,end).replace('  const L=r.len,stop=num>6?', '  islands25.push([num,r]);const L=r.len,stop=num>6?')+scene)
for(const t of [2,309]){
 const [length,finite]=render25(t)
 assert(length>0 && finite, 'train vertices')
}
assert.equal(islands25.length,5)
assert.deepEqual(trains25.map(x=>x.track).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10])

const {abs,cos,sin,hypot,max,min}=Math
function sep(a,b){
 const x=a.x-b.x,z=a.z-b.z,k=abs(a.c*b.c+a.d*b.d),m=abs(a.d*b.c-a.c*b.d)
 return max(abs(x*a.c+z*a.d)-a.l-k*b.l-m*b.w,
 abs(x*b.c+z*b.d)-b.l-k*a.l-m*a.w,
 abs(x*a.d-z*a.c)-a.w-b.w*k-m*b.l,
 abs(x*b.d-z*b.c)-b.w-a.w*k-m*a.l)
}
const platforms=[]
for(const [track,r] of islands25){
 for(let s=0;s<r.len;s+=6){
  const t=min(s+6,r.len),[x,z,c,d]=railAt(r,(s+t)/2)
  platforms.push({track,x,z,c,d,l:(t-s)/2,w:platformWidth25(track,r.len,s)})
 }
}
let platformGap=Infinity,trainGap=Infinity,grade=0,error=0,bridgeGap=Infinity,vertices=0
const edges=new Set()
const key=(x,z,u,v)=>[x,z,Math.round(u*100),Math.round(v*100)].join('|')
for(const [,,,,a] of RAIL.lines)for(let j=2;j<a.length;j+=2){
 edges.add(key(a[j-2],a[j-1],a[j],a[j+1]))
 edges.add(key(a[j],a[j+1],a[j-2],a[j-1]))
}
for(const service of trains25){
 const {r,track,spacing,epoch,fast,turn,count}=service
 const at=(t)=>{
  const cars=[]
  trainPoses25(epoch+t,(id,n,x,y,z,a,label,svc,pose,u,reverse)=>{
   if(id===track+'-0')cars.push({n,x,y,z,a,label,u,reverse})
  })
  return cars
 }
 const stop=at(0)
 assert.equal(stop.length,count)
 const wait=fast?5.5:turn?13.5:8.5
 assert.equal(at(-wait)[0].u,stop[0].u)
 assert.equal(at(wait)[0].u,stop[0].u)
 assert(at(-wait-2)[0].u<stop[0].u)
 assert(turn?at(wait+2)[0].u<stop[0].u:at(wait+2)[0].u>stop[0].u)
 if(turn)assert(at(wait)[0].reverse)
 for(const q of r.seg){
  assert(edges.has(key(q.x,q.z,q.x+q.dx*q.l,q.z+q.dz*q.l)), 'missing rail edge on track '+track)
  vertices++
 }
 for(let s=0;s<r.len;s+=.5){
  const [x,y,z,a,g]=ktxPose(r,s)
  const h=railHeight(x,z,railId25(r,s))
  grade=max(grade,abs(g))
  error=max(error,abs(y-h))
  if(x>=-4470 && x<=-2900 && z>=-1000){
   const roof=railDeckHeight78(x,z)
   if(roof!=null)bridgeGap=min(bridgeGap,roof-.72-y-(fast?5.94:4.31))
  }
 }

 let gap=Infinity,where=[]
 for(let s=r.s0-455;s<r.s0+455;s+=.2){
  const [x,y,z,a,g]=ktxPose(r,s)
  const body={x,z,c:cos(a),d:sin(a),l:spacing/2+.1,w:1.527}
  for(const p of platforms){
   if(abs(p.z-z)>22)continue;const clearance=sep(body,p)
   if(clearance<gap){gap=clearance;where=[p.track,Math.round(x),Math.round(z)]}
  }
 }
 assert(gap>.15,'platform overlap on '+track+' at '+where)
 platformGap=min(platformGap,gap)
}

assert(grade<.07 && error<.18 && bridgeGap>1.22 && bridgeGap<Infinity,JSON.stringify({grade,error,bridgeGap}))
// Every pair of coaches on different consists, one complete timetable.
// Axis projection uses enclosing rectangles, including cab and doors.
let count=0
for(let t=0;t<600;t+=.125){
 const grid=new Map()
 trainPoses25(t,(id,n,x,y,z,a,label,service,pose,u,reverse)=>{
  const body={id,n,x,y,z,c:cos(a),d:sin(a),track:service.track,l:service.spacing/2+.1,w:1.527}
  const p=Math.floor(x/28),q=Math.floor(z/28)
  count++
  for(let i=p-1;i<=p+1;i++)for(let j=q-1;j<=q+1;j++){
   const group=grid.get(i*1024+j)
   if(!group)continue
   for(const b of group){
    if(b.id===id||abs(x-b.x)>25||abs(z-b.z)>25)continue
    const clearance=sep(body,b)
    assert(clearance>.35,'train overlap at '+t+' '+id+' / '+b.id)
    trainGap=min(trainGap,clearance)
   }
  }
  const k=p*1024+q
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(body)
 })
}
assert(count>500000 && trainGap<Infinity)
console.log('PASS train25', JSON.stringify({factor:process.argv[3],vertices,count,trainGap,platformGap,grade,error,bridgeGap}))
