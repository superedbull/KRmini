#!/usr/bin/env node
// node tests/central31.cjs dist/maps/iksan.js [--cpu]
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
  [21123,2,'마동 329-1','중앙로 118','오른쪽',337,1791,[7211,7360,7447],7211],
  [21125,2,'마동 329-3','중앙로 122','오른쪽',340,1791,[4822],4822],
  [21130,2,'마동 329-7','중앙로 124-1','오른쪽',344,1791,[5511],5511],
  [21046,18,'마동 291-2','마동 291-2','왼쪽',354,1790,[],null],
  [21137,2,'마동 330-3','중앙로 130','오른쪽',364,1791,[6142,6563],6563],
  [21139,2,'마동 330-5','중앙로 132','오른쪽',365,1791,[7728],7728],
  [21141,2,'마동 330-7','중앙로 134','오른쪽',366,1791,[5676,7880],5676],
  [21390,3,'마동 358-2','중앙로 165','왼쪽',441,1791,[4627,7166],4627]
 ]
 const geo={},painted=new Set(),rows=[]
 for(const [i,j,lot,addr,side,step,road,stores] of sites){
  assert.equal(D.buildings[i][14],lot)
  const [idx,r]=sourceRuns[419][step]
  assert.equal(idx,i);assert.equal(r.address,addr);assert.equal(r.side,side)
  assert.equal(r.road,road);assert(r.edges.has(i===21046?28:j))
  assert.deepEqual((F.shops[i]||[]).map(t=>t[2]).sort(),stores)
  const model=shopModel25.get(i)
  assert(model.walls.has(j))
  for(let h of model.walls)painted.add(i+'-'+h)
  const draw=model.draw
  model.draw=(...args)=>{
   const first=ptr
   draw(...args)
   const stride=cpu?19:27
   assert.equal((ptr-first)%stride,0)
   assert(ptr-first>stride*36&&ptr<=buf.length)
   assert(buf.subarray(first,ptr).every(Number.isFinite))
   geo[i]=(ptr-first)/stride
   for(let p=first;p<ptr;p+=stride){
    for(let q of cpu?[0,9,14]:[0,9,18])rows.push([i,road,buf[p+q],buf[p+q+2],buf[p+q+1]])
   }
  }
 }
 assert.equal(painted.size,13);assert(painted.has('21046-21'))
 resize();buildCity14()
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
 const total=Object.values(geo).reduce((a,b)=>a+b,0)
 assert(total<5000)
 console.log({cpu,geo,frontages:painted.size,clear,total})
 for(const [i,j,lot,addr,side,step,rd,stores,keyID] of sites){
  assert(geo[i]>36)
  const group=panels.filter(p=>p.index===i)
  assert(group.length>0)
  assert.deepEqual(group.filter(p=>p.idStore!=null).map(p=>p.idStore),keyID?[keyID]:[])
  const b=D.buildings[i],flat=b[8]
  const face=Array.from({length:b[13]},(_,k)=>[flat[k*2],0,flat[k*2+1]])
  const e=sectionOf(face,j)
  for(const p of group){
   assert(p.siteText&&Number.isFinite(p.x+p.y+p.z)&&p.w>0&&p.h>0)
   const e=sectionOf(face,p.siteText==="익산학생"?19:j)
   const u=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz
   const depth=(p.x-e.x)*e.dz-(p.z-e.z)*e.dx
   const along=p.dx*e.dx+p.dz*e.dz
   assert(Math.abs(u)+p.w/2<=e.l/2+.005,'board span '+i+' '+p.siteText)
   assert(Math.abs(along-1)<1e-6&&depth>0)
   assert(p.y+p.h/2<roofs[i]&&p.y-p.h/2>altitude(p.x,p.z))
   // Test actual opaque geometry in front of the lettering. A normalStrip
   // extends by the sum of its offset and thickness, not the offset alone.
   let front=-Infinity
   for(let k=0;k<rows.length;k+=3){
    if(rows[k][0]!==i)continue
    const t=rows.slice(k,k+3).map(([,,x,z,y])=>[
     (x-p.x)*e.dx+(z-p.z)*e.dz,y-p.y,(x-e.x)*e.dz-(z-e.z)*e.dx])
    const ds=t.map(q=>q[2]),xs=t.map(q=>q[0]),ys=t.map(q=>q[1])
    if(max(...ds)-min(...ds)>.002||min(...xs)>0||max(...xs)<0||min(...ys)>0||max(...ys)<0)continue
    front=max(front,...ds)
   }
   assert(Number.isFinite(front)&&depth>front+.008,'blocked text '+p.siteText+' '+depth+' / '+front)
   drawBoard(p,{getContext:()=>ctx,width:512})
  }
  const key=mapRoadStep('road-419-'+step,sourceRuns,frontageRuns)
  assert(changeTrip(key));assert(Number.isFinite(cam.x+cam.z+cam.e))
  if(i===21130||i===21390)assert(Math.abs(cam.e-.94)<.001)
  assert(Math.hypot(cam.x-e.x,cam.z-e.z)<.05)
  assert(clear[i]>5,'road gap '+i)
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
