#!/usr/bin/env node
// node tests/walk36.cjs dist/maps/iksan.js [--cpu] [--all]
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
 bindRides25();bindTerrain22()
 const all=process.argv.includes('--all'),html=fs.readFileSync(__dirname+'/../dist/maps/iksan.html','utf8')
 assert.equal(html.split('id="lens36"').length,2)
 let open=0,checked=0,valid=0,shown=[],none=0,byType={}
 for(const [k,list]of sourceRuns.entries())for(const [n,row]of list.entries()){
  const [i,info]=row
  if(i<0||roadReviewHolds.has(i))continue
  open++
  if(!all&&i!==20276&&!shopModel25.has(i)&&open%901!==0)continue
  checked++
  const v=stand36(i,info)
  if(!v){none++;continue}
  assert(Number.isFinite(v.a+v.e+v.x+v.z+v.y+v.zoom))
  assert(!hitsLot(v.x,v.z,.38)&&!submerged(v.x,v.z)&&!onRamp(v.x,v.z))
  assert(laneDistance34(v.x,v.z)>=.19&&v.zoom>=.43)
  assert(abs(v.y-altitude(v.x,v.z)-1.75)<.001)
  valid++
  const kind=streetType25(i)
  byType[kind]=(byType[kind]??0)+1
  if(shopModel25.has(i)&&!cpu)shown.push(k+'-'+n)
 }
 if(all)assert(valid>=30000&&valid+none===open)
 location.hash='#front-222-8';openingView()
 assert.equal(mode,'walk');assert(eye.road36&&facingFacade(eye))
 assert.equal($('lens36').textContent,'위에서')
 assert(!$('roadStep').hidden&&$('hops').hidden)
 $('lens36').onclick()
 assert.equal(location.hash,'#road-222-8')
 assert(!eye&&!$('lens36').hidden)
 $('lens36').onclick()
 assert.equal(location.hash,'#front-222-8')
 $('nextAddress').onclick()
 assert(location.hash.endsWith('-222-9'),location.hash)
 $('previousAddress').onclick()
 assert(location.hash.endsWith('-222-8'),location.hash)
 assert.equal(changeTrip(mapRoadStep('road-222-7',sourceRuns,frontageRuns)),false)
 assert.equal(stand36(20277,sourceRuns[222][7][1]),null)
 assert.equal(changeTrip('road-99-1000000',true),false)
 exitMode()
 console.log({cpu,open,checked,valid,none,byType})
 if(all)console.log(shown.join(' '))
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
