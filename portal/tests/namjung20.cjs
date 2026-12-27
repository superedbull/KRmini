// Validate Namjung using the rendered scene.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const plan=require('../detail/namjung20.json')
const engine=fs.readFileSync(process.env.NAMJUNG20_MAP||__dirname+'/../dist/maps/iksan.js','utf8')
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&process.argv[2]!=='cpu'?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const original=process.argv[2]==='source', location={hash:'',search:original?'?namjung20=0':''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks = String.raw`
{
 resize()
 buildCity14()
 bridgeShades()
 assert(railUnder78&&railUnder78.holes.length===2)

 const byId=new Map(paintedRoads52.map(q=>[q.id,q]))
 const ids=Object.keys(plan.paths).map(Number)
 const near=(x,z)=>x> -3540&&x< -2230&&z>530&&z<2020
 const byRoute={189:1391,204:1418,290:1541,360:1637,396:1694,661:2505}
 assert.equal(ids.length,21)
 assert.deepEqual(Object.keys(plan.routes),Object.keys(byRoute))
 const roads=ids.map(id=>{
  const p=plan.paths[id],r=byId.get(id)
  assert.deepEqual(D.roads[id][2],p.before)
  assert.deepEqual(r.a,original?p.before:p.after)
  assert.equal(r.w,original?p.oldWidth:p.w)
  if(!original)assert.deepEqual(r.profile??null,p.profile??null)
  return {id,a:r.a,w:r.w,profile:r.profile,before:p.before,priorWidth:p.oldWidth}
 })
 function shared(a,b){
  const row=byId.get(a).a,path=byId.get(b).a
  return row.some((x,j)=>!(j%2)&&path.some((y,k)=>!(k%2)&&x===y&&row[j+1]===path[k+1]))
 }
 const vehicles=[],walkers=[]
 const contacts=[]
 for(const r of roads)for(const t of paintedRoads52){
  if(r.id===t.id)continue
  if(t.u<min(...r.a.filter((_,j)=>!(j%2)))-12||t.x>max(...r.a.filter((_,j)=>!(j%2)))+12)continue
  if(t.v<min(...r.a.filter((_,j)=>j%2))-12||t.z>max(...r.a.filter((_,j)=>j%2))+12)continue
  contacts.push([r.id,t.id,t.a])
 }
 if(!original){
  for(const [key,...others]of [
   [2547,2548],[2505,1694,2506],[1694,1418,1987,1414,1411,1815,1412,1426,1708],
   [1418,1987,1412,1902],[1533,1421,1412,1985],[1637,1385,1574,1434,1795,2245],
   [1634,1541,2003,2265,1710],[1520,2266,2119]
  ])for(const i of others)assert(shared(key,i),'lost junction R'+key+':R'+i)
  for(const [key,rid]of Object.entries(byRoute)){
   const id=+key,r=routes[id],fleet=traffic.filter(t=>t.path.id===id)
   assert.deepEqual(ST.routes[id],plan.routes[id])
   assert(fleet.length&&fleet.every(t=>!t.walk&&!t.bus))
   for(const shift of new Set(fleet.map(t=>t.shift))){
    for(let j=0;j<=ceil(r.len*10);j++){
     const [x,z,a,blocked]=along(r,j/10,shift,true)

     if(!near(x,z)||id===189&&z<578)continue
     assert(!blocked&&!vehicleClips(x,z,a,false,false),'blocked V'+id+' at '+[x,z])
     vehicles.push([x,z,a,id,rid])
    }
   }
  }
  for(const o of outings){
   const {p,at,index}=o
   // Restrict shop walks to the actual 21 corridors, within 15m of a segment.
   if(!near(p.x,p.z)||!roads.some(({a})=>a.some((x,j)=>j%2===0&&j+3<a.length&&
     clipSeg(x,a[j+1],a[j+2],a[j+3],p.x-15,p.x+15,p.z-15,p.z+15))))continue
   for(let j=0;j<=240;j++){
    const t=j/10,t1=t%12,dir=t<12?1:-1
    const progress=clamp(t1/8.7,0,1),stop=smooth(clamp((t1-8.35)/.5,0,1))*smooth(clamp((12-t1)/.43,0,1))
    const [x,z]=at(gyemunWalk17(p,index,(progress-.5)*clamp(p.w*.84,3.4,8.3)*dir),patronOffset13(p,index,t,stop))
    walkers.push([x,z,index])
   }
  }
 }
 const grade=[0,0],stationCount=roads.reduce((total,r)=>{
  const a=r.a
  for(let j=2;j<a.length;j+=2){
   const dx=a[j]-a[j-2],dz=a[j+1]-a[j-1],d=hypot(dx,dz)
   const n=ceil(d)
   for(let k=0;k<=n;k++){
    const t=k/n,x=a[j-2]+dx*t,z=a[j-1]+dz*t
    if(!near(x,z))continue
    const h=r.profile?mix(r.profile[1.5*j-1],r.profile[1.5*j+2],t)*.5:r.w*.5
    const u=dx/d,v=dz/d
    const along=Math.abs(altitude(x+u*.5,z+v*.5)-altitude(x-u*.5,z-v*.5))
    const across=Math.abs(altitude(x-v*h,z+u*h)-altitude(x+v*h,z-u*h))/(2*h)
    assert(Number.isFinite(along+across)&&h>.5,'cross section R'+r.id)
    grade[0]=max(grade[0],along);grade[1]=max(grade[1],across);total++
   }
  }
  return total
 },0)
 if(!original)assert(stationCount>3500&&grade[0]<.125&&grade[1]<.08)
 console.log('Cross sections',stationCount,'max along/across',grade.map(a=>a.toFixed(4)).join('/'))
 const prop=[]
 for(let j=cityTiers.bldEnd;j<ptr;j+=cpuBase14?19:27){
  const tri=[0,9,cpuBase14?14:18].map(k=>[buf[j+k],buf[j+k+2],buf[j+k+1]])
  if(tri.some(q=>near(...q)))prop.push(tri.map(([x,z,y])=>[x,z,y-altitude(x,z)]))
 }
 const walls=D.buildings.flatMap((b,i)=>(!retiredParts.has(i)||i===23389||i===24366)&&near(b[2],b[3])?[[i,b[8].slice(0,b[13]*2)]]:[])
 const parked=F.parking.filter(p=>near(...p)),bays=F.bays.filter(p=>near(...p))
 const signs=panels.filter(t=>near(t.x,t.z)).map(({x,z,dx,dz,w,y,h})=>[-.5,.5].map(f=>{
   const X=x+dx*w*f,Z=z+dz*w*f
   return [X,Z,y-h*.5-altitude(X,Z)]
 }))
 const trees=TREES.filter(p=>near(...p))
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({roads,walls,contacts,vehicles,walkers,prop,trees,parked,bays,signs,seed,grade,stationCount}))
 console.log('Namjung',original?'source':gl?'GPU':'CPU',roads.length,'roads,',vehicles.length,'traffic samples,',walkers.length,'walking samples')
}
`
try {eval(engine.slice(0,end)+checks+'\n})();')}catch(e){console.error(e.stack.slice(0,800));process.exitCode=1}
