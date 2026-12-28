#!/usr/bin/env node
// node tests/east37.cjs dist/maps/iksan.js [--cpu]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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
function verify(){
 const sites=[
  [20909,2,"마동 236-19","마동 236-19","왼쪽",10,1641,[],429,null,2,[2]],
  [20910,3,"마동 236-20","마동 236-20","왼쪽",7,1641,[],429,null,3,[3]],
  [20906,3,"마동 236-16","마동 236-16","왼쪽",11,1641,[],429,null,3,[3]],
  [20905,3,"마동 236-15","마동 236-15","왼쪽",13,1641,[],429,null,3,[3]],
  [20899,3,"마동 236-7","마동 236-7","왼쪽",15,1641,[],429,null,3,[3]],
  [20898,3,"마동 236-6","중앙로13길 5","왼쪽",6,1641,[4567,6731],429,4567,3,[3]],
  [20897,3,"마동 236-5","중앙로13길 3","왼쪽",3,1641,[6175],429,6175,3,[3,2]],
  [20934,3,"마동 252-1","마동 252-1","오른쪽",0,1784,[],430,null,3,[3,2]],
  [20932,5,"마동 251","마동 251","오른쪽",8,1641,[],429,null,5,[5]],
  [20931,2,"마동 250-4","중앙로13길 6-1","오른쪽",5,1641,[6590],429,null,2,[2]],
  [21347,3,"마동 352-4","마동 352-4","오른쪽",132,1608,[],199,null,3,[3,0]],
  [21373,3,"마동 355-1","서동로 121-8","왼쪽",133,1608,[4333],199,4333,3,[3,4]],
  [21359,2,"마동 354-3","마동 354-3","왼쪽",184,1588,[],203,null,2,[2,3,4]],
  [21349,4,"마동 352-6","마동 352-6","오른쪽",135,1608,[7763],199,7763,4,[4]],
  [21414,5,"마동 361-3","마동 361-3","오른쪽",10,1561,[],435,null,5,[5,1]],
  [21420,2,"마동 361-7","마동 361-7","오른쪽",12,1561,[],435,null,2,[2]]
 ]
 const geo={},painted=new Set(),rows=[]
 for(const [i,j,lot,addr,side,step,road,stores,key,expected,original,edges] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [idx,r]=sourceRuns[key][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(original))
  assert.deepEqual((F.shops[i]||[]).map(t=>t[2]).sort(),stores)
  const model=shopModel25.get(i)
  assert(model.walls.has(j));assert.deepEqual([...model.walls],edges)
  for(let h of model.walls)painted.add(i+'-'+h)
  const draw=model.draw
  model.draw=(...args)=>{
   const first=ptr
   draw(...args)
   const stride=cpu?19:27
   assert.equal((ptr-first)%stride,0)
   assert(ptr-first>stride*18&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride
   for(let p=first;p<ptr;p+=stride){
    for(let q of cpu?[0,9,14]:[0,9,18])rows.push([i,road,buf[p+q],buf[p+q+2],buf[p+q+1]])
   }
  }
 }
 assert.equal(painted.size,23);for(let spot of ['20909-2','21347-0','21414-1'])assert(painted.has(spot))
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 const roads=new Map(paintedRoads52.map(r=>[r.id,r]))
 const gap=(id,x,z)=>{
  const road=roads.get(id)
  let best=Infinity
  for(let i=2;i<road.a.length;i+=2){
   const u=road.a[i-2],v=road.a[i-1],dx=road.a[i]-u,dz=road.a[i+1]-v
   const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1)
   best=min(best,hypot(x-u-t*dx,z-v-t*dz))
  }
  return best-road.w*.5
 }
 const clear={}
 for(const [i,id,x,z] of rows)clear[i]=min(clear[i]??Infinity,gap(id,x,z))
 for(const [i,id,x,z] of rows){
  for(let k of [1588,1640,1605,1606,1608,1641,1784,1561,1791,2028])clear[i]=min(clear[i],gap(k,x,z))
 }
 const total=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(total<5500)
 console.log({cpu,geo,frontages:painted.size,clear,total})
 for(const [i,j,lot,addr,side,step,road,stores,code,expected] of sites){
  assert(geo[i]>18)
  const group=panels.filter(p=>p.index===i)
  if(expected){
   const sign=group.filter(p=>p.idStore===expected)
   assert.equal(sign.length,1)
   if(i!==21349)assert(sign[0].siteText.length>=2)
  }
  if(i===20909)assert(group.some(p=>p.siteText==='정보시스템'))
  if(i===21347)assert(group.some(p=>p.siteText==='서우축산물유통'))
  if(i===21414)assert(group.some(p=>p.siteText==='8-6'))
  assert(!group.some(p=>p.idStore&&p.idStore!==expected))
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,j)
  for(const p of group.filter(p=>p.streetShop27)){
   const e=sectionOf(face,i===21414?1:i===20897?2:i===21359?3:j)
   const dx=p.x-e.x,dz=p.z-e.z
   assert(dx*e.dz-dz*e.dx>.25)
   assert(Math.abs(dx*e.dx+dz*e.dz)+p.w/2<e.l/2)
   assert(p.y+p.h/2<roofs[i])
   // A raised fascia must not swallow the lettering. Cast short rays from
   // a 3 x 3 sample on the sign against its own wall's triangle batch.
   const uv=([,,x,z,y])=>[(x-p.x)*e.dx+(z-p.z)*e.dz,y-p.y,(x-p.x)*e.dz-(z-p.z)*e.dx]
   for(let n=0;n<rows.length;n+=3){
    if(rows[n][0]!==i)continue
    const [ax,ay,az]=uv(rows[n]),[bx,by,bz]=uv(rows[n+1]),[cx,cy,cz]=uv(rows[n+2])
    if(Math.max(az,bz,cz)<-.005||Math.min(az,bz,cz)>.8)continue
    const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
    if(Math.abs(det)<1e-6)continue
    for(let x of [-.4*p.w,0,.4*p.w])for(let y of [-.4*p.h,0,.4*p.h]){
     const u=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/det
     const v=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/det
     if(u<0||v<0||u+v>1)continue
     assert(az+u*(bz-az)+v*(cz-az)<-.005,'sign hidden: '+p.siteText)
    }
   }
  }
  const key=mapRoadStep('road-'+code+'-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  assert(Math.hypot(cam.x-e.x,cam.z-e.z)<.05)
  const v=stand36(i,sourceRuns[code][step][1])
  if(i!==21359&&i!==21349)assert(v&&v.zoom>=.43&&Number.isFinite(v.a+v.e))
  assert(clear[i]>.15,'road gap '+i)
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
