#!/usr/bin/env node
// node tests/drive34.cjs dist/maps/iksan.js [--cpu]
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
 function fire(name,code='',tagName='CANVAS',modifiers={}){
  let consumed=false
  for(const fn of events[name])fn({...modifiers,code,key:code,target:{tagName},preventDefault(){consumed=true}})
  return consumed
 }
 const press=key=>assert.equal(fire('keydown',key),true,key)
 const release=key=>fire('keyup',key)
 function run(n){for(let i=0;i<n;i++)tick(1/60)}
 rate=2
 location.hash='#car-drive';openingView();tick(0);prepareCamera()
 const t=focusCar
 assert.ok(t===rockCar34&&t.manual34&&!$('pads34').hidden&&!$('cockpit34').hidden)
 assert.equal(rate,1)
 assert.equal(fire('keydown','ArrowUp','INPUT'),false)
 assert.equal(held.size,0)
 const [x,z,a]=[t.x,t.z,t.a],moved=()=>hypot(t.x-x,t.z-z)
 press('ArrowUp');run(90);release('ArrowUp')
 const d=moved()
 assert.equal(fire('keydown','KeyR','CANVAS',{ctrlKey:true}),false)
 assert.equal(fire('keydown','KeyR','CANVAS',{metaKey:true}),false)
 assert.equal(d,moved())
 assert.ok(d>9&&d<11&&km34>11&&km34<14)
 press('ArrowDown');run(40);assert.ok(km34>0&&km34<6)
 run(50);release('ArrowDown')
 assert.ok(km34<0&&$('km34').textContent.startsWith('R '))
 const reverse=km34
 press('Space');run(40);release('Space');assert.equal(km34,0);assert.ok(motion)
 const angles=[]
 for(const [turn,sign] of [['ArrowLeft',-1],['ArrowRight',1]]){
  press('KeyR');assert.ok(moved()<.0001&&km34===0)
  press('ArrowUp');press(turn);run(42)
  angles.push(t.a-a)
  assert.ok((t.a-a)*sign>.18&&moved()>1.5&&km34>4)
  fire('blur');assert.equal(held.size,0)
  press('Space');run(35);release('Space');assert.equal(km34,0)
 }
 press('KeyR')
 for(const p of [pads[0],pads[3]])p.onpointerdown({preventDefault:noop,pointerId:pads.indexOf(p)})
 run(42);assert.ok(t.a-a<-.18&&km34>4)
 pads[0].onpointercancel();pads[3].onlostpointercapture();assert.equal(held.size,0)
 for(const [dx,dy] of [[0,-190],[600,-310],[-960,900],[360,-82]]){
  look(dx,dy);tick(0);prepareCamera()
  const [u,v]=project(t.x,t.y+.61,t.z)
  assert.ok(Math.abs(u-width/2)<1&&Math.abs(v-heightPx/2)<heightPx*.1)
  assert.ok(eye.agl>=1.249)
 }
 vehicleLook=1.36;press('KeyC');assert.equal(vehicleLook,0);assert.equal(eye.e,.261)
 $('again34').onclick();assert.equal(moved(),0)
 $('toggle34').onclick();assert.ok(!t.manual34&&$('pads34').hidden&&location.hash==='#car-rock')
 assert.equal(rate,2);run(20);assert.ok(moved()>4)
 $('toggle34').onclick();assert.ok(t.manual34&&km34>0&&rate===1)
 press('ArrowUp');fire('keydown','Escape')
 assert.ok(!focusCar&&!eye&&!held.size&&$('pads34').hidden&&$('cockpit34').hidden&&rate===2)
 for(const car of ['mini','sedan','suv','sport','rock','drive']){
  $('menu').onclick({target:{closest:()=>({dataset:{car}})}})
  assert.ok(focusCar&&!focusCar.blocked&&location.hash==='#car-'+car)
  if(!focusCar.rock34)assert.equal(carKind34(focusCar.id,focusCar.x,focusCar.z),rides34.indexOf(car))
  $('return').onclick()
  assert.ok(!focusCar&&!held.size&&rate===2)
 }
 console.log({cpu,d,reverse,angles,passed:true})
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
