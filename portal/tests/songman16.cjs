// Validate Songman and Gunik-ro 14-gil using the rendered scene.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const plan=require('../detail/songman16.json')
const engine=fs.readFileSync(process.env.SONGMAN_MAP||__dirname+'/../dist/maps/iksan.js','utf8')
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
const location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks = String.raw`
{
 resize()
 buildCity14()
 bridgeShades()

 const byId=new Map(paintedRoads52.map(q=>[q.id,q]))
 const ids=Object.keys(plan.paths).map(Number)
 const links={1947: [2056, 1949, 1951, 1952, 2897], 1948: [1949, 1586], 1953: [1949], 2056: [1947, 1496], 1949: [1947, 1948, 1952, 1953, 1937], 1952: [1947, 1949, 1586, 1649], 1586: [1920, 1948, 1952, 1473, 1496, 1649, 1652, 1655, 1937], 1649: [1935, 1952, 1586, 1913], 1937: [1950, 1592, 1949, 1474, 1586, 2017, 1913], 1496: [2056, 1920, 1586, 2607, 1938, 1913], 1920: [1924, 2892, 1496, 1586], 1924: [1920, 1921, 1923], 9001: [1937, 1949]}
 function dist(x,z,r){
   const a=r.a
   let d=Infinity
   for(let i=2;i<a.length;i+=2){
    const u=x-a[i-2],v=z-a[i-1],dx=a[i]-a[i-2],dz=a[i+1]-a[i-1]
    const t=clamp((u*dx+v*dz)/(dx*dx+dz*dz),0,1)
    d=min(d,hypot(u-t*dx,v-t*dz))
   }
   return d
 }


 const roads=[...ids,plan.branch.id].map(id=>{
  const r=byId.get(id),p=plan.paths[id]||{after:plan.branch.a,w:plan.branch.w},a=r.a
  if(id!==plan.branch.id){
  assert.deepEqual(D.roads[id][2],p.before)
  assert.equal(D.roads[id][1],p.oldName)
  }else assert.equal(r.name,plan.branch.name)
  assert.equal(r.w,p.w??p.oldWidth)
  if(p.span)assert.deepEqual(r.profile.filter((_,j)=>j%3===2),p.span)
  assert.deepEqual(a,p.after)
  for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,n=ceil(hypot(dx,dz)*5)
   assert(n>0)
   for(let h=0;h<=n;h++)assert(!hitsLot(x+h*dx/n,z+h*dz/n,p.span?mix(p.span[j/2-1],p.span[j/2],h/n)/2:r.w/2),'lot on R'+id)
  }
  for(const j of links[id]){
   const other=byId.get(j)
   const joins=(a,b)=>a.a.some((x,k)=>!(k%2)&&dist(x,a.a[k+1],b)<.001)
   assert(joins(r,other)||joins(other,r),'junction R'+id+' to R'+j)
  }
  return {id,w:r.w,k:r.k,a,profile:r.profile,before:p.before,priorWidth:p.oldWidth}
 })
 assert(byId.get(2056).trail&&byId.get(2056).k==='footway')
 assert.equal(byId.get(9001).id,plan.branch.id)
 const vehicles=[]
 for(const [id,rid] of [[330,1586],[499,1920],[511,1937],[256,1496],[510,1935],[497,1913],[240,1473],[500,1921]]){
  const path=routes[id],own=byId.get(rid)
  const fleet=traffic.filter(t=>t.path.id===id)
  assert(fleet.length>0&&fleet.every(t=>!t.bus))
  let count=0
  for(const shift of new Set(fleet.map(t=>t.shift))){
   for(let j=0;j<=ceil(path.len*10);j++){
    const [x,z,a,blocked]=along(path,j/10,shift,true)
    if((id===500||!plan.routes[id])&&!roads.some(t=>dist(x,z,t)<8))continue
    count++
    assert(!blocked&&!vehicleClips(x,z,a,false,path.walk),'blocked V'+id+' at '+[x,z])
    if(path.walk)assert(dist(x,z,own)+.30<=own.w/2,'walker left R'+rid)
    else for(const u of [-2.225,2.225])for(const v of [-.915,.915]){
     const d=dist(x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v,own)
     assert(d<=own.w/2,'V'+id+' left R'+rid+' by '+(d-own.w/2)+' at '+[x,z])
    }
    vehicles.push([x,z,a,id,!!path.walk])
   }
  }
  assert(count>0)
 }
 const near=(x,z)=>x>-4310&&x< -3970&&z>2200&&z<2740

 for(const o of outings){
  const {p,at,index}=o
  if(!near(p.x,p.z)||!roads.some(r=>dist(p.x,p.z,r)<9))continue
  for(let j=0;j<=240;j++){
   const t=j/10,t1=t%12,dir=t<12?1:-1
   const progress=clamp(t1/8.7,0,1),stop=smooth(clamp((t1-8.35)/.5,0,1))*smooth(clamp((12-t1)/.43,0,1))
   const [x,z]=at((progress-.5)*clamp(p.w*.84,3.4,8.3)*dir,patronOffset13(p,index,t,stop))
   if(!roads.some(r=>dist(x,z,r)<6))continue
   assert(!hitsLot(x,z,.3),'patron in shop wall '+index)
   vehicles.push([x,z,0,index,true])
  }
 }
 const translations=[],lines=[]
 paintSongman16(new Proxy({translate:(x,z)=>translations.push([x,z])},{get:(q,k)=>q[k]||noop}),(a,w)=>lines.push([a,w]),3)
 assert.equal(translations.length,4)
 for(const [j,id]of [1586,1496,1496,1920].entries())assert(dist(...translations[j],byId.get(id))<.05)
 assert.equal(lines.length,6)
 assert.equal(songmanPark16.length,9)
 assert(songmanPark16.every(p=>F.parking.includes(p)))
 assert(!TREES.some(p=>p[0]===-4184.5&&p[1]===2608.37))
 assert(TREES.some(p=>p[0]===-4187.21&&p[1]===2607.6))
 const prop=[]
 for(let j=cityTiers.bldEnd;j<ptr;j+=cpuBase14?19:27){
  const tri=[0,9,cpuBase14?14:18].map(k=>[buf[j+k],buf[j+k+2]])
  if(tri.some(q=>near(...q)))prop.push(tri)
 }
 // Include B27871 even while its original review hold is being released.
 const walls=D.buildings.flatMap((b,i)=>!retiredParts.has(i)&&(!roadReviewHolds.has(i)||i===27871)&&near(b[2],b[3])?[[i,b[8].slice(0,b[13]*2)]]:[])
 const parked=F.parking.filter(p=>near(...p)&&!songmanPark16.includes(p)),bays=F.bays.filter(p=>near(...p))
 const signs=panels.filter(t=>near(t.x,t.z)).map(({x,z,dx,dz,w})=>[[x-dx*w/2,z-dz*w/2],[x+dx*w/2,z+dz*w/2]])
 const trees=TREES.filter(p=>near(...p))
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({roads,walls,vehicles,parallel:songmanPark16,prop,trees,parked,bays,signs}))
 console.log('Songman',gl?'GPU':'CPU',roads.length,'roads,',vehicles.length,'vehicle and walker samples')
}
`
try {eval(engine.slice(0,end)+checks+'\n})();')}catch(e){console.error(e.stack.slice(0,800));process.exitCode=1}
