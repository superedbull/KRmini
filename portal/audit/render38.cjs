#!/usr/bin/env node
// node audit/render38.cjs path/to/iksan.js 37|38 [front-... or street IDs]
// Requires @napi-rs/canvas, installed Korean fonts and matching ground.webp.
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
const Option=function(){}, innerWidth=1056, innerHeight=616, devicePixelRatio=1
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
const {createCanvas,Image,ImageData,Path2D,loadImage}=require('@napi-rs/canvas')
function make(){
 const c=createCanvas(64,64),g=c.getContext.bind(c)
 Object.assign(c,element())
 c.getContext=k=>k==='2d'?g(k):null
 return c
}
nodes.scene=make();nodes.sky=make();nodes.pins=make()
document.createElement=k=>k==='canvas'?make():element()
;(async()=>{
 nodes.texture=await loadImage(require('node:path').join(require('node:path').dirname(process.argv[2]),'ground.webp'))
 const src=engine.slice(0,engine.lastIndexOf('if(groundImg.complete&&groundImg.naturalWidth)boot()'))
 eval(src+';'+'\n('+draw31.toString()+')()\n})();')
})().catch(e=>{console.error(e.stack.slice(0,960));process.exitCode=1})
function draw31(){
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 renderer=software()
 buf=new Float32Array(27*62000);ptr=0;mkAreas()
 bindRides25();bindTerrain22()
 function save(n){
  render()
  const o=make();o.width=world.width;o.height=world.height
  for(const el of [back,world,overlay])o.getContext('2d').drawImage(el,0,0)
  fs.writeFileSync(n+'.png',o.toBuffer('image/png'))
  fs.writeFileSync(n+'.webp',o.toBuffer('image/webp',91))
  const state=eye?[eye.x,eye.y,eye.z,eye.a,eye.e,eye.zoom]:[cam.x,cam.z,cam.a,cam.e,cam.k,cam.lift]
  fs.writeFileSync(n+'.json',JSON.stringify([state,sunPos,season,simTime,reliefFactor22]))
  console.log(n,state.slice(0,3))
 }
 const scenes={
  sinyong38:[-3202,-1144,-0.48,1.23,110,3],
  lane38:[-3154,-548,0.14,1.21,102,2],
  pyeong38:[-3334,3211,0.09,1.17,114,3],
  inbuk38:[-3112,3234,0.06,1.15,113,3],
  dongsan38:[-2176,4516,-0.32,1.23,122,2],
 }
 const names=process.argv.slice(4)
 for(const id of names){
  simTime=0;timeSet(790);sunPos=790;motion=false
  showLand=showShops=false
  if(scenes[id]){
   const [x,z,a,e,span,lift]=scenes[id]
   exitMode();cam={x,z,a,e,k:calcScale(span),lift,px:0,py:0}
   overview=false;move=null;limit()
  }else{
   location.hash='#'+id;openingView();tick(0)
   if(!eye?.road36){console.log('no lens',id);continue}
  }
  prepareCamera()
  save(process.argv[3]+'-'+id)
  exitMode()
 }
}
