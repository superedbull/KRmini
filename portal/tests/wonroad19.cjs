// Validate Sindong using the rendered scene.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const plan=require('../detail/wonroad19.json')
const engine=fs.readFileSync(process.env.WONROAD19_MAP||__dirname+'/../dist/maps/iksan.js','utf8')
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
const original=process.argv[2]==='source', location={hash:'',search:original?'?wonroad19=0':''}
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

 const near=(x,z)=>x> -3255&&x< -3010&&z> -1110&&z< -575
 const group=sinPaint74.filter(r=>r.id===2658)
 assert.equal(group.length,3)
 const [r,main,north]=group
 assert.deepEqual(D.roads[2658][2].slice(0,16),plan.before)
 assert.deepEqual(r.a,original?plan.before:plan.after)
 assert.deepEqual(r.profile??null,original?null:plan.profile)
 assert.deepEqual(main.a,sinGate74.main)
 assert.deepEqual(north.a,D.roads[2658][2].slice(28))
 assert.deepEqual(r.a.slice(-2),main.a.slice(0,2))
 assert.deepEqual(main.a.slice(-2),north.a.slice(0,2))
 assert.deepEqual(ST.routes[720][4],plan.car)
 const roads=[{id:2658,a:r.a,w:r.w,profile:r.profile,before:plan.before,priorWidth:5.68}]
 const vehicles=[],walkers=[]
 if(!original){
  for(const id of [720,721]){
   const r=routes[id],rid=2658,fleet=traffic.filter(t=>t.path.id===id)
   assert.equal(fleet.length,id===720?2:1)
   if(id===720){
    const [u,v]=fleet
    assert.equal(u.speed,v.speed)
    assert.equal(u.sign,-v.sign)
    const initial=simTime
    let gap=Infinity,waiting=[0,0]
    for(let h=0;h<2*r.len;h+=.025){
     simTime=h/u.speed
     placeCar(u);placeCar(v)
     const a=u.a,b=v.a,x=u.x-v.x,z=u.z-v.z
     const c=abs(cos(a-b)),s=abs(sin(a-b))
     function separation(t){
      return max(abs(x*cos(t)+z*sin(t))-2.225*(1+c)-.915*s,
                 abs(z*cos(t)-x*sin(t))-.915*(1+c)-2.225*s)
     }
     assert(!u.blocked&&!v.blocked)
     gap=min(gap,max(separation(a),separation(b)))
     if(u.s===r.len||u.s===0)waiting[0]++
     if(v.s===r.len||v.s===0)waiting[1]++
    }
    simTime=initial
    console.log('V720 cycle',waiting,gap)
    assert(gap>.05&&waiting.every(q=>q>10000))
   }
   assert(fleet.length&&fleet.every(t=>!t.walk&&!t.bus))
   for(const shift of new Set(fleet.map(t=>t.shift))){
    for(let j=0;j<=ceil(r.len*10);j++){
     const [x,z,a,blocked]=along(r,j/10,shift,true)

     if(!near(x,z))continue
     assert(!blocked&&!vehicleClips(x,z,a,false,false),'blocked V'+id+' at '+[x,z])
     vehicles.push([x,z,a,id,rid])
    }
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
 if(!original)assert(stationCount>400&&grade[0]<.1&&grade[1]<.07)
 console.log('Cross sections',stationCount,'max along/across',grade.map(a=>a.toFixed(4)).join('/'))
 const prop=[]
 for(let j=cityTiers.bldEnd;j<ptr;j+=cpuBase14?19:27){
  const tri=[0,9,cpuBase14?14:18].map(k=>[buf[j+k],buf[j+k+2],buf[j+k+1]])
  if(tri.some(q=>near(...q)))prop.push(tri.map(([x,z,y])=>[x,z,y-altitude(x,z)]))
 }
 const walls=D.buildings.flatMap((b,i)=>!retiredParts.has(i)&&near(b[2],b[3])?[[i,b[8].slice(0,b[13]*2)]]:[])
 const parked=F.parking.filter(p=>near(...p)),bays=F.bays.filter(p=>near(...p))
 const signs=panels.filter(t=>near(t.x,t.z)).map(({x,z,dx,dz,w,y,h})=>[-.5,.5].map(f=>{
   const X=x+dx*w*f,Z=z+dz*w*f
   return [X,Z,y-h*.5-altitude(X,Z)]
 }))
 const trees=TREES.filter(p=>near(...p))
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({roads,walls,through:main.a,vehicles,walkers,prop,trees,parked,bays,signs,seed,grade,stationCount}))
 console.log('Wonroad',original?'source':gl?'GPU':'CPU',roads.length,'roads,',vehicles.length,'traffic samples,',walkers.length,'walking samples')
}
`
try {eval(engine.slice(0,end)+checks+'\n})();')}catch(e){console.error(e.stack.slice(0,800));process.exitCode=1}
