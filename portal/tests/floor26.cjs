#!/usr/bin/env node
// node tests/floor26.cjs dist/maps/iksan.js [--cpu]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
let engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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
function checkFloor26(){
 prepareLines25()
 // Independently reconstruct the asphalt strip actually emitted by
 // makeRailDecks78. Do not use the runtime deck grid as the oracle.
 const meshes=new Map()
 for(const d of railDeck78.decks){
  if(![1965,1967,2112,1814,1816].includes(d.id))continue
  const tris=[]
  for(let j=1;j<d.rows.length;j++){
   const p=d.rows[j-1].pt,q=d.rows[j].pt
   const a=p(-d.edge),b=q(-d.edge),c=q(d.edge),e=p(d.edge)
   tris.push([a,b,c],[c,e,a])
  }
  meshes.set(d.id,tris)
 }
 const twice=(a,b,x,z)=>(b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0])
 function estimate(deck,x,z){
  for(const [a,b,c] of meshes.get(deck)){
   const area=twice(a,b,c[0],c[2])
   if(Math.abs(area)<1e-7)continue
   const i=twice(b,c,x,z)/area,j=twice(c,a,x,z)/area,k=1-i-j
   if(Math.min(i,j,k)>=-1e-6)return i*a[1]+j*b[1]+k*c[1]
  }
  return null
 }
 const eligible={
  1965:[1965],2033:[1965],2034:[1965],1967:[1967,1965],1968:[1967],
  2112:[2112,1965],2021:[2112],1378:[1814],1814:[1814],2137:[1814],
  1719:[1816],1816:[1816],2120:[1816]
 }
 const under=[2022,2035,2598,2882,2596,3190]
 const rows={},numbers=new Set(),peaks={'2-4':0,'16-1':0}
 let maxStep=0,total=0,safety=0
 for(const r of lines25){
  let prev=null
  for(let s=0;s<r.length;s+=1){
   const [x,z,id]=linePoint25(r,s)
   if(!eligible[id]&&!under.includes(id)){prev=null;continue}
   const t={}
   placeBusFloor26(t,r,s,x,z,id)
   const top=t.y-.034,h=altitude(x,z)
   if(under.includes(id)){
    const H=railDeckHeight78(x,z)
    if(H!=null&&H>h+.5){assert(Math.abs(top-h)<1e-5);safety++}
    prev=null
    continue
   }
   let deck=null,value=null
   for(const choice of eligible[id]){
    value=estimate(choice,x,z)
    if(value!==null){deck=choice;break}
   }
   if(prev&&(prev.deck||deck))maxStep=max(maxStep,Math.abs(prev.top-top))
   prev={deck,top}
   if(!deck){assert(t.slope==null);continue}
   assert(Number.isFinite(t.slope)&&Math.abs(t.slope)<=.25)
   const rec=rows[deck]??={samples:0,before:0,after:0,services:new Set()}
   rec.samples++
   const [ox,oz]=beforeDeck26(r,s)
   const delta=Math.abs(value-(altitude(ox,oz)+overpassRise(ox,oz,id)))
   rec.before=max(rec.before,delta)
   rec.after=max(rec.after,Math.abs(value-top))
   assert(rec.after<1e-5)
   rec.services.add(r.no);numbers.add(r.no)
   total++
   if(r.no in peaks&&deck===1965)peaks[r.no]=max(peaks[r.no],delta)
  }
 }
 // Play both services independently of their current timetable phase.
 for(const no of Object.keys(peaks)){
  const r=byNumber25.get(no).find(r=>r.roads.includes(1965))
  const t={...r.pool[0],path:{}}
  let readings=0
  for(let sec=.25;sec<r.duration;sec+=.25){
   if(!busPose25(t,sec-r.phase)||t.path.id!==1965)continue
   const y=estimate(1965,t.x,t.z)
   if(y===null)continue
   assert(abs(t.y-y-.034)<1e-5&&Number.isFinite(t.slope));readings++
  }
  assert(readings>=100&&peaks[no]>20)
 }
 assert(total>27000&&numbers.size>=55&&safety>900&&maxStep<.30)
 for(const d of Object.values(rows)){
  d.services=d.services.size
  d.before=+d.before.toFixed(4);d.after=+d.after.toFixed(6)
 }
 console.log(JSON.stringify({cpu,total,numbers:numbers.size,safety,rows,peaks,maxStep}))
}
try{eval(engine.slice(0,end)+'\n('+checkFloor26.toString()+')()\n})();')}
catch(e){console.error(e.stack.slice(0,900));process.exitCode=1}
