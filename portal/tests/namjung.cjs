const fs=require('node:fs'),assert=require('node:assert/strict')
const engine=fs.readFileSync(__dirname+'/../dist/maps/iksan.js','utf8')
const end=engine.lastIndexOf('})();')
const noop=()=>{}
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8Array(64)})},{get:(o,k)=>o[k]||noop})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},getContext:k=>k==='2d'?ctx:k==='webgl2'&&!process.argv.includes('--cpu')?{}:null,remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,addEventListener:noop,insertAdjacentHTML:noop}}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element(),addEventListener:noop}
const original=process.argv.includes('--original')
const location={hash:'',search:original?'?namjung14=0':''}
const Option=function(){},Path2D=function(){},innerWidth=390,innerHeight=740,devicePixelRatio=2.625
const requestAnimationFrame=noop,matchMedia=()=>({matches:true}),navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
const checks=String.raw`
{
 resize();city()

const road=id=>paintedRoads52.find(r=>r.id===id)
const gap=(x,z,road)=>{
 let best=Infinity
 for(let i=2;i<road.a.length;i+=2){
  const u=road.a[i-2],v=road.a[i-1],dx=road.a[i]-u,dz=road.a[i+1]-v
  const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
  best=min(best,hypot(x-u-t*dx,z-v-t*dz))
 }
 return best
}

const branch=road(1728),upper=road(1417),lower=road(2126)
assert.equal(namjung14,!original)
const labels=panels.filter(p=>[24767,24768,24769].includes(p.index)&&p.siteText).sort((a,b)=>a.x-b.x)
if(original){
 assert.deepEqual(branch.a,D.roads[1728][2])
 assert.deepEqual(upper.a,D.roads[1417][2])
 assert.equal(labels.length,0)
}else{
for(const r of [branch,upper]){
 const mark=alignment8.paths[r.id]
 assert.deepEqual(D.roads[r.id][2],mark.before)
 assert.deepEqual(r.a,mark.after)
 assert.equal(r.w,mark.w??mark.oldWidth)
 for(let i=2;i<r.a.length;i+=2){
  const x=r.a[i-2],z=r.a[i-1],dx=r.a[i]-x,dz=r.a[i+1]-z
  const N=ceil(hypot(dx,dz)*10)
  assert(N>0)
  for(let j=0;j<=N;j++){
   const u=x+dx*j/N,v=z+dz*j/N
   assert(!hitsLot(u,v,r.w/2),'building touching R'+r.id+' at '+[u,v])
   assert(!vehicleClips(u,v,Math.atan2(dz,dx),false,false),'vehicle clearance R'+r.id)
  }
 }
}
assert.equal(upper.w,4.02)
// Retain the two ends and side-street mouth. The continuous cross streets
// still intersect, even where the original centreline was offset by several m.
for(const i of [0,6,8]){
 const a=D.roads[1417][2]
 assert(gap(a[i],a[i+1],upper)<.001)
}
for(const [k,rid] of [[2,1391],[4,1799]]){
 const a=D.roads[1417][2],r=road(rid)
 // The R1391 correction changes where the two continuous axes cross.
 // Check that crossing directly instead of measuring from the old vertex.
 const corrected=rid===1391&&namjung20
 const [cx,cz,limit]=corrected?[-2701.519,766.068,.04]:[a[k],a[k+1],4.1]
 let hit=false
 for(let i=2;i<r.a.length;i+=2){
  const x=r.a[i-2],z=r.a[i-1],dx=r.a[i]-x,dz=r.a[i+1]-z
  const n=ceil(hypot(dx,dz)*20)
  for(let j=0;j<=n;j++){
   const u=x+dx*j/n,v=z+dz*j/n
   if(hypot(cx-u,cz-v)<limit&&gap(u,v,upper)<.03)hit=true
  }
 }
 assert(hit,'missing junction with R'+rid)
}
assert(gap(branch.a[0],branch.a[1],upper)<.001)
const bottom=gap(branch.a.at(-2),branch.a.at(-1),lower)
assert(bottom>44&&bottom<46,'incorrect alley end')
assert.equal(branch.w,2.96)
for(const i of [24767,24769,24770,24771,24776,24779,24018,23990,23991,21643,21645,21646]){
 assert(!roadReviewHolds.has(i)&&registry.some(t=>t.b===i),'missing B'+i)
}
assert(!roadReviewHolds.has(24768))
assert.deepEqual(labels.map(t=>t.siteText),['대성캐슬인도어','신일공업사','우먼앤크린','청소달인'])
assert.deepEqual(labels.map(t=>t.index),[24769,24768,24767,24767])
for(const p of labels){
 assert(p.dx<-.8&&p.dz<0&&gap(p.x,p.z,lower)>11)
 if(p.idStore)assert.equal(panels.filter(q=>q.idStore===p.idStore).length,1)
}
assert.deepEqual(labels.slice(2).map(t=>t.idStore),[5509,6702])
const apron=[]
namPaint14(ctx,(a,w,c,f)=>apron.push({a,w,c,f}),4)
const parking=apron.filter(t=>t.c==='#f7f6ee')
assert.equal(parking.length,5)
for(const {a} of parking)for(let j=0;j<a.length;j+=2){
 assert(gap(a[j],a[j+1],lower)>6.7,'parking in moving lane')
 for(const [x,y,z,r] of facadeTrees)if(abs(x-a[j])<5&&abs(z-a[j+1])<5)
  assert(hypot(a[j]-x,a[j+1]-z)>r,'parking beneath tree')
}
const poles=Array.from({length:21},(_,i)=>namAt14((i-10)*2.4))
const low=new Set(),high=new Set(),caps=new Set()
for(let j=cityTiers.bldEnd;j<cityTiers.propEnd;j+=9){
 const x=buf[j],z=buf[j+2]
 if(x< -2550||x> -2500||z<900||z>930)continue
 const id=poles.findIndex(([u,v])=>hypot(x-u,z-v)<.11)
 if(id<0)continue
 const h=buf[j+1]-altitude(x,z)
 if(h>.25&&h<.39)low.add(id)
 if(h>.54&&h<.675)high.add(id)
 if(h>.82&&h<.95)caps.add(id)
 assert(gap(x,z,lower)<.12,'divider reached through lane')
}
for(const set of [low,high,caps])assert.equal(set.size,21)
function clearance(x,z,pad=0){
 if(x< -2820||x> -2400||z<680||z>970)return
 for(const r of [upper,branch])assert(gap(x,z,r)>r.w/2+pad,'fixture on R'+r.id)
}
for(const [x,y,z,r] of facadeTrees)clearance(x,z,2*r)
for(const [x,z] of [...F.parking,...F.bays])clearance(x,z,3.1)
for(let j=cityTiers.bldEnd;j<ptr;j+=9)clearance(buf[j],buf[j+2])
for(const [id,rid]of [[203,1417],[449,1799],[590,2126]]){
 const rt=routes[id],r=road(rid)
 const shifts=new Set(traffic.filter(t=>t.path===rt).map(t=>t.shift))
 assert(shifts.size)
 for(const lateral of shifts){
  for(let i=0;i<=ceil(rt.len*10);i++){
   const s=min(rt.len,i/10),[x,z,a,stop]=along(rt,s,lateral,true)
   assert(!stop&&!vehicleClips(x,z,a,false,false),'blocked V'+id+' at '+s)
   assert(gap(...along(rt,s).slice(0,2),r)<.005,'off axis V'+id)
   for(const u of [-2.225,2.225])for(const v of [-.915,.915]){
    const d=gap(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),r)
    assert(d<r.w/2,'car body outside R'+rid)
    if(rid===2126)assert(d>.45,'traffic crossed divider')
   }
  }
 }
}
}
console.log('Iksan Dongseo-ro 25-gil roads, vehicle and scene checks passed',original?'original':'updated',gl?'WebGL':'CPU')
}
`
try{eval(engine.slice(0,end)+checks+'\n})();')}catch(err){console.error(err.stack.slice(0,800));process.exitCode=1}
