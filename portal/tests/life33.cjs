#!/usr/bin/env node
// node tests/life33.cjs dist/maps/iksan.js [--cpu]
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
 assert.equal(waiting33.length,3)
 assert.equal(parkPaths.filter(p=>p.n==='중앙체육공원').length,1)
 assert.ok(walkers.length>300)
 const cases=[...new Set([...Array.from({length:11},(_,i)=>street33(i)),...day33.map(t=>t[0]),'kid','aero','seated','dog','team'])]
 let peak=0
 function distanceTo(a,b){return Math.hypot(...a.map((v,i)=>v-b[i]))}
 function points(tag){
  assert(ptr>0&&ptr%27===0&&ptr<=buf.length,tag)
  assert(buf.subarray(0,ptr).every(Number.isFinite),tag+' finite')
  for(let i=0;i<ptr;i+=9)assert(palettes[Math.floor(buf[i+6])],tag+' paint')
 }
 eye={x:-57,z:1379,y:altitude(-57,1379)+1.55,a:0,e:.1,zoom:1,agl:1.55}
 prepareCamera()
 for(const [id,kind] of cases.entries()){
  const speed=kind==='run'?2.86:kind==='bike'?3.68:1.22
  const size=height33(id,kind)
  const run=kind==='run'||kind==='team'
  let previous
  for(let j=0;j<=240;j++){
   const t=j/60,d=speed*t,pose=pose33(d,t,size,kind,id,run)
   const {arms,legs,crank}=pose
   assert.equal(arms.length,2);assert.equal(legs.length,2)
   for(const leg of legs){
    const foot=leg.foot
    assert(foot[1]>.078)
    if(previous)assert(distanceTo(previous.legs[leg.side<0?0:1].foot,foot)<.147,kind+' ankle jump')
    if(kind==='bike'){
     assert(Math.abs((foot[0]-.102)-.172*leg.side*cos(crank))<1e-7)
     assert(Math.abs((foot[1]-.394)-.172*leg.side*sin(crank))<1e-7)
    }
   }
   if(kind==='family'||kind==='bike')for(const {hand,side}of arms)
    assert.deepEqual(hand,kind==='bike'?[.714,1.097,side*.24]:[.477,1.044,side*.184])
   if(kind==='phone')assert(pose.look>.47&&distanceTo(arms[0].hand,arms[1].hand)<.147)
   previous=pose
   if(j%60!==0)continue
   simTime=t
   function render(){
    ptr=0;shadows33.length=0
    const hand=person(-57,1374,.021,d,cream,size,run,0,kind,id)
    if(kind==='dog')dogAt(-56,1374.4,0,t*7,0,hand)
    peak=max(peak,ptr/27)
    points(kind)
    shadeGround33()
    assert(shadowBase33<ptr&&buf[shadowBase33+8]===333)
    return buf.slice(0,ptr)
   }
   const v=render()
   assert.deepEqual(v,render(),'paused '+kind)
  }
 }
 for(const run of [true,false]){
  const stride=stride33('casual',run)
  let x
  for(let i=0;i<=(run?36:60);i++){
   const k=i/100,q=foot33(k,stride,run,0),f=k*stride+q[0]
   if(!i)x=f
   assert(abs(f-x)<.000001,'no foot sliding in support')
  }
 }
 assert(peak<4600,'per-person budget '+peak)
 assert.equal(visitLife33('constructor'),false)
 const positions={}
 for(const key of ['aero','bike','family','walk','phone','dress']){
  simTime=0;location.hash='#life-'+key;openingView()
  assert.equal(eye.life33,key)
  assert.equal(mode,'walk')
  const original=eye.a
  look(.23,.31);tick(0)
  assert.notEqual(original,eye.a)
  const initial=[eye.x,eye.y,eye.z]
  for(let j=0;j<90;j++){
   simTime=j*.25
   lifeCamera33(.25);prepareCamera()
   assert(eye.y-altitude(eye.x,eye.z)>1)
   assert([eye.a,eye.e,eye.x,eye.y,eye.z].every(Number.isFinite))
  }
  if(key!=='aero')assert(distanceTo(initial,[eye.x,eye.y,eye.z])>.5)
  simTime=.5;lifeCamera33(0);prepareCamera();ptr=0;shadows33.length=0
  lawn33();shadeGround33()
  points(key)
  positions[key]=ptr/27
  exitMode()
 }
 assert(!eye)
 console.log(JSON.stringify({cpu,cases,walkers:walkers.length,waiting:waiting33.length,peak,positions}))
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
