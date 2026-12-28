#!/usr/bin/env node
// node tests/crowd34.cjs dist/maps/iksan.js [--cpu]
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
 buf=new Float32Array(27*62000);ptr=0;bindRides25();bindTerrain22()
 const paths=paths34(),moods=new Set(),poses=new Set()
 let shown=0,night=0,mw=0,minStop=1e5
 for(const row of paths){
  const count=1+Number(row.pair)
  if(hashUnit(row.id+717)<=(row.priority===2?1:row.priority?.81:.38))shown+=count
  if(hashUnit(row.id+717)<=.14)night+=count
  if(row.road===1)mw+=count
  for(let i=0;i<=ceil(row.len*3);i++){
   const s=min(row.len,i/3),x=row.x+s*row.dx,z=row.z+s*row.dz
   assert(!hitsLot(x,z,.51)&&laneDistance34(x,z)>.60&&!nearWait34(x,z,.87))
  }
  for(let i=0;i<=35;i++){
   const p=kerbPose34(row,i*.77)
   assert.ok(Number.isFinite(p.a+p.distance+p.x+p.z+p.size)&&p.rest>=0&&p.rest<=1)
   if(row.pair){
    const q=kerbPose34(row,i*.77,1)
    assert.ok(hypot(q.x-p.x,q.z-p.z)>1.1)
   }
  }
 }
 assert(shown>2000&&night<shown*.3&&mw>500)
 location.hash='#car-crowd';openingView();tick(0);prepareCamera()
 const t=focusCar
 assert.ok(t===rockCar34&&eye.street34)
 const center=eye.street34
 const call=person
 let frames=0,peak=0
 const check=(x,z,a,d,c,h,j,stop,kind,id,...args)=>{
  const ret=call(x,z,a,d,c,h,j,stop,kind,id,...args)
  const f=attention34.get(kind+'/'+id)
  if(f&&simTime-f.start>f.lead)moods.add(f.mood)
  return ret
 }
 person=check
 for(let i=0;i<90;i++){
  tick(.05);prepareCamera();ptr=0
  if(i%3===0){
   crowds34();queuePeople34();errands()
   assert(ptr<buf.length&&buf.subarray(0,ptr).every(Number.isFinite))
   peak=max(peak,ptr)
  }
  if(eye.street34){
   const [u,v]=project(center.x,altitude(center.x,center.z)+1.38,center.z)
   assert(Math.abs(u-width/2)<3&&v>0&&v<heightPx)
   frames++
  }
 }
 person=call
 assert(!eye.street34&&frames>42&&frames<88)
 assert(moods.has('clap')&&moods.has('photo'))
 exitMode();boardCar34('drive')
 const x=t.x,z=t.z,a=t.a,y=t.y
 attention34.clear()
 assert(!interest34(x,y,z,a,'casual',15,0)&&!attention34.size)
 t.actual=11
 const seen={}
 for(let n=1;n<50;n++){
  const id=200000+n
  const value=dt=>interest34(x+5*cos(a),y,z+5*sin(a),a+1.7,'casual',id,dt)
  assert(!value(0))
  const r=value(.8)
  if(!r)continue
  const name=r.mood
  seen[name]=(seen[name]||0)+1
  const p=pose33(0,.8,1,'casual',id,false,1)
  notice34(p,r,id)
  if(name==='photo')assert(p.arms.every(arm=>arm.hand[1]>p.spine[1]))
  if(name==='clap'){
   const gaps=[]
   for(let j=0;j<65;j++){
    const k=pose33(0,.8,1,'casual',id,false,1)
    notice34(k,{...r,amount:1,dt:.6+j/60},id)
    gaps.push(abs(k.arms[1].hand[2]-k.arms[0].hand[2]))
   }
   assert(min(...gaps)<.081&&max(...gaps)>.42)
  }
  assert.equal(value(4.1),undefined)
  assert.equal(value(8),undefined)
  assert.ok(Math.abs(r.twist)<=1.15&&Math.abs(r.gaze)<=1.15)
 }
 assert.equal(Object.keys(seen).length,4)
 assert(Object.values(seen).reduce((s,c)=>s+c,0)<48)
 for(const k of ['aero','skate','team','family','bike']){
  assert(!interest34(x,y,z,a,k,5,10))
 }
 attention34.clear()
 assert(!interest34(x,y-6,z,a,'suit',2,2)&&!attention34.size)
 console.log({cpu,paths:paths.length,shown,night,mw,frames,peak,moods:[...moods],seen})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
