#!/usr/bin/env node
// node tests/city34.cjs dist/maps/iksan.js [--cpu]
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
    get childElementCount(){return this.children.length},dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!cpu?{}:null,
    remove:noop,after:noop,children:[],append(n){this.children.push(n)},blur:noop,replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const history={replaceState(o,s,v){location.hash=v.startsWith("#")?v:""}},location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
function verify(){
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 buf=new Float32Array(27*3000);ptr=0
 const path=parkPaths.find(p=>p.n==='산책로'&&hypot(p.cx+905,p.cz+210)<1)
 assert.equal(path.walkers.length,9)
 const trees=TREES.filter(([x,z])=>hypot(x+905,z+210)<90)
 const min34={tree:90,pair:90,seat:90,edge:90}
 const near=[seat34(22),seat34(66)]
 let speed=0,prev,angles=0,waist=0
 const seconds=190,hz=30
 const run=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 for(let i=0;i<=hz*seconds;i++){
  const t=i/hz
  const pack=path.walkers.map(w=>skate34(w.j,t))
  for(const [j,p] of pack.entries()){
   const {x,z,a,size,distance}=p
   for(const [u,v]of trees)min34.tree=min(min34.tree,hypot(x-u,z-v))
   for(const q of near)min34.seat=min(min34.seat,run(q,p))
   for(let k=0;k<j;k++)min34.pair=min(min34.pair,run(p,pack[k]))
   if(prev){
    speed=max(speed,hz*run(p,prev[j]))
    const da=p.a-prev[j].a
    angles=max(angles,abs(Math.atan2(sin(da),cos(da))))
   }
   const pose=pose33(distance,t,size,'skate',j)
   assert(min(...pose.legs.map(l=>l.foot[1]))<=.17601)
   for(const {foot,knee,origin} of pose.legs){
    const X=x+size*(foot[0]*cos(a)-foot[2]*sin(a)),Z=z+size*(foot[0]*sin(a)+foot[2]*cos(a))
    const u=(X+905-.105*(Z+210))/1.011025,v=(Z+210+.105*(X+905))/1.011025
    min34.edge=min(min34.edge,2.45-abs(hypot(u,max(0,abs(v)-53))-19.4)*hypot(1,.105))
    waist=max(waist,hypot(...foot.map((v,i)=>v-origin[i])))
    assert(knee.every(Number.isFinite))
   }
  }
  prev=pack
 }
 console.log({cpu,seconds,hz,min34,speed,angles,waist})
 assert(speed<5.8&&angles<.012&&waist<.9)
 assert(min34.tree>1.65&&min34.seat>2.7&&min34.pair>1.35&&min34.edge>.75)
 for(const b of near)for(const [x,z]of trees)assert(hypot(b.x-x,b.z-z)>4)
 const count={}
 for(const o of outings){
  const {kind}=outing34(o,2)
  count[kind]=(count[kind]||0)+1
  const {T,period,pace,length,r}=o.trip34
  assert(pace>=.98&&pace<=1.66&&length>0)
  for(const s of [0,T,period,period+T,2*period]){
   const p=outing34(o,s-o.phase-1e-6),q=outing34(o,s-o.phase+1e-6)
   assert(run(p,q)<.0001,o.index+' gap')
   assert(abs(p.distance-q.distance)<.0001)
   assert(cos(p.a-q.a)>.999999)
  }
 }
 console.log({outings:outings.length,count})
 assert(count.shop>100&&count.coffee>50)
 const render=person,seen=new Set(),visits=[]
 minutes=800
 for(const key of Object.keys(places34)){
  simTime=0;location.hash='#life-'+key;openingView()
  assert.equal(eye.life33,key)
  const paintLife=key==='skate'?()=>path.walkers.forEach(stroll):key==='bench'?neighbours34:errands
  try{
   for(let i=0;i<=360;i++){
    simTime=i*.25;lifeCamera33(.25);prepareCamera()
    assert(eye.y>altitude(eye.x,eye.z)+.89)
    visits.length=0
    person=(x,z,a,d,col,size,run,stop,kind,id,...rest)=>{
     const expected=key==='skate'?1:key==='bench'?40:key==='shop'?2810:2770
     if(id!==expected||kind!==(key==='bench'?'chat':key))return
     visits.push(id)
     if(i%35!==0)return
     ptr=0;shadows33.length=0
     render(x,z,a,d,col,size,run,stop,kind,id,...rest)
     assert(ptr>0&&ptr%27===0&&ptr/27<4800)
     assert(buf.subarray(0,ptr).every(Number.isFinite))
     for(let k=0;k<ptr;k+=9)assert(palettes[floor(buf[k+6])])
     seen.add(kind)
    }
    paintLife()
    assert.equal(visits.length,1,key+' lost at '+simTime)
   }
  }finally{person=render}
  exitMode()
 }
 assert.equal(seen.size,4)
 console.log('PASS',seen)
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
