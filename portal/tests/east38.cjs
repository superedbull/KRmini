#!/usr/bin/env node
// node tests/east38.cjs dist/maps/iksan.js [--cpu]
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
  [15839,0,"주현동 229-6","주현동 229-6","오른쪽",112,1645,[],202,null,0,[0,3]],
  [15818,3,"주현동 228-26","주현동 228-26","왼쪽",0,1970,[],201,null,3,[3]],
  [16035,2,"주현동 246-1","주현동 246-1","오른쪽",1,1970,[],201,null,2,[2]],
  [16010,2,"주현동 242-9","서동로5길 1","왼쪽",8,1640,[8357],203,null,2,[2,3]],
  [16011,5,"주현동 242-10","서동로5길 3","왼쪽",21,1640,[6854],203,null,5,[5]],
  [16037,2,"주현동 246-2","주현동 246-2","오른쪽",19,1640,[6338],203,null,2,[2]],
  [16036,2,"주현동 246-2","주현동 246-2","오른쪽",18,1640,[],203,null,2,[2]],
  [16038,3,"주현동 246-3","주현동 246-3","오른쪽",28,1640,[4759,5265,5382,8247],203,null,3,[3]],
  [16039,2,"주현동 246-3","주현동 246-3","오른쪽",27,1640,[],203,null,2,[2]],
  [16023,0,"주현동 244-10","서동로5길 9","왼쪽",51,1640,[5373,5496,6181,7325],203,null,0,[0]],
  [16043,2,"주현동 246-6","주현동 246-6","오른쪽",48,1640,[6195,6576],203,null,2,[2]],
  [16042,2,"주현동 246-6","주현동 246-6","오른쪽",49,1640,[],203,null,2,[2]],
  [16044,2,"주현동 246-7","주현동 246-7","오른쪽",56,1640,[6743,7981],203,null,2,[2]],
  [19810,7,"동산동 1037-4","서동로8길 15","왼쪽",23,1639,[4528],206,4528,7,[7]],
  [19813,4,"동산동 1037-6","서동로8길 15-1","왼쪽",28,1639,[5236],206,5236,4,[4,0]],
  [19815,2,"동산동 1037-8","동산동 1037-8","왼쪽",31,1639,[],206,null,2,[2]],
  [19821,2,"동산동 1038-2","동산동 1038-2","오른쪽",24,1639,[],206,null,2,[2]],
  [19823,1,"동산동 1038-4","동산동 1038-4","오른쪽",27,1639,[],206,null,1,[1]],
  [19825,1,"동산동 1038-6","동산동 1038-6","오른쪽",30,1639,[],206,null,1,[1]],
  [19827,1,"동산동 1038-8","동산동 1038-8","오른쪽",32,1639,[],206,null,1,[1]]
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
 assert.equal(painted.size,23);for(let spot of ['19813-4','16023-0','15839-0'])assert(painted.has(spot))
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
  for(let k of [1495,1970,1645,1640,1619,1628,1601,1639,1642,1607])clear[i]=min(clear[i],gap(k,x,z))
 }
 const total=Object.values(geo).reduce((a,b)=>a+b,0)

 console.log({cpu,geo,frontages:painted.size,clear,total})
 assert(total<5600)
 for(const [i,j,lot,addr,side,step,road,stores,code,expected] of sites){
  assert(geo[i]>18)
  const group=panels.filter(p=>p.index===i)
  if(expected){
   const sign=group.filter(p=>p.idStore===expected)
   assert.equal(sign.length,1)
   assert(sign[0].siteText.length>=2)
  }
  if(i===19813)assert(group.some(p=>p.siteText==='(유) 이공전기통신공사'))
  if(i===16023)assert(group.some(p=>p.siteText==='수성농자재'))
  if(i===15839)assert.equal(group.filter(p=>p.siteText==='KCC 페인트').length,2)
  if(i===16038||i===16044)assert(group.filter(p=>p.idStore).every(p=>stores.includes(p.idStore)))
  else assert(!group.some(p=>p.idStore&&p.idStore!==expected))
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,j)
  for(const p of group.filter(p=>p.streetShop27)){
   const e=sectionOf(face,i===15839&&p.siteText==='KCC'?3:j)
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
  assert(clear[i]>.5,'road gap '+i)
  const v=stand36(i,sourceRuns[code][step][1])
  if([15818,16035,16036,16038,16042,16043,19810,19825].includes(i))continue;assert(v&&v.zoom>=.43&&Number.isFinite(v.a+v.e))

 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
