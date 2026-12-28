#!/usr/bin/env node
// node tests/prom33.cjs dist/maps/iksan.js [--cpu]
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
 // Capture actual promenade, walking and wheel positions. The extent tests
 // below are horizontal clearances of sampled centres, not full mesh contacts.
 const sec=300,hz=20
 resize();buildCity14()
 const local=a=>{const e=extents(a);return e.x< -3&&e.z<1390&&e.u> -104&&e.v>1340}
 const lakes=D.areas.filter(([kind,,a])=>kind==='water'&&local(a)).map(r=>r[2])
 assert(lakes.length>0)
 const decorative=accentWalks[1][0]
 assert(local(decorative))
 const nearPark=(x,z)=>x>=-105&&x<=-2&&z>=1340&&z<=1390
 const trees=TREES.filter(([x,z])=>nearPark(x,z))
 const nearby=walkers.filter(({path:p})=>p.bx0< -3&&p.bx1> -104&&p.bz0<1390&&p.bz1>1340)
 assert(trees.length&&nearby.length)
 function dry(x,z,a){
  let d=Infinity
  for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
   const dx=a[i]-a[j],dz=a[i+1]-a[j+1],X=x-a[j],Z=z-a[j+1]
   const t=clamp((X*dx+Z*dz)/(dx*dx+dz*dz||1),0,1)
   d=min(d,(X-t*dx)**2+(Z-t*dz)**2)
  }
  return (withinRing(a,x,z)?-1:1)*sqrt(d)
 }
 function wheels(fn){
  const points=[],g=new Proxy({wheel:(u,v,h,r)=>points.push([u,v,r])},{get:(o,k)=>o[k]||noop})
  if(fn===cycle33)fn(g,{crank:0},0,0)
  else fn(g,0,0)
  return points
 }
 const bike=wheels(cycle33),buggy=wheels(buggy33)
 assert.equal(bike.length,2);assert.equal(buggy.length,4)
 const minimum={},where={},visitors=[],aerobics=[],old=[]
 function record(k,d,x,z){
  if(!Number.isFinite(d))throw Error('invalid '+k)
  if(!(k in minimum)||d<minimum[k]){
   minimum[k]=d
   where[k]=[simTime,x,z].map(t=>+t.toFixed(3))
  }
 }
 function visitor(x,z,a,s,col,size,run,rest,kind,id){
  if(kind==='aero'){aerobics.push([x,z]);return}
  visitors.push([kind,x,z,id])
  if(kind!=='family'&&kind!=='bike')return
  const c=cos(a)*size,d=sin(a)*size
  for(const [u,v,r]of kind==='bike'?bike:buggy){
   const X=x+c*u-d*v,Z=z+d*u+c*v
   visitors.push([kind==='bike'?'wheel':'buggy',X,Z,id])
   record('maxWheelGroundDelta',-abs(altitude(X,Z)-altitude(x,z)),X,Z)
  }
 }
 centerX=-53;centerZ=1360;minutes=840
 const keep=[person,showObject,dogAt]
 try{
  showObject=()=>true
  dogAt=(x,z)=>{if(nearPark(x,z))old.push([x,z])}
  for(let n=0;n<=hz*sec;n++){
   simTime=n/hz
   visitors.length=old.length=aerobics.length=0
   person=visitor
   lawn33()
   assert.equal(aerobics.length,9)
   assert.equal(visitors.length,day33.length+7)
   if(n===0){
    for(let q=0;q<aerobics.length;q++){
     const [x,z]=aerobics[q]
     for(const [X,Z]of trees)record('exerciseTree',hypot(X-x,Z-z),x,z)
     for(const [X,Z]of aerobics.slice(0,q))record('exercisePair',hypot(X-x,Z-z),x,z)
    }
   }
   person=(x,z)=>{if(nearPark(x,z))old.push([x,z])}
   for(const w of nearby)stroll(w)
   for(let i=0;i<visitors.length;i++){
    const [k,x,z,id]=visitors[i]
    for(const lake of lakes)record('water',dry(x,z,lake),x,z)
    record('decorative',dry(x,z,decorative),x,z)
    for(const [X,Z]of trees)record('trunk',hypot(X-x,Z-z),x,z)
    for(const [X,Z]of old)record('park',hypot(X-x,Z-z),x,z)
    for(const [X,Z]of aerobics)record('exercise',hypot(X-x,Z-z),x,z)
    for(let j=0;j<i;j++){
     const [p,X,Z,pid]=visitors[j]
     if(pid===id)continue
     const d=hypot(X-x,Z-z)
     if(k==='kid'&&(p==='family'||p==='buggy')||p==='kid'&&(k==='family'||k==='buggy'))
      record(k==='family'||p==='family'?'parentChild':'strollerChild',d,x,z)
     else record('other',d,x,z)
     if(k==='run'||p==='run'){
      const m=k==='run'?p:k
      if(m==='buggy'||m==='bike'||m==='family'||m==='kid')record('runner_'+m,d,x,z)
     }
    }
   }
  }
 }finally{[person,showObject,dogAt]=keep}
 // Report the vertical terrain difference at the wheel, independent
 // of any suspension or wheel pitch correction in the drawing routine.
 minimum.maxWheelGroundDelta*=-1
 console.log({cpu,sec,hz,frames:sec*hz+1,points:visitors.length,nearby:nearby.length,
  metres:Object.fromEntries(Object.entries(minimum).map(([k,v])=>[k,+v.toFixed(4)]))})
 if(process.argv.includes('--details'))console.log(where)
 // Individual samples of the wheel axles and the child are included.
 for(const [k,v]of Object.entries({water:.65,decorative:1,trunk:.9,park:1,exercise:5,
   parentChild:.52,strollerChild:.35,exerciseTree:1,exercisePair:1.6,other:.45,runner_bike:.72,runner_family:1.1,
   runner_kid:1.4,runner_buggy:.47}))
  assert(minimum[k]>=v,k+' '+minimum[k]+' < '+v+' at '+where[k])
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
