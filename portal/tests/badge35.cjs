#!/usr/bin/env node
// node tests/badge35.cjs dist/maps/iksan.js [--cpu]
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
const events={}, window={...element(),addEventListener:(n,f)=>(events[n]??=[]).push(f),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
const pads=["KeyA","KeyD","KeyS","KeyW"].map(key=>({...element(),dataset:{key},setPointerCapture:noop}))
document.querySelectorAll=sel=>sel==="[data-key]"?pads:[]
function verify(){
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 buf=new Float32Array(27*62000);ptr=0;bindRides25();bindTerrain22()
 for(const n of ['guide','hops','busDialog25','cockpit34','pads34'])$(n).hidden=true
 // A map user may see the same shell on the player, ordinary traffic
 // or a parked car. Count actual ink triangles, not just a vehicle flag.
 const wedges=traffic.filter(t=>!t.walk&&!t.bus&&carKind34(t.id,t.x,t.z)===4)
 const parked=F.parking.filter(([x,z])=>carKind34(null,x,z)===4)
 const yellow=wedges.filter(t=>t.col===superColours34[0])
 assert.equal(wedges.filter(t=>t.rock34).length,1)
 assert(wedges.length>1&&yellow.length>1&&parked.length>0)
 function ink(t,level){
  ptr=0;fleet25.emblem35(t,level)
  const n=level===0?0:level===1?62:786
  assert.equal(ptr,n*27)
  const a=buf.slice(0,ptr),counts=[0,0,0,0]
  for(let i=0;i<a.length;i+=27){
   const x=a[i],z=a[i+2],k=abs(z)>.95?z<0?0:1:x>1?2:3
   assert(a[i+6]===nightBlue||a[i+6]===white)
   counts[k]++
  }
  assert.deepEqual(counts,n===786?[331,331,62,62]:[0,0,0,n])
  return a
 }
 const origin={x:0,y:0,z:0,a:0,slope:0,col:superColours34[0]}
 const marks=[0,1,2,3,4].map(n=>ink(origin,n))
 function includesMark(p,a){
  assert.deepEqual(buf.subarray(p,p+a.length),a)
 }
 eye=null;focusCar=null
 for(const t of wedges){
  for(const [s,l]of [[1.84,0],[1.85,1],[5.29,1],[5.3,3],[60,3]]){
   ptr=0;scale=s;carMesh({...t,...origin})
   const n=gl?0:fleet25.car(l,4).length/8*9
   assert.equal(ptr,n+marks[l].length)
   includesMark(n,marks[l])
  }
 }
 for(const [x,z,a,c] of parked){
  scale=60;ptr=0
  parkedLayer(true,null,[[x,z,a,c]])
  assert.equal(ptr,(fleet25.car(2,4).length/8)*9+marks[2].length)
 }
 eye={x:0,z:0}
 for(const t of yellow){
  ptr=0;carMesh({...t,...origin})
  includesMark(fleet25.coachwork33(4).base.length/8*9,marks[4])
 }
 eye=null
 overlay.setPointerCapture=noop
 function drag(type,dy){
  const e={clientX:121,clientY:110,pointerId:3,button:0,pointerType:type}
  overlay.onpointerdown(e);e.clientY+=dy
  overlay.onpointermove(e);overlay.onpointerup(e)
  tick(0);prepareCamera()
 }
 location.hash='#car-logo';openingView();tick(0);prepareCamera()
 assert(focusCar===rockCar34&&focusCar.manual34)
 const v=focusCar
 for(const side of [-1,1])for(const end of [-1,1]){
  const [u,w]=project(v.x+2.25*end*cos(v.a)-side*sin(v.a),v.y+.69,v.z+2.25*end*sin(v.a)+side*cos(v.a))
  assert(u>width*.035&&u<width*.965&&w>.18*heightPx&&w<.82*heightPx)
 }
 $('rear34').onclick();assert.equal(eye.e,.261)
 exitMode()
 const heights={}
 for(const key of ['drive','rock','sedan','mini','sport','suv','bus','train']){
  simTime=0
  if(key==='train'){
   let train
   trainPoses25(simTime,(id,n,x,y,z,a,label)=>{if(!train)train={train:id,n,x,y,z,a,label}})
   assert(train)
   enterMode('ride',train)
  }else if(key==='bus'){
   prepareLines25()
   const r=lines25[0],v=r.pool[0];simTime=42-r.phase
   v.elapsed=undefined;assert(busPose25(v,simTime));enterMode('ride',v)
  }else assert(boardCar34(key))
  tick(0);prepareCamera()
  const angle=eye.e,y=eye.y
  for(const type of ['mouse','touch']){
   drag(type,85)
   assert(abs(eye.e-angle-.34)<1e-6&&eye.y>y,key+' down raises lens')
   heights[key]=[y,eye.y].map(v=>+v.toFixed(2))
   const [x,z]=project(focusCar.x,focusCar.y+(key==='train'?2.15:key==='bus'?1.98:.8),focusCar.z)
   assert(abs(x-width/2)<1&&abs(z-heightPx/2)<heightPx*.13,key+' framing')
   drag(type,-85)
   assert(abs(eye.e-angle)<1e-6&&abs(eye.y-y)<.001,key+' up lowers lens')
  }
  drag('touch',620);assert.equal(eye.e,1.48)
  drag('touch',-620);assert.equal(eye.e,.015)
  exitMode()
 }
 assert(boardCar34('crowd'));assert(eye.street34)
 drag('mouse',76);assert(!eye.street34);exitMode()
 console.log({cpu,wedges:wedges.length,parked:parked.length,yellow:yellow.length,heights})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
